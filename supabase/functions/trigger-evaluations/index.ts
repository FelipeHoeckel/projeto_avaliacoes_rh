import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Fetch pending evaluations
    const { data: rastreamentos, error: fetchError } = await supabase
      .from('rastreamento_avaliacoes')
      .select('*, colaboradores(gestor_id)')
      .eq('status', 'Pendente')

    if (fetchError) throw fetchError

    // Fetch evaluation cycles
    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('status', 'Ativo')

    if (ciclosError) throw ciclosError

    const ciclosMap = new Map()
    if (ciclos) {
      ciclos.forEach((c) => ciclosMap.set(c.tipo, c))
    }

    const today = new Date()
    const todayUtc = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12, 0, 0),
    )

    const avaliacoesToInsert = []
    const rastreamentosToUpdate = []
    const rastreamentosToInsert = []

    if (rastreamentos) {
      for (const rastreamento of rastreamentos) {
        const proximaData = new Date(`${rastreamento.proxima_data_avaliacao}T12:00:00Z`)

        let shouldTrigger = false

        if (rastreamento.tipo_ciclo === 'Normal') {
          // For Normal cycle, trigger if the next evaluation date is in the current month
          if (
            proximaData.getUTCFullYear() === todayUtc.getUTCFullYear() &&
            proximaData.getUTCMonth() === todayUtc.getUTCMonth()
          ) {
            shouldTrigger = true

            // Calculate next cycle date for 'Normal'
            const cicloNormal = ciclosMap.get('Normal')
            if (cicloNormal) {
              const nextEvalDate = new Date(proximaData)
              nextEvalDate.setUTCDate(nextEvalDate.getUTCDate() + cicloNormal.dias)

              rastreamentosToInsert.push({
                colaborador_id: rastreamento.colaborador_id,
                tipo_ciclo: 'Normal',
                data_referencia: rastreamento.proxima_data_avaliacao,
                proxima_data_avaliacao: nextEvalDate.toISOString().split('T')[0],
                status: 'Pendente',
              })
            }
          }
        } else {
          // For experience cycles ('Início Experiência', 'Fim de Experiência')
          // Trigger when (proxima_data - 30 days) <= today
          const dataLimiteTrigger = new Date(proximaData)
          dataLimiteTrigger.setUTCDate(dataLimiteTrigger.getUTCDate() - 30)

          if (todayUtc.getTime() >= dataLimiteTrigger.getTime()) {
            shouldTrigger = true
          }
        }

        if (shouldTrigger) {
          // Novo fluxo para buscar o gestor responsável
          let gestorAtribuidoId = null
          let errorMsg = null

          const { data: colaboradorInfo } = await supabase
            .from('colaboradores')
            .select('eh_gestor')
            .eq('id', rastreamento.colaborador_id)
            .single()

          if (colaboradorInfo?.eh_gestor) {
            const { data: setorGerenciado } = await supabase
              .from('setores')
              .select('id, setor_pai_id')
              .eq('gestor_id', rastreamento.colaborador_id)
              .eq('ativo', true)
              .limit(1)
              .single()

            if (setorGerenciado) {
              if (!setorGerenciado.setor_pai_id) {
                errorMsg =
                  'Este gestor é responsável por um setor raiz. Não há gestor superior para realizar sua avaliação.'
              } else {
                const { data: setorPai } = await supabase
                  .from('setores')
                  .select('gestor_id')
                  .eq('id', setorGerenciado.setor_pai_id)
                  .single()

                if (!setorPai || !setorPai.gestor_id) {
                  errorMsg = 'O setor pai não possui um gestor designado para realizar a avaliação.'
                } else {
                  const { data: gestorExists } = await supabase
                    .from('colaboradores')
                    .select('id')
                    .eq('id', setorPai.gestor_id)
                    .eq('status', 'Ativo')
                    .single()

                  if (!gestorExists) {
                    errorMsg = 'O gestor designado do setor pai não está ativo ou não existe.'
                  } else {
                    gestorAtribuidoId = setorPai.gestor_id
                  }
                }
              }
            }
          }

          if (errorMsg) {
            console.error(
              `Erro ao atribuir gestor para ${rastreamento.colaborador_id}: ${errorMsg}`,
            )
            continue
          }

          if (!gestorAtribuidoId) {
            const { data: setorAtivo } = await supabase
              .from('historico_setores')
              .select('setor_id')
              .eq('colaborador_id', rastreamento.colaborador_id)
              .eq('status', 'Ativo')
              .order('created_at', { ascending: false })
              .limit(1)
              .single()

            if (setorAtivo && setorAtivo.setor_id) {
              let currentSetorId = setorAtivo.setor_id

              while (currentSetorId && !gestorAtribuidoId) {
                const { data: setorInfo } = await supabase
                  .from('setores')
                  .select('id, gestor_id, setor_pai_id')
                  .eq('id', currentSetorId)
                  .single()

                if (setorInfo) {
                  if (setorInfo.gestor_id && setorInfo.gestor_id !== rastreamento.colaborador_id) {
                    const { data: gestorExists } = await supabase
                      .from('colaboradores')
                      .select('id')
                      .eq('id', setorInfo.gestor_id)
                      .eq('status', 'Ativo')
                      .single()

                    if (gestorExists) {
                      gestorAtribuidoId = setorInfo.gestor_id
                      break
                    }
                  }
                  currentSetorId = setorInfo.setor_pai_id
                } else {
                  break
                }
              }
            }
          }

          avaliacoesToInsert.push({
            colaborador_id: rastreamento.colaborador_id,
            gestor_id: gestorAtribuidoId,
            ciclo: rastreamento.tipo_ciclo,
            data_limite: rastreamento.proxima_data_avaliacao,
            status: 'Pendente',
          })
          rastreamentosToUpdate.push(rastreamento.id)
        }
      }
    }

    // Perform database operations
    if (avaliacoesToInsert.length > 0) {
      const { error: insertAvaliacoesError } = await supabase
        .from('avaliacoes')
        .insert(avaliacoesToInsert)
      if (insertAvaliacoesError) throw insertAvaliacoesError
    }

    if (rastreamentosToUpdate.length > 0) {
      const { error: updateRastreamentosError } = await supabase
        .from('rastreamento_avaliacoes')
        .update({ status: 'Concluída' })
        .in('id', rastreamentosToUpdate)
      if (updateRastreamentosError) throw updateRastreamentosError
    }

    if (rastreamentosToInsert.length > 0) {
      const { error: insertRastreamentosError } = await supabase
        .from('rastreamento_avaliacoes')
        .insert(rastreamentosToInsert)
      if (insertRastreamentosError) throw insertRastreamentosError
    }

    return new Response(
      JSON.stringify({
        success: true,
        triggered: avaliacoesToInsert.length,
        nextCyclesCreated: rastreamentosToInsert.length,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
