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
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Cabeçalho de autorização ausente.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    // 1. Buscar o ciclo recorrente ativo em ciclos_avaliacao
    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .limit(1)

    if (ciclosError) throw ciclosError

    if (!ciclos || ciclos.length === 0) {
      return new Response(
        JSON.stringify({ processedCount: 0, message: 'Nenhum ciclo recorrente ativo encontrado.' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const ciclo = ciclos[0]
    const diasCiclo = ciclo.dias || 0

    // 2. Para cada colaborador com historico_setores/historico_cargos ativo
    const { data: setores, error: setoresError } = await supabase
      .from('historico_setores')
      .select(
        'id, colaborador_id, data_ingresso, proxima_recorrencia, atualiza_data_ciclo_recorrente',
      )
      .eq('status', 'Ativo')

    if (setoresError) throw setoresError

    const { data: cargos, error: cargosError } = await supabase
      .from('historico_cargos')
      .select(
        'id, colaborador_id, data_ingresso, proxima_recorrencia, atualiza_data_ciclo_recorrente',
      )
      .eq('status', 'Ativo')

    if (cargosError) throw cargosError

    const historicos = [
      ...(setores || []).map((s) => ({ ...s, table: 'historico_setores' })),
      ...(cargos || []).map((c) => ({ ...c, table: 'historico_cargos' })),
    ]

    // Buscar contratos ativos para data_contratacao fallback
    const { data: contratos } = await supabase
      .from('historico_contratos')
      .select('colaborador_id, data_contratacao')
      .eq('status', 'Ativo')
      .order('data_contratacao', { ascending: false })

    const contratoMap = new Map()
    for (const c of contratos || []) {
      if (!contratoMap.has(c.colaborador_id)) {
        contratoMap.set(c.colaborador_id, c.data_contratacao)
      }
    }

    const today = new Date()
    const currentMonthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))
    const currentMonthEnd = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0, 23, 59, 59, 999),
    )

    let processedCount = 0

    // Agrupar IDs de colaboradores para processar avaliações apenas uma vez por colaborador
    const colaboradoresIds = [...new Set(historicos.map((h) => h.colaborador_id))]

    for (const colaborador_id of colaboradoresIds) {
      const historicosColab = historicos.filter((h) => h.colaborador_id === colaborador_id)

      // a. Buscar a última avaliação recorrente em "avaliacoes" com tipo_ciclo="Recorrente" e status="Concluída"
      const { data: ultimasAvaliacoes, error: avalError } = await supabase
        .from('avaliacoes')
        .select('data_vencimento, status')
        .eq('colaborador_id', colaborador_id)
        .eq('tipo_ciclo', 'Recorrente')
        .eq('status', 'Concluído')
        .order('data_vencimento', { ascending: false })
        .limit(1)

      if (avalError) {
        console.error(`Erro ao buscar avaliações para o colaborador ${colaborador_id}:`, avalError)
        continue
      }

      let proximaDataStr = ''
      const ultimaAvaliacao =
        ultimasAvaliacoes && ultimasAvaliacoes.length > 0 ? ultimasAvaliacoes[0] : null

      if (ultimaAvaliacao && ultimaAvaliacao.data_vencimento) {
        // b. Se existe última avaliação concluída: proxima_data = data_vencimento_ultima_avaliacao + dias_do_ciclo_recorrente
        const ultimaData = new Date(ultimaAvaliacao.data_vencimento + 'T12:00:00Z')
        ultimaData.setUTCDate(ultimaData.getUTCDate() + diasCiclo)
        proximaDataStr = ultimaData.toISOString().split('T')[0]
      } else {
        // c. Se não existe concluída: proxima_data = proxima_recorrencia (valor atual armazenado)
        let minProximaRecorrencia: string | null = null
        for (const h of historicosColab) {
          if (h.proxima_recorrencia) {
            if (!minProximaRecorrencia || h.proxima_recorrencia < minProximaRecorrencia) {
              minProximaRecorrencia = h.proxima_recorrencia
            }
          }
        }

        if (minProximaRecorrencia) {
          proximaDataStr = minProximaRecorrencia
        } else {
          // Fallback caso proxima_recorrencia não esteja preenchida: data_base + dias_do_ciclo_recorrente
          let dataBaseStr: string | null = null

          // Primeiro verifica se algum tem atualiza_data_ciclo_recorrente = true
          let dataIngressoMaisRecente: string | null = null
          for (const h of historicosColab) {
            if (h.atualiza_data_ciclo_recorrente) {
              if (!dataIngressoMaisRecente || h.data_ingresso > dataIngressoMaisRecente) {
                dataIngressoMaisRecente = h.data_ingresso
              }
            }
          }

          if (dataIngressoMaisRecente) {
            dataBaseStr = dataIngressoMaisRecente
          } else if (contratoMap.has(colaborador_id)) {
            dataBaseStr = contratoMap.get(colaborador_id)
          } else {
            // Último fallback: data_ingresso mais antiga
            for (const h of historicosColab) {
              if (!dataBaseStr || h.data_ingresso < dataBaseStr) {
                dataBaseStr = h.data_ingresso
              }
            }
          }

          if (dataBaseStr) {
            const primeiraData = new Date(dataBaseStr + 'T12:00:00Z')
            primeiraData.setUTCDate(primeiraData.getUTCDate() + diasCiclo)
            proximaDataStr = primeiraData.toISOString().split('T')[0]
          }
        }
      }

      if (!proximaDataStr) continue

      // d. Se proxima_data estiver no mês vigente
      const proximaDataObj = new Date(proximaDataStr + 'T12:00:00Z')
      if (proximaDataObj >= currentMonthStart && proximaDataObj <= currentMonthEnd) {
        // 3. Garantir que avaliações duplicadas não sejam criadas
        const { data: existing, error: checkError } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', colaborador_id)
          .eq('tipo_ciclo', 'Recorrente')
          .eq('data_vencimento', proximaDataStr)
          .limit(1)

        if (checkError) {
          console.error(
            `Erro ao verificar avaliações duplicadas para ${colaborador_id}:`,
            checkError,
          )
        } else if (!existing || existing.length === 0) {
          // Novo fluxo para buscar o gestor responsável
          let gestorAtribuidoId = null
          let errorMsg = null

          const { data: colaboradorInfo } = await supabase
            .from('colaboradores')
            .select('eh_gestor')
            .eq('id', colaborador_id)
            .single()

          if (colaboradorInfo?.eh_gestor) {
            const { data: setorGerenciado } = await supabase
              .from('setores')
              .select('id, setor_pai_id')
              .eq('gestor_id', colaborador_id)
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
            console.error(`Erro ao atribuir gestor para ${colaborador_id}: ${errorMsg}`)
            continue
          }

          if (!gestorAtribuidoId) {
            const { data: setorAtivo } = await supabase
              .from('historico_setores')
              .select('setor_id')
              .eq('colaborador_id', colaborador_id)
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
                  if (setorInfo.gestor_id && setorInfo.gestor_id !== colaborador_id) {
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

          // Criar avaliação
          const { error: insertError } = await supabase.from('avaliacoes').insert({
            colaborador_id: colaborador_id,
            gestor_id: gestorAtribuidoId,
            ciclo: ciclo.nome,
            data_limite: proximaDataStr,
            data_vencimento: proximaDataStr,
            status: 'Pendente',
            ciclo_recorrente: true,
            tipo_ciclo: 'Recorrente',
            created_at: new Date().toISOString(),
          })

          if (insertError) {
            console.error(`Erro ao inserir avaliação para ${colaborador_id}:`, insertError)
          } else {
            processedCount++
          }
        }

        // e. Atualizar campo "proxima_recorrencia" com a próxima data calculada (proxima_data + dias_do_ciclo_recorrente)
        const proximaRecorrenciaObj = new Date(proximaDataStr + 'T12:00:00Z')
        proximaRecorrenciaObj.setUTCDate(proximaRecorrenciaObj.getUTCDate() + diasCiclo)
        const proximaRecorrenciaStr = proximaRecorrenciaObj.toISOString().split('T')[0]

        for (const h of historicosColab) {
          const { error: updateError } = await supabase
            .from(h.table)
            .update({ proxima_recorrencia: proximaRecorrenciaStr })
            .eq('id', h.id)

          if (updateError) {
            console.error(`Erro ao atualizar ${h.table} (id: ${h.id}):`, updateError)
          }
        }
      }
    }

    return new Response(JSON.stringify({ processedCount }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('Erro na função recalculate-recurrent-triggers:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
