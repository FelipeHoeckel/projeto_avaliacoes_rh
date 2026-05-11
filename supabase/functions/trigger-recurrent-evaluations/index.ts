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
      return new Response(JSON.stringify({ error: 'Authorization header ausente' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''

    // Criar client autenticado com o token de autorização fornecido
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    // 1. Buscar o ciclo recorrente ativo em ciclos_avaliacao com tipo "Recorrente" e status "Ativo"
    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .limit(1)

    if (ciclosError) throw ciclosError

    if (!ciclos || ciclos.length === 0) {
      return new Response(
        JSON.stringify({ data: { message: 'Nenhum ciclo recorrente ativo encontrado.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const ciclo = ciclos[0]

    // 2. Buscar colaboradores com histórico de setor ativo
    const { data: historicos, error: historicosError } = await supabase
      .from('historico_setores')
      .select(
        'colaborador_id, data_ingresso, atualiza_data_ciclo_recorrente, colaboradores(gestor_id)',
      )
      .eq('status', 'Ativo')

    if (historicosError) throw historicosError

    if (!historicos || historicos.length === 0) {
      return new Response(
        JSON.stringify({ data: { message: 'Nenhum colaborador com setor ativo encontrado.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // Buscar agendamentos recorrentes (rastreamento) para evitar recalcular do zero
    const { data: agendamentos, error: agendamentosError } = await supabase
      .from('agendamentos_recorrentes')
      .select('*')
      .eq('ciclo_nome', ciclo.nome)

    if (agendamentosError) throw agendamentosError

    const agendamentoMap = new Map()
    for (const ag of agendamentos || []) {
      agendamentoMap.set(ag.colaborador_id, ag)
    }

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

    // Definir período do mês atual (UTC para evitar fusos)
    const today = new Date()
    const currentMonthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))
    const currentMonthEnd = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0))

    let avaliacoesCriadas = 0
    const processedColaboradores = new Set()

    for (const hs of historicos) {
      if (!hs.colaborador_id || !hs.data_ingresso) continue

      // Evita duplicidade caso o colaborador tenha múltiplos históricos ativos
      if (processedColaboradores.has(hs.colaborador_id)) continue
      processedColaboradores.add(hs.colaborador_id)

      let proximaData: Date
      let hasAgendamento = false
      let agendamentoId = null

      const agendamento = agendamentoMap.get(hs.colaborador_id)
      if (agendamento && agendamento.proxima_data_avaliacao) {
        hasAgendamento = true
        agendamentoId = agendamento.id
        proximaData = new Date(agendamento.proxima_data_avaliacao + 'T12:00:00Z')
      } else {
        // Cálculo inicial: data_base + dias do ciclo
        let dataBaseStr = hs.data_ingresso
        if (!hs.atualiza_data_ciclo_recorrente && contratoMap.has(hs.colaborador_id)) {
          dataBaseStr = contratoMap.get(hs.colaborador_id)
        }

        proximaData = new Date(dataBaseStr + 'T12:00:00Z')
        proximaData.setUTCDate(proximaData.getUTCDate() + (ciclo.dias || 0))

        // Assumindo ciclo anual, se a data ficar no passado, projeta para o futuro/presente
        while (proximaData < currentMonthStart) {
          proximaData.setUTCFullYear(proximaData.getUTCFullYear() + 1)
        }
      }

      // 3. Se a próxima data estiver dentro do mês vigente, criar a avaliação
      if (proximaData >= currentMonthStart && proximaData <= currentMonthEnd) {
        const proximaDataStr = proximaData.toISOString().split('T')[0]

        // 5. Garantir que não criamos avaliações duplicadas
        const { data: existingAvaliacoes, error: checkError } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', hs.colaborador_id)
          .eq('tipo_ciclo', 'Recorrente')
          .eq('data_vencimento', proximaDataStr)
          .limit(1)

        if (checkError) {
          console.error(`Erro ao verificar avaliações para ${hs.colaborador_id}:`, checkError)
          continue
        }

        if (existingAvaliacoes && existingAvaliacoes.length > 0) {
          continue
        }

        // Novo fluxo para buscar o gestor responsável
        const { data: setorAtivo } = await supabase
          .from('historico_setores')
          .select('setor_id')
          .eq('colaborador_id', hs.colaborador_id)
          .eq('status', 'Ativo')
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        let gestorAtribuidoId = null

        if (setorAtivo && setorAtivo.setor_id) {
          const { data: setorInfo } = await supabase
            .from('setores')
            .select('id, gestor_id, setor_pai_id')
            .eq('id', setorAtivo.setor_id)
            .single()

          if (setorInfo) {
            if (setorInfo.setor_pai_id) {
              const { data: setorPaiInfo } = await supabase
                .from('setores')
                .select('gestor_id')
                .eq('id', setorInfo.setor_pai_id)
                .single()
              gestorAtribuidoId = setorPaiInfo?.gestor_id || null
            } else {
              gestorAtribuidoId = setorInfo.gestor_id
            }
          }
        }

        let isValidGestor = false
        if (gestorAtribuidoId) {
          const { data: gestorExists } = await supabase
            .from('colaboradores')
            .select('id')
            .eq('id', gestorAtribuidoId)
            .eq('status', 'Ativo')
            .single()
          if (gestorExists) isValidGestor = true
        }

        if (!isValidGestor) {
          throw new Error(
            'Não foi possível atribuir um gestor responsável. Verifique se o setor pai possui um gestor designado.',
          )
        }

        const { error: avaliacaoError } = await supabase.from('avaliacoes').insert({
          colaborador_id: hs.colaborador_id,
          gestor_id: gestorAtribuidoId,
          ciclo: ciclo.nome,
          data_limite: proximaDataStr,
          data_vencimento: proximaDataStr,
          status: 'Pendente',
          ciclo_recorrente: true,
          tipo_ciclo: 'Recorrente',
        })

        if (avaliacaoError) {
          console.error(`Erro ao criar avaliação para ${hs.colaborador_id}:`, avaliacaoError)
          continue
        }

        avaliacoesCriadas++

        // 4. Criar registro de rastreamento para a próxima ocorrência (+ 365 dias)
        const nextOccurrence = new Date(proximaData)
        nextOccurrence.setUTCFullYear(nextOccurrence.getUTCFullYear() + 1)
        const nextOccurrenceStr = nextOccurrence.toISOString().split('T')[0]

        if (hasAgendamento) {
          await supabase
            .from('agendamentos_recorrentes')
            .update({
              proxima_data_avaliacao: nextOccurrenceStr,
              data_atualizacao: new Date().toISOString(),
            })
            .eq('id', agendamentoId)
        } else {
          await supabase.from('agendamentos_recorrentes').insert({
            colaborador_id: hs.colaborador_id,
            proxima_data_avaliacao: nextOccurrenceStr,
            frequencia_dias: 365,
            status: 'Ativo',
            ciclo_nome: ciclo.nome,
          })
        }
      }
    }

    return new Response(
      JSON.stringify({
        data: {
          message: 'Processamento concluído com sucesso.',
          avaliacoes_criadas: avaliacoesCriadas,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro na função trigger-recurrent-evaluations:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
