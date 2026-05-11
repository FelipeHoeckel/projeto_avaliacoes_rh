import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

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

    // Buscar historicos de setores ativos
    const { data: setores, error: setoresError } = await supabase
      .from('historico_setores')
      .select('id, colaborador_id, data_ingresso')
      .eq('status', 'Ativo')

    if (setoresError) throw setoresError

    // Buscar historicos de cargos ativos
    const { data: cargos, error: cargosError } = await supabase
      .from('historico_cargos')
      .select('id, colaborador_id, data_ingresso')
      .eq('status', 'Ativo')

    if (cargosError) throw cargosError

    const historicos = [
      ...(setores || []).map((s) => ({ ...s, table: 'historico_setores' })),
      ...(cargos || []).map((c) => ({ ...c, table: 'historico_cargos' })),
    ]

    const today = new Date()
    const currentMonthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))
    const currentMonthEnd = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0))

    let processedCount = 0

    // Agrupar IDs de colaboradores para processar avaliações apenas uma vez por colaborador
    const colaboradoresIds = [...new Set(historicos.map((h) => h.colaborador_id))]

    for (const colaborador_id of colaboradoresIds) {
      const historicosColab = historicos.filter((h) => h.colaborador_id === colaborador_id)

      // a. Buscar a última avaliação recorrente criada
      const { data: ultimasAvaliacoes, error: avalError } = await supabase
        .from('avaliacoes')
        .select('data_vencimento')
        .eq('colaborador_id', colaborador_id)
        .eq('tipo_ciclo', 'Recorrente')
        .order('data_vencimento', { ascending: false })
        .limit(1)

      if (avalError) {
        console.error(`Erro ao buscar avaliações para o colaborador ${colaborador_id}:`, avalError)
        continue
      }

      let proximaDataStr = ''

      if (
        ultimasAvaliacoes &&
        ultimasAvaliacoes.length > 0 &&
        ultimasAvaliacoes[0].data_vencimento
      ) {
        // b. Se existe última avaliação: proxima_data = data_vencimento_ultima_avaliacao + dias_do_ciclo_recorrente
        const ultimaData = new Date(ultimasAvaliacoes[0].data_vencimento + 'T12:00:00Z')
        ultimaData.setUTCDate(ultimaData.getUTCDate() + diasCiclo)
        proximaDataStr = ultimaData.toISOString().split('T')[0]
      } else {
        // c. Se não existe: proxima_data = data_ingresso + dias_do_ciclo_recorrente
        // Usa a data de ingresso mais antiga dentre os históricos ativos
        let dataIngressoMaisAntiga: string | null = null
        for (const h of historicosColab) {
          if (!dataIngressoMaisAntiga || h.data_ingresso < dataIngressoMaisAntiga) {
            dataIngressoMaisAntiga = h.data_ingresso
          }
        }

        if (!dataIngressoMaisAntiga) continue

        const primeiraData = new Date(dataIngressoMaisAntiga + 'T12:00:00Z')
        primeiraData.setUTCDate(primeiraData.getUTCDate() + diasCiclo)
        proximaDataStr = primeiraData.toISOString().split('T')[0]
      }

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
          // Buscar gestor_id para a avaliação
          const { data: colabData } = await supabase
            .from('colaboradores')
            .select('gestor_id')
            .eq('id', colaborador_id)
            .single()

          // Criar avaliação
          const { error: insertError } = await supabase.from('avaliacoes').insert({
            colaborador_id: colaborador_id,
            gestor_id: colabData?.gestor_id || null,
            ciclo: ciclo.nome,
            data_limite: proximaDataStr,
            data_vencimento: proximaDataStr,
            status: 'Pendente',
            ciclo_recorrente: true,
            tipo_ciclo: 'Recorrente',
          })

          if (insertError) {
            console.error(`Erro ao inserir avaliação para ${colaborador_id}:`, insertError)
          } else {
            processedCount++
          }
        }
      }

      // e. Atualizar campo "proxima_recorrencia" no historico_setores/historico_cargos com a próxima data
      for (const h of historicosColab) {
        const { error: updateError } = await supabase
          .from(h.table)
          .update({ proxima_recorrencia: proximaDataStr })
          .eq('id', h.id)

        if (updateError) {
          console.error(`Erro ao atualizar ${h.table} (id: ${h.id}):`, updateError)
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
