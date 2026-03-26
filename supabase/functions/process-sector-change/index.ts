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

    // Verifica se é uma inserção de setor ativo
    if (
      payload.type === 'INSERT' &&
      payload.table === 'historico_setores' &&
      payload.record.status === 'Ativo'
    ) {
      const { colaborador_id, data_ingresso, regra_necessita_experiencia, necessita_experiencia } =
        payload.record

      const wantsExperience = regra_necessita_experiencia === true || necessita_experiencia === true

      // 1. Cancelar avaliações pendentes antigas para este colaborador
      const { error: cancelError } = await supabase
        .from('rastreamento_avaliacoes')
        .update({ status: 'Cancelado' })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Pendente')

      if (cancelError) {
        console.error('Erro ao cancelar avaliações pendentes:', cancelError)
        throw cancelError
      }

      // 2. Determinar quais ciclos buscar
      const cycleTypes = wantsExperience ? ['Fim de Experiência', 'Normal'] : ['Normal']

      // 3. Buscar os ciclos de avaliação relevantes
      const { data: ciclos, error: ciclosError } = await supabase
        .from('ciclos_avaliacao')
        .select('*')
        .in('tipo', cycleTypes)
        .eq('status', 'Ativo')

      if (ciclosError) {
        console.error('Erro ao buscar ciclos:', ciclosError)
        throw ciclosError
      }

      if (ciclos && ciclos.length > 0) {
        // Usa as 12:00 UTC para evitar problemas de fuso horário ao somar os dias
        const dataBase = new Date(`${data_ingresso}T12:00:00Z`)

        const novosRastreamentos = ciclos.map((ciclo) => {
          const evalDate = new Date(dataBase)
          evalDate.setUTCDate(evalDate.getUTCDate() + ciclo.dias)

          return {
            colaborador_id,
            tipo_ciclo: ciclo.tipo,
            data_referencia: data_ingresso,
            proxima_data_avaliacao: evalDate.toISOString().split('T')[0],
            status: 'Pendente',
          }
        })

        // 4. Inserir os novos rastreamentos para o colaborador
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
