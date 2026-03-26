import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const payload = await req.json()

    // Verifica se é uma inserção de cargo (função) ativo
    if (
      payload.type === 'INSERT' &&
      payload.table === 'historico_cargos' &&
      payload.record.status === 'Ativo'
    ) {
      const { colaborador_id, data_ingresso, regra_necessita_experiencia, necessita_experiencia } =
        payload.record

      const wantsExperience = regra_necessita_experiencia === true || necessita_experiencia === true

      // Se NÃO necessita experiência, não faz nada
      if (!wantsExperience) {
        return new Response(
          JSON.stringify({ success: true, message: 'Não necessita experiência' }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          },
        )
      }

      // Busca a data de referência original do setor (setor ativo atual)
      const { data: sectorData } = await supabase
        .from('historico_setores')
        .select('data_ingresso')
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      const dataReferencia = sectorData?.data_ingresso || data_ingresso

      // Buscar o ciclo 'Fim de Experiência'
      const { data: ciclos, error: ciclosError } = await supabase
        .from('ciclos_avaliacao')
        .select('*')
        .eq('tipo', 'Fim de Experiência')
        .eq('status', 'Ativo')

      if (ciclosError) {
        console.error('Erro ao buscar ciclos:', ciclosError)
        throw ciclosError
      }

      if (ciclos && ciclos.length > 0) {
        // Usa as 12:00 UTC para evitar problemas de fuso horário ao somar os dias
        // A data base para o CÁLCULO da nova avaliação é a data de ingresso na FUNÇÃO
        const dataBase = new Date(`${data_ingresso}T12:00:00Z`)

        const novosRastreamentos = ciclos.map((ciclo) => {
          const evalDate = new Date(dataBase)
          evalDate.setUTCDate(evalDate.getUTCDate() + ciclo.dias)

          return {
            colaborador_id,
            tipo_ciclo: ciclo.tipo,
            data_referencia: dataReferencia, // Mantenha data_referencia original do setor
            proxima_data_avaliacao: evalDate.toISOString().split('T')[0],
            status: 'Pendente',
          }
        })

        // Inserir os novos rastreamentos para o colaborador
        const { error: insertError } = await supabase
          .from('rastreamento_avaliacoes')
          .insert(novosRastreamentos)

        if (insertError) {
          console.error('Erro ao inserir novos rastreamentos:', insertError)
          throw insertError
        }
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
