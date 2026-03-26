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

    // Verifica se é uma inserção de contrato ativo
    if (
      payload.type === 'INSERT' &&
      payload.table === 'historico_contratos' &&
      payload.record.status === 'Ativo'
    ) {
      const { colaborador_id, data_contratacao } = payload.record

      // Busca os ciclos de avaliação relevantes
      const { data: ciclos, error: ciclosError } = await supabase
        .from('ciclos_avaliacao')
        .select('*')
        .in('tipo', ['Início Experiência', 'Fim de Experiência', 'Normal'])
        .eq('status', 'Ativo')

      if (ciclosError) throw ciclosError

      if (ciclos && ciclos.length > 0) {
        // Usa as 12:00 UTC para evitar problemas de fuso horário ao somar os dias
        const contratacaoDate = new Date(`${data_contratacao}T12:00:00Z`)

        const novosRastreamentos = ciclos.map((ciclo) => {
          const evalDate = new Date(contratacaoDate)
          evalDate.setUTCDate(evalDate.getUTCDate() + ciclo.dias)

          return {
            colaborador_id,
            tipo_ciclo: ciclo.tipo,
            data_referencia: data_contratacao,
            proxima_data_avaliacao: evalDate.toISOString().split('T')[0],
            status: 'Pendente',
          }
        })

        // Insere os novos rastreamentos para o colaborador
        const { error: insertError } = await supabase
          .from('rastreamento_avaliacoes')
          .insert(novosRastreamentos)

        if (insertError) throw insertError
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
