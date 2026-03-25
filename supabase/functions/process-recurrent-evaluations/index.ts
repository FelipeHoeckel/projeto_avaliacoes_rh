import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase environment variables')
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // Calculate target date: proxima_data_avaliacao <= hoje + 30 dias
    const today = new Date()
    const targetDate = new Date(today)
    targetDate.setDate(targetDate.getDate() + 30)
    const targetDateStr = targetDate.toISOString().split('T')[0]

    // Fetch active recurrent schedulings that are due within 30 days
    const { data: agendamentos, error: fetchError } = await supabase
      .from('agendamentos_recorrentes')
      .select(`
        id,
        colaborador_id,
        regra_ciclo_id,
        ciclo_nome,
        proxima_data_avaliacao,
        frequencia_dias,
        colaborador:colaboradores!agendamentos_recorrentes_colaborador_id_fkey (gestor_id)
      `)
      .eq('status', 'Ativo')
      .lte('proxima_data_avaliacao', targetDateStr)

    if (fetchError) {
      throw new Error(`Error fetching agendamentos: ${fetchError.message}`)
    }

    const results = []

    for (const ag of agendamentos || []) {
      try {
        const colabData = Array.isArray(ag.colaborador) ? ag.colaborador[0] : ag.colaborador
        const gestorId = (colabData as any)?.gestor_id || null
        const cicloName = ag.ciclo_nome || 'Avaliação de Desempenho'

        // Data limite é a proxima_data_avaliacao agendada + 7 dias
        const proximaDataObj = new Date(ag.proxima_data_avaliacao + 'T00:00:00Z')
        const dataLimite = new Date(proximaDataObj)
        dataLimite.setUTCDate(dataLimite.getUTCDate() + 7)
        const dataLimiteStr = dataLimite.toISOString().split('T')[0]

        // Check if evaluation for this specific rule and date already exists to avoid duplicates
        const { data: existingEval } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', ag.colaborador_id)
          .eq('regra_id', ag.regra_ciclo_id)
          .eq('ciclo', cicloName)
          .eq('data_limite', dataLimiteStr)
          .maybeSingle()

        if (!existingEval) {
          // Create new evaluation
          const { error: insertError } = await supabase.from('avaliacoes').insert({
            colaborador_id: ag.colaborador_id,
            gestor_id: gestorId,
            ciclo: cicloName,
            regra_id: ag.regra_ciclo_id,
            data_limite: dataLimiteStr,
            status: 'Pendente',
            ciclo_recorrente: ag.frequencia_dias > 0,
          })

          if (insertError) throw new Error(`Insert evaluation failed: ${insertError.message}`)
        }

        let nextDateStr = ag.proxima_data_avaliacao

        // Atualiza a próxima data adicionando frequencia_dias
        if (ag.frequencia_dias > 0) {
          const nextDate = new Date(proximaDataObj)
          nextDate.setUTCDate(nextDate.getUTCDate() + ag.frequencia_dias)
          nextDateStr = nextDate.toISOString().split('T')[0]

          const { error: updateError } = await supabase
            .from('agendamentos_recorrentes')
            .update({
              proxima_data_avaliacao: nextDateStr,
              data_atualizacao: new Date().toISOString(),
            })
            .eq('id', ag.id)

          if (updateError) throw new Error(`Update agendamento failed: ${updateError.message}`)
        } else {
          // Se a frequência for 0, o agendamento foi de ciclo único, então finaliza
          const { error: finishError } = await supabase
            .from('agendamentos_recorrentes')
            .update({
              status: 'Finalizado',
              data_atualizacao: new Date().toISOString(),
            })
            .eq('id', ag.id)

          if (finishError) throw new Error(`Finish agendamento failed: ${finishError.message}`)
        }

        results.push({ id: ag.id, success: true, nextDate: nextDateStr })
      } catch (itemErr: any) {
        console.error(`Error processing agendamento ${ag.id}:`, itemErr)
        results.push({ id: ag.id, success: false, error: itemErr.message })
      }
    }

    // Sync proximas_avaliacoes view to show the next immediate evaluation date
    const updatedUsers = [...new Set((agendamentos || []).map((a: any) => a.colaborador_id))]
    for (const uid of updatedUsers) {
      const { data: nextAg } = await supabase
        .from('agendamentos_recorrentes')
        .select('proxima_data_avaliacao, regra_ciclo_id')
        .eq('colaborador_id', uid)
        .eq('status', 'Ativo')
        .order('proxima_data_avaliacao', { ascending: true })
        .limit(1)
        .maybeSingle()

      if (nextAg) {
        await supabase
          .from('proximas_avaliacoes')
          .update({
            proxima_data_avaliacao: nextAg.proxima_data_avaliacao,
            regra_id: nextAg.regra_ciclo_id,
          })
          .eq('colaborador_id', uid)
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Processamento de agendamentos recorrentes concluído.',
        processedCount: results.length,
        results,
        metadata: {
          theme_colors: ['#ea5543', '#ee725f', '#f9c3ad'],
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (err: any) {
    console.error('Edge Function Error:', err)
    return new Response(
      JSON.stringify({
        success: false,
        error: err.message,
        metadata: {
          theme_colors: ['#ea5543', '#ee725f', '#f9c3ad'],
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})
