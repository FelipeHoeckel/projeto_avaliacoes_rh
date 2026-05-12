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
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const payload = await req.json()
    const { table, record } = payload

    if (!table || !record || !record.colaborador_id || !record.data_ingresso) {
      return new Response(
        JSON.stringify({ error: 'Campos obrigatórios ausentes no corpo da requisição.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 1. Log: Iniciando create-recurrent-evaluations com table=... colaborador_id=...
    console.log(
      `Iniciando create-recurrent-evaluations com table=${table} colaborador_id=${record.colaborador_id}`,
    )

    // 2. Buscar ciclo em "ciclos" onde tipo = "Recorrente" e status = "Ativo"
    const { data: ciclo, error: errCiclo } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .maybeSingle()

    // 4. Se não encontrar ciclo recorrente: Log "Nenhum ciclo recorrente encontrado, retornando sucesso" e retornar sucesso.
    if (errCiclo || !ciclo) {
      console.log('Nenhum ciclo recorrente encontrado, retornando sucesso')
      return new Response(
        JSON.stringify({ data: { message: 'Nenhum ciclo recorrente ativo encontrado.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 3. Log "Ciclo recorrente encontrado: ciclo_id=" + ciclo_id
    console.log(`Ciclo recorrente encontrado: ciclo_id=${ciclo.id}`)

    // 5. Se encontrar ciclo recorrente:
    // a. Buscar colaborador em "colaboradores" onde id = record.colaborador_id.
    const { data: colaborador, error: errColab } = await supabase
      .from('colaboradores')
      .select('eh_gestor')
      .eq('id', record.colaborador_id)
      .single()

    if (errColab || !colaborador) {
      console.error('Erro ao buscar colaborador:', errColab)
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // b. Log "eh_gestor=" + colaborador.eh_gestor
    console.log(`eh_gestor=${colaborador.eh_gestor}`)

    // c. Buscar setor ativo do colaborador em "historico_setores" onde colaborador_id = record.colaborador_id e status = "Ativo".
    const { data: setorAtivo, error: errSetor } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', record.colaborador_id)
      .eq('status', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    // d. Se não encontrar setor: Log "Setor ativo não encontrado" e retornar erro 400 "Setor ativo não encontrado para o colaborador".
    if (errSetor || !setorAtivo) {
      console.log('Setor ativo não encontrado')
      return new Response(
        JSON.stringify({ error: 'Setor ativo não encontrado para o colaborador' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    let gestor_id = null

    // e. Se colaborador.eh_gestor = false:
    if (!colaborador.eh_gestor) {
      // Log "Colaborador NÃO é gestor, buscando gestor do seu setor=" + setor_id
      console.log(`Colaborador NÃO é gestor, buscando gestor do seu setor=${setorAtivo.setor_id}`)

      // Buscar gestor em "colaboradores" onde eh_gestor = true, status = "Ativo" E que está em "historico_setores" com setor_id = setor_id e status = "Ativo".
      const { data: managers, error: errManagers } = await supabase
        .from('historico_setores')
        .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
        .eq('setor_id', setorAtivo.setor_id)
        .eq('status', 'Ativo')
        .eq('colaboradores.eh_gestor', true)
        .eq('colaboradores.status', 'Ativo')
        .limit(1)

      if (!errManagers && managers && managers.length > 0) {
        if (managers[0].colaborador_id !== record.colaborador_id) {
          gestor_id = managers[0].colaborador_id
        }
      }
    }
    // f. Se colaborador.eh_gestor = true:
    else {
      // Log "Colaborador É gestor, buscando gestor do setor pai"
      console.log('Colaborador É gestor, buscando gestor do setor pai')

      // Buscar setor_pai_id em "setores" onde id = setor_id.
      const { data: setorData, error: errPai } = await supabase
        .from('setores')
        .select('setor_pai_id')
        .eq('id', setorAtivo.setor_id)
        .maybeSingle()

      if (errPai || !setorData) {
        console.log('Setor não encontrado ou erro ao buscar')
      } else {
        // Log "setor_pai_id=" + setor_pai_id
        console.log(`setor_pai_id=${setorData.setor_pai_id}`)

        // Se setor_pai_id é nulo: Log "Colaborador é responsável por setor raiz, gestor_id = NULL"
        if (!setorData.setor_pai_id) {
          console.log('Colaborador é responsável por setor raiz, gestor_id = NULL')
        }
        // Se setor_pai_id não é nulo:
        else {
          // Log "Buscando gestor do setor pai=" + setor_pai_id
          console.log(`Buscando gestor do setor pai=${setorData.setor_pai_id}`)

          // Buscar gestor em "colaboradores" onde eh_gestor = true, status = "Ativo" E que está em "historico_setores" com setor_id = setor_pai_id e status = "Ativo".
          const { data: parentManagers, error: errParentManagers } = await supabase
            .from('historico_setores')
            .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
            .eq('setor_id', setorData.setor_pai_id)
            .eq('status', 'Ativo')
            .eq('colaboradores.eh_gestor', true)
            .eq('colaboradores.status', 'Ativo')
            .limit(1)

          if (!errParentManagers && parentManagers && parentManagers.length > 0) {
            gestor_id = parentManagers[0].colaborador_id
          }
        }
      }
    }

    // g. Se encontrar gestor: Log "Gestor encontrado: gestor_id=" + gestor_id
    if (gestor_id) {
      console.log(`Gestor encontrado: gestor_id=${gestor_id}`)
    }
    // h. Se não encontrar gestor: Log "Nenhum gestor ativo encontrado, gestor_id = NULL"
    else {
      console.log('Nenhum gestor ativo encontrado, gestor_id = NULL')
    }

    // i. Buscar dias_ciclo em "ciclos" onde id = ciclo_id.
    const dias_ciclo = ciclo.dias || 0

    // j. Calcular primeira avaliação recorrente: data_ingresso + dias_ciclo (em dias).
    const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
    dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)
    const primeiraDataStr = dataBase.toISOString().split('T')[0]

    // k. Log "data_ingresso=" + data_ingresso + " dias_ciclo=" + dias_ciclo + " primeira_avaliacao=" + primeira_avaliacao
    console.log(
      `data_ingresso=${record.data_ingresso} dias_ciclo=${dias_ciclo} primeira_avaliacao=${primeiraDataStr}`,
    )

    // l. Calcular data_limite = primeira_avaliacao + 7 dias.
    const dataLimite = new Date(primeiraDataStr + 'T12:00:00Z')
    dataLimite.setUTCDate(dataLimite.getUTCDate() + 7)
    const dataLimiteStr = dataLimite.toISOString().split('T')[0]

    // m. Log "data_limite=" + data_limite
    console.log(`data_limite=${dataLimiteStr}`)

    // Evitar duplicação de avaliações recorrentes para a mesma data
    const { data: existingEval } = await supabase
      .from('avaliacoes')
      .select('id')
      .eq('colaborador_id', record.colaborador_id)
      .eq('ciclo', ciclo.nome)
      .eq('data_vencimento', primeiraDataStr)
      .eq('tipo_ciclo', 'Recorrente')
      .limit(1)

    if (existingEval && existingEval.length > 0) {
      console.log('Avaliação recorrente já existe para esta data.')
      return new Response(
        JSON.stringify({ data: { message: 'Avaliação recorrente já existe para esta data.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // n. Log "Criando avaliação recorrente com colaborador_id=" + colaborador_id + " ciclo_id=" + ciclo_id + " gestor_id=" + (gestor_id || "NULL")
    console.log(
      `Criando avaliação recorrente com colaborador_id=${record.colaborador_id} ciclo_id=${ciclo.id} gestor_id=${gestor_id || 'NULL'}`,
    )

    // o. Criar avaliação em "avaliacoes"
    const { error: insertError } = await supabase.from('avaliacoes').insert({
      colaborador_id: record.colaborador_id,
      gestor_id: gestor_id,
      ciclo: ciclo.nome,
      data_limite: dataLimiteStr,
      data_vencimento: primeiraDataStr,
      status: 'Pendente',
      ciclo_recorrente: true,
      tipo_ciclo: 'Recorrente',
      created_at: new Date().toISOString(),
    })

    if (insertError) throw insertError

    // p. Log "Avaliação recorrente criada com sucesso"
    console.log('Avaliação recorrente criada com sucesso')

    // Opcional: Atualizar a proxima_recorrencia na tabela de histórico para rastreamento futuro
    await supabase.from(table).update({ proxima_recorrencia: primeiraDataStr }).eq('id', record.id)

    return new Response(
      JSON.stringify({
        data: {
          message: 'Avaliação recorrente criada com sucesso.',
          proxima_recorrencia: primeiraDataStr,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro completo capturado na função create-recurrent-evaluations:', err)
    return new Response(
      JSON.stringify({
        error:
          'Ocorreu um erro interno no servidor ao processar a avaliação recorrente. Detalhes no log do servidor.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
