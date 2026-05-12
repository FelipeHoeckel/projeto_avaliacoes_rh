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

    // 1. Buscar ciclo em "ciclos_avaliacao" onde tipo = "Recorrente" e status = "Ativo"
    const { data: ciclo, error: errCiclo } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .maybeSingle()

    // 2. Se não encontrar ciclo recorrente: retornar sucesso sem fazer nada.
    if (errCiclo || !ciclo) {
      return new Response(
        JSON.stringify({ data: { message: 'Nenhum ciclo recorrente ativo encontrado.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 3. Se encontrar ciclo recorrente:
    // a. Buscar setor ativo do colaborador em "historico_setores" onde colaborador_id = record.colaborador_id e status = "Ativo".
    const { data: setorAtivo, error: errSetor } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', record.colaborador_id)
      .eq('status', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (errSetor || !setorAtivo) {
      return new Response(
        JSON.stringify({ error: 'Setor ativo não encontrado para o colaborador.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // b. Buscar setor_pai_id deste setor em "setores".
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

    let gestor_responsavel_id = null

    // c. Se setor_pai_id existe:
    if (setor.setor_pai_id) {
      // Buscar colaborador gestor em "colaboradores" onde eh_gestor = true, status = "Ativo" e que está cadastrado no setor_pai_id
      const { data: parentManagers, error: errManagers } = await supabase
        .from('historico_setores')
        .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
        .eq('setor_id', setor.setor_pai_id)
        .eq('status', 'Ativo')
        .eq('colaboradores.eh_gestor', true)
        .eq('colaboradores.status', 'Ativo')
        .limit(1)

      if (!errManagers && parentManagers && parentManagers.length > 0) {
        gestor_responsavel_id = parentManagers[0].colaborador_id
      } else {
        // Se não encontrar: retornar erro 400
        return new Response(
          JSON.stringify({ error: 'Não há gestor ativo designado para o setor pai.' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }
    } else {
      // d. Se setor_pai_id não existe: retornar erro 400
      return new Response(
        JSON.stringify({
          error:
            'Este colaborador é responsável por um setor raiz. Não há gestor superior para realizar sua avaliação.',
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // e. Calcular primeira avaliação recorrente: data_ingresso + dias_ciclo.
    const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
    dataBase.setUTCDate(dataBase.getUTCDate() + (ciclo.dias || 0))
    const primeiraDataStr = dataBase.toISOString().split('T')[0]

    // f. data_limite = primeira_avaliacao + 7 dias
    const dataLimite = new Date(primeiraDataStr + 'T12:00:00Z')
    dataLimite.setUTCDate(dataLimite.getUTCDate() + 7)
    const dataLimiteStr = dataLimite.toISOString().split('T')[0]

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
      return new Response(
        JSON.stringify({ data: { message: 'Avaliação recorrente já existe para esta data.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // f. Criar avaliação em "avaliacoes"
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
