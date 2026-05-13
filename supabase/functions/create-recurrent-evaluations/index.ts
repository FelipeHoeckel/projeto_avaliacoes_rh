import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

async function getGestorResponsavel(
  supabase: any,
  colaboradorId: string,
): Promise<{ gestorId: string | null; errorMsg: string | null }> {
  let gestorAtribuidoId = null
  let errorMsg = null

  const { data: colaboradorInfo } = await supabase
    .from('colaboradores')
    .select('eh_gestor')
    .eq('id', colaboradorId)
    .single()

  if (colaboradorInfo?.eh_gestor) {
    const { data: historicoAtual } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', colaboradorId)
      .eq('status', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (historicoAtual && historicoAtual.setor_id) {
      const { data: setorAtual } = await supabase
        .from('setores')
        .select('setor_pai_id')
        .eq('id', historicoAtual.setor_id)
        .single()

      if (setorAtual) {
        if (!setorAtual.setor_pai_id) {
          errorMsg =
            'Este gestor é responsável por um setor raiz. Não há gestor superior para realizar sua avaliação.'
        } else {
          const { data: parentManagers } = await supabase
            .from('historico_setores')
            .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
            .eq('setor_id', setorAtual.setor_pai_id)
            .eq('status', 'Ativo')
            .eq('colaboradores.eh_gestor', true)
            .eq('colaboradores.status', 'Ativo')
            .limit(1)

          if (parentManagers && parentManagers.length > 0) {
            gestorAtribuidoId = parentManagers[0].colaborador_id
          } else {
            errorMsg = 'Não há gestor ativo designado para o setor pai.'
          }
        }
      }
    }
  }

  if (!gestorAtribuidoId && !errorMsg) {
    const { data: setorAtivo } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', colaboradorId)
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
          if (setorInfo.gestor_id && setorInfo.gestor_id !== colaboradorId) {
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

  return { gestorId: gestorAtribuidoId, errorMsg }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const payload = await req.json()
    const record = payload.record

    if (!record || !record.colaborador_id) {
      return new Response(JSON.stringify({ error: 'colaborador_id ausente' }), {
        status: 400,
        headers: corsHeaders,
      })
    }

    const colabId = record.colaborador_id

    const { data: ciclos } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .limit(1)

    if (!ciclos || ciclos.length === 0) {
      return new Response(JSON.stringify({ data: { message: 'Nenhum ciclo recorrente' } }), {
        status: 200,
        headers: corsHeaders,
      })
    }

    const ciclo = ciclos[0]
    const dias_ciclo = ciclo.dias || 0
    if (dias_ciclo <= 0) {
      return new Response(JSON.stringify({ data: { message: 'Ciclo com dias <= 0' } }), {
        status: 200,
        headers: corsHeaders,
      })
    }

    const { data: contratos } = await supabase
      .from('historico_contratos')
      .select('data_contratacao, created_at')
      .eq('colaborador_id', colabId)
      .eq('status', 'Ativo')
      .limit(1)

    if (!contratos || contratos.length === 0) {
      return new Response(JSON.stringify({ data: { message: 'Sem contrato ativo' } }), {
        status: 200,
        headers: corsHeaders,
      })
    }

    const colabContrato = contratos[0]
    let lastResetTimestamp = new Date(colabContrato.created_at).getTime()
    let baseDateStr = colabContrato.data_contratacao

    const { data: setores } = await supabase
      .from('historico_setores')
      .select('data_ingresso, atualiza_data_ciclo_recorrente, created_at')
      .eq('colaborador_id', colabId)
      .eq('atualiza_data_ciclo_recorrente', true)
      .eq('status', 'Ativo')

    const { data: cargos } = await supabase
      .from('historico_cargos')
      .select('data_ingresso, atualiza_data_ciclo_recorrente, created_at')
      .eq('colaborador_id', colabId)
      .eq('atualiza_data_ciclo_recorrente', true)
      .eq('status', 'Ativo')

    const allResets = [...(setores || []), ...(cargos || [])]
    for (const r of allResets) {
      const rTime = new Date(r.created_at).getTime()
      if (rTime > lastResetTimestamp) {
        lastResetTimestamp = rTime
        baseDateStr = r.data_ingresso
      }
    }

    const { data: avaliacoes } = await supabase
      .from('avaliacoes')
      .select('data_vencimento, created_at, status')
      .eq('colaborador_id', colabId)
      .eq('tipo_ciclo', 'Recorrente')

    const evals = (avaliacoes || []).filter(
      (a) => new Date(a.created_at).getTime() >= lastResetTimestamp,
    )

    const concluidas = evals
      .filter((a) => a.status === 'Concluído')
      .sort(
        (a, b) =>
          new Date(b.data_vencimento || 0).getTime() - new Date(a.data_vencimento || 0).getTime(),
      )
    const hasPending = evals.some((a) => a.status === 'Pendente')

    let proximaData: Date
    if (concluidas.length > 0) {
      const latestEval = concluidas[0]
      proximaData = new Date((latestEval.data_vencimento || baseDateStr) + 'T12:00:00Z')
      proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)
    } else {
      proximaData = new Date(baseDateStr + 'T12:00:00Z')
      proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)
    }

    const todayStr = new Date().toISOString().split('T')[0]
    const todayDate = new Date(todayStr + 'T12:00:00Z')
    while (proximaData < todayDate) {
      proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)
    }

    const today = new Date()
    const currentMonthEnd = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0, 23, 59, 59, 999),
    )

    let criadas = 0

    const { gestorId: gestorAtribuidoId } = await getGestorResponsavel(supabase, colabId)

    if (!hasPending) {
      let createdForThisColab = 0
      while (proximaData <= currentMonthEnd || createdForThisColab === 0) {
        const proximaDataStr = proximaData.toISOString().split('T')[0]

        const { data: existingAll } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', colabId)
          .eq('data_vencimento', proximaDataStr)

        const hasDuplicate = existingAll && existingAll.length > 0

        if (!hasDuplicate) {
          const { error: avaliacaoError } = await supabase.from('avaliacoes').insert({
            colaborador_id: colabId,
            gestor_id: gestorAtribuidoId,
            ciclo: ciclo.nome,
            data_limite: proximaDataStr,
            data_vencimento: proximaDataStr,
            status: 'Pendente',
            ciclo_recorrente: true,
            tipo_ciclo: 'Recorrente',
          })

          if (!avaliacaoError) {
            criadas++
          }
        }

        createdForThisColab++
        proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)

        if (proximaData > currentMonthEnd && createdForThisColab > 0) break
      }
    }

    return new Response(JSON.stringify({ data: { message: 'Ok', criadas } }), {
      status: 200,
      headers: corsHeaders,
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: corsHeaders,
    })
  }
})
