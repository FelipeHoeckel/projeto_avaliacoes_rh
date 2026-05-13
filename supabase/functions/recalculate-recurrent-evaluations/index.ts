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
    const { record } = payload

    if (!record || record.tipo !== 'Recorrente') {
      return new Response(JSON.stringify({ data: { message: 'Não é um ciclo recorrente.' } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const dias_ciclo = record.dias || 0
    if (dias_ciclo <= 0) {
      return new Response(JSON.stringify({ data: { message: 'Dias <= 0' } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: colaboradores } = await supabase
      .from('colaboradores')
      .select('id')
      .eq('status', 'Ativo')

    const { data: contratos } = await supabase
      .from('historico_contratos')
      .select('colaborador_id, data_contratacao, created_at')
      .eq('status', 'Ativo')

    const { data: setores } = await supabase
      .from('historico_setores')
      .select('colaborador_id, data_ingresso, atualiza_data_ciclo_recorrente, created_at')
      .eq('status', 'Ativo')

    const { data: cargos } = await supabase
      .from('historico_cargos')
      .select('colaborador_id, data_ingresso, atualiza_data_ciclo_recorrente, created_at')
      .eq('status', 'Ativo')

    const { data: avaliacoes } = await supabase
      .from('avaliacoes')
      .select('id, colaborador_id, data_vencimento, created_at, status, tipo_ciclo')
      .eq('tipo_ciclo', 'Recorrente')

    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    const currentMonthEnd = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0, 23, 59, 59, 999),
    )

    let avaliacoesAtualizadas = 0
    let avaliacoesCriadas = 0

    for (const colab of colaboradores || []) {
      const colabContrato = (contratos || []).find((c) => c.colaborador_id === colab.id)
      if (!colabContrato) continue

      let lastResetTimestamp = new Date(colabContrato.created_at).getTime()
      let baseDateStr = colabContrato.data_contratacao

      const colabSetores = (setores || []).filter(
        (s) => s.colaborador_id === colab.id && s.atualiza_data_ciclo_recorrente,
      )
      const colabCargos = (cargos || []).filter(
        (c) => c.colaborador_id === colab.id && c.atualiza_data_ciclo_recorrente,
      )

      const allResets = [...colabSetores, ...colabCargos]
      for (const r of allResets) {
        const rTime = new Date(r.created_at).getTime()
        if (rTime > lastResetTimestamp) {
          lastResetTimestamp = rTime
          baseDateStr = r.data_ingresso
        }
      }

      const allColabEvals = (avaliacoes || []).filter((a) => a.colaborador_id === colab.id)

      const pendentesFuturas = allColabEvals.filter(
        (a) => a.status === 'Pendente' && a.data_vencimento && a.data_vencimento > todayStr,
      )

      if (pendentesFuturas.length > 0) {
        const chunkedIds = pendentesFuturas.map((p) => p.id)
        for (let i = 0; i < chunkedIds.length; i += 100) {
          await supabase
            .from('avaliacoes')
            .delete()
            .in('id', chunkedIds.slice(i, i + 100))
        }
        avaliacoesAtualizadas += pendentesFuturas.length
      }

      const evalsFromReset = allColabEvals.filter(
        (a) =>
          new Date(a.created_at).getTime() >= lastResetTimestamp &&
          !pendentesFuturas.some((p) => p.id === a.id),
      )

      const mantidas = evalsFromReset.filter(
        (a) =>
          a.status === 'Concluído' ||
          (a.status === 'Pendente' && (!a.data_vencimento || a.data_vencimento <= todayStr)),
      )
      mantidas.sort(
        (a, b) =>
          new Date(b.data_vencimento || 0).getTime() - new Date(a.data_vencimento || 0).getTime(),
      )

      const hasPending = mantidas.some((a) => a.status === 'Pendente')

      let proximaData: Date
      if (mantidas.length > 0) {
        const latestEval = mantidas[0]
        proximaData = new Date((latestEval.data_vencimento || baseDateStr) + 'T12:00:00Z')
        proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)
      } else {
        proximaData = new Date(baseDateStr + 'T12:00:00Z')
        proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)
      }

      const todayDate = new Date(todayStr + 'T12:00:00Z')
      while (proximaData < todayDate) {
        proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)
      }

      const { gestorId } = await getGestorResponsavel(supabase, colab.id)

      if (!hasPending) {
        let createdForThisColab = 0
        const activeEvals = allColabEvals.filter(
          (a) => !pendentesFuturas.some((p) => p.id === a.id),
        )

        while (proximaData <= currentMonthEnd || createdForThisColab === 0) {
          const proximaDataStr = proximaData.toISOString().split('T')[0]

          const hasDuplicate = activeEvals.some(
            (a) => a.data_vencimento === proximaDataStr && a.tipo_ciclo === 'Recorrente',
          )

          if (!hasDuplicate) {
            await supabase.from('avaliacoes').insert({
              colaborador_id: colab.id,
              gestor_id: gestorId,
              ciclo: record.nome,
              data_limite: proximaDataStr,
              data_vencimento: proximaDataStr,
              status: 'Pendente',
              ciclo_recorrente: true,
              tipo_ciclo: 'Recorrente',
            })
            avaliacoesCriadas++
          }
          createdForThisColab++

          proximaData.setUTCDate(proximaData.getUTCDate() + dias_ciclo)

          if (proximaData > currentMonthEnd && createdForThisColab > 0) break
        }
      }
    }

    return new Response(
      JSON.stringify({
        data: {
          message: 'Recálculo concluído com sucesso.',
          avaliacoes_atualizadas: avaliacoesAtualizadas,
          avaliacoes_criadas: avaliacoesCriadas,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
