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
    // a. Buscar setor ativo do colaborador em "historico_setores" onde colaborador_id = record.colaborador_id e status = "Ativo".
    const { data: setorAtivo, error: errSetor } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', record.colaborador_id)
      .eq('status', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    // b. Se não encontrar setor: Log "Setor ativo não encontrado" e retornar erro 400 "Setor ativo não encontrado para o colaborador".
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

    // c. Buscar setor_pai_id em "setores" onde id = setor_id.
    const { data: setor, error: errPai } = await supabase
      .from('setores')
      .select('setor_pai_id')
      .eq('id', setorAtivo.setor_id)
      .maybeSingle()

    if (errPai || !setor) {
      return new Response(JSON.stringify({ error: 'Setor não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // d. Log "setor_pai_id=" + setor_pai_id
    console.log(`setor_pai_id=${setor.setor_pai_id}`)

    // e. Se setor_pai_id é nulo: retornar erro 400 "Este colaborador é responsável por um setor raiz".
    if (!setor.setor_pai_id) {
      return new Response(
        JSON.stringify({ error: 'Este colaborador é responsável por um setor raiz' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // f. Buscar gestor em "colaboradores" onde eh_gestor = true, status = "Ativo" e que está em "historico_setores" com setor_id = setor_pai_id e status = "Ativo".
    const { data: parentManagers, error: errManagers } = await supabase
      .from('historico_setores')
      .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
      .eq('setor_id', setor.setor_pai_id)
      .eq('status', 'Ativo')
      .eq('colaboradores.eh_gestor', true)
      .eq('colaboradores.status', 'Ativo')
      .limit(1)

    let gestor_responsavel_id = null

    if (!errManagers && parentManagers && parentManagers.length > 0) {
      gestor_responsavel_id = parentManagers[0].colaborador_id
      // g. Log "Gestor encontrado: gestor_id=" + gestor_id
      console.log(`Gestor encontrado: gestor_id=${gestor_responsavel_id}`)
    } else {
      // h. Se não encontrar gestor: retornar erro 400 "Não há gestor ativo designado para o setor pai".
      return new Response(
        JSON.stringify({ error: 'Não há gestor ativo designado para o setor pai' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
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

    // n. Criar avaliação em "avaliacoes"
    const { error: insertError } = await supabase.from('avaliacoes').insert({
      colaborador_id: record.colaborador_id,
      gestor_id: gestor_responsavel_id,
      ciclo: ciclo.nome,
      data_limite: dataLimiteStr,
      data_vencimento: primeiraDataStr,
      status: 'Pendente',
      ciclo_recorrente: true,
      tipo_ciclo: 'Recorrente',
      created_at: new Date().toISOString(),
    })

    if (insertError) throw insertError

    // o. Log "Avaliação recorrente criada com sucesso"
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
    console.error('Erro na função create-recurrent-evaluations:', err)
    return new Response(JSON.stringify({ error: 'Ocorreu um erro interno no servidor.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
