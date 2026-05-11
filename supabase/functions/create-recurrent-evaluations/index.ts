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
      return new Response(JSON.stringify({ error: 'Authorization header ausente.' }), {
        status: 401,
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

    if (!record || !record.colaborador_id || !record.data_ingresso || !table) {
      return new Response(
        JSON.stringify({
          error: 'Campos obrigatórios ausentes no payload (colaborador_id, data_ingresso, table).',
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    if (record.status !== 'Ativo') {
      return new Response(
        JSON.stringify({ data: { message: 'Registro não está ativo. Nenhuma ação realizada.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 1. Buscar o ciclo recorrente ativo
    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .limit(1)

    if (ciclosError) throw ciclosError

    if (!ciclos || ciclos.length === 0) {
      return new Response(
        JSON.stringify({
          data: { message: 'Nenhum ciclo recorrente ativo encontrado no momento.' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const ciclo = ciclos[0]

    // 2a. Calcular primeira_data_avaliacao
    const dataIngresso = new Date(record.data_ingresso + 'T12:00:00Z')
    const primeiraData = new Date(dataIngresso)
    primeiraData.setUTCDate(primeiraData.getUTCDate() + (ciclo.dias || 0))
    const primeiraDataStr = primeiraData.toISOString().split('T')[0]

    // 3. Garantir que avaliações duplicadas não sejam criadas
    const { data: existingEval, error: checkError } = await supabase
      .from('avaliacoes')
      .select('id')
      .eq('colaborador_id', record.colaborador_id)
      .eq('tipo_ciclo', 'Recorrente')
      .eq('data_vencimento', primeiraDataStr)
      .limit(1)

    if (checkError) throw checkError

    if (existingEval && existingEval.length > 0) {
      // Mesmo existindo, garantir que o histórico tenha o registro da próxima recorrência salvo
      if (!record.proxima_recorrencia) {
        await supabase
          .from(table)
          .update({
            proxima_recorrencia: primeiraDataStr,
          })
          .eq('id', record.id)
      }

      return new Response(
        JSON.stringify({
          data: { message: 'A avaliação já existe para esta data e colaborador.' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // Buscar gestor_id atual do colaborador para associar à avaliação
    const { data: colab, error: colabError } = await supabase
      .from('colaboradores')
      .select('gestor_id')
      .eq('id', record.colaborador_id)
      .single()

    if (colabError && colabError.code !== 'PGRST116') {
      throw colabError
    }

    // 2b. Criar avaliação
    const { error: insertError } = await supabase.from('avaliacoes').insert({
      colaborador_id: record.colaborador_id,
      gestor_id: colab?.gestor_id || null,
      ciclo: ciclo.nome,
      data_limite: primeiraDataStr,
      data_vencimento: primeiraDataStr,
      status: 'Pendente',
      ciclo_recorrente: true,
      tipo_ciclo: 'Recorrente',
    })

    if (insertError) throw insertError

    // 2c. Armazenar em "proxima_recorrencia"
    const { error: updateError } = await supabase
      .from(table)
      .update({
        proxima_recorrencia: primeiraDataStr,
      })
      .eq('id', record.id)

    if (updateError) throw updateError

    return new Response(
      JSON.stringify({
        data: {
          message: 'Avaliação recorrente criada e agendada com sucesso.',
          data_vencimento: primeiraDataStr,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro na função create-recurrent-evaluations:', err)
    return new Response(
      JSON.stringify({
        error:
          err.message ||
          'Ocorreu um erro interno no servidor ao tentar criar a avaliação recorrente.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
