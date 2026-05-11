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
      return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes no payload.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (
      record.status !== 'Ativo' ||
      !record.necessita_experiencia ||
      !record.ciclos_experiencia_ids ||
      record.ciclos_experiencia_ids.length === 0
    ) {
      return new Response(
        JSON.stringify({
          data: { message: 'Condições não atendidas para criar avaliações de experiência.' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .in('id', record.ciclos_experiencia_ids)

    if (ciclosError) throw ciclosError

    if (!ciclos || ciclos.length === 0) {
      return new Response(JSON.stringify({ data: { message: 'Nenhum ciclo encontrado.' } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: colab, error: colabError } = await supabase
      .from('colaboradores')
      .select('gestor_id')
      .eq('id', record.colaborador_id)
      .single()

    if (colabError && colabError.code !== 'PGRST116') {
      throw colabError
    }

    const dataIngresso = new Date(record.data_ingresso + 'T12:00:00Z')

    let criadas = 0

    for (const ciclo of ciclos) {
      const proximaData = new Date(dataIngresso)
      proximaData.setUTCDate(proximaData.getUTCDate() + (ciclo.dias || 0))
      const proximaDataStr = proximaData.toISOString().split('T')[0]

      const { data: existingEval, error: checkError } = await supabase
        .from('avaliacoes')
        .select('id')
        .eq('colaborador_id', record.colaborador_id)
        .eq('ciclo', ciclo.nome)
        .eq('tipo_ciclo', 'Experiência')
        .limit(1)

      if (checkError) {
        console.error('Erro ao verificar avaliação existente:', checkError)
        continue
      }

      if (existingEval && existingEval.length > 0) {
        continue
      }

      const { error: insertError } = await supabase.from('avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        gestor_id: colab?.gestor_id || null,
        ciclo: ciclo.nome,
        data_limite: proximaDataStr,
        data_vencimento: proximaDataStr,
        status: 'Pendente',
        ciclo_recorrente: false,
        tipo_ciclo: 'Experiência',
      })

      if (insertError) {
        console.error('Erro ao inserir avaliação:', insertError)
      } else {
        criadas++
      }
    }

    return new Response(
      JSON.stringify({
        data: { message: `${criadas} avaliações de experiência criadas com sucesso.` },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro na função create-experience-evaluations:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
