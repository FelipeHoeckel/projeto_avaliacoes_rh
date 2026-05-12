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

    console.log(
      `Iniciando create-experience-evaluations com table=${table} colaborador_id=${record.colaborador_id}`,
    )

    // 1. Se necessita_experiencia = false: retornar sucesso sem fazer nada.
    if (!record.necessita_experiencia) {
      console.log('Sem necessidade de experiência, retornando sucesso')
      return new Response(
        JSON.stringify({
          data: { message: 'Não necessita experiência. Nenhuma avaliação criada.' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const ciclosIds = record.ciclos_experiencia_ids || []
    if (!Array.isArray(ciclosIds) || ciclosIds.length === 0) {
      console.log('Nenhum ciclo selecionado.')
      return new Response(
        JSON.stringify({ data: { message: 'Nenhum ciclo de experiência selecionado.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    console.log(`Necessidade de experiência detectada, ciclos=${ciclosIds.length}`)

    let criadas = 0

    // 2. Se necessita_experiencia = true:
    // a. Para cada ciclo_id em ciclos_experiencia_ids:
    for (const ciclo_id of ciclosIds) {
      console.log(`Processando ciclo_id=${ciclo_id}`)

      // Buscar ciclo em "ciclos_avaliacao"
      const { data: ciclo, error: errCiclo } = await supabase
        .from('ciclos_avaliacao')
        .select('*')
        .eq('id', ciclo_id)
        .single()

      if (errCiclo || !ciclo) {
        console.log('Ciclo não encontrado, pulando')
        continue
      }

      // Buscar setor ativo do colaborador em "historico_setores"
      const { data: setorAtivo, error: errSetor } = await supabase
        .from('historico_setores')
        .select('setor_id')
        .eq('colaborador_id', record.colaborador_id)
        .eq('status', 'Ativo')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (errSetor || !setorAtivo) {
        console.log('Setor ativo não encontrado')
        return new Response(
          JSON.stringify({ error: 'Setor ativo não encontrado para o colaborador.' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }

      // Buscar setor_pai_id deste setor em "setores"
      const { data: setorPai, error: errPai } = await supabase
        .from('setores')
        .select('setor_pai_id')
        .eq('id', setorAtivo.setor_id)
        .single()

      if (errPai || !setorPai) {
        console.log('Setor pai não encontrado')
        continue
      }

      console.log(`setor_pai_id=${setorPai.setor_pai_id}`)

      let gestor_responsavel_id = null

      if (setorPai.setor_pai_id) {
        // Buscar colaborador gestor em "colaboradores" que está cadastrado no setor_pai_id
        const { data: parentManagers, error: errManagers } = await supabase
          .from('historico_setores')
          .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
          .eq('setor_id', setorPai.setor_pai_id)
          .eq('status', 'Ativo')
          .eq('colaboradores.eh_gestor', true)
          .eq('colaboradores.status', 'Ativo')
          .limit(1)

        if (!errManagers && parentManagers && parentManagers.length > 0) {
          gestor_responsavel_id = parentManagers[0].colaborador_id
          console.log(`Gestor encontrado: gestor_id=${gestor_responsavel_id}`)
        } else {
          return new Response(
            JSON.stringify({ error: 'Não há gestor ativo designado para o setor pai.' }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            },
          )
        }
      } else {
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

      // Calculando a data limite
      const dias_ciclo = ciclo.dias || 0
      const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
      dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)
      const data_limite = dataBase.toISOString().split('T')[0]

      console.log(
        `data_ingresso=${record.data_ingresso} dias_ciclo=${dias_ciclo} data_limite=${data_limite}`,
      )

      // Evita duplicação de avaliações
      const { data: existingEval } = await supabase
        .from('avaliacoes')
        .select('id')
        .eq('colaborador_id', record.colaborador_id)
        .eq('ciclo', ciclo.nome)
        .eq('data_limite', data_limite)
        .eq('tipo_ciclo', 'Experiência')
        .limit(1)

      if (existingEval && existingEval.length > 0) {
        continue
      }

      // Criar avaliação
      const { error: insertError } = await supabase.from('avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        gestor_id: gestor_responsavel_id,
        ciclo: ciclo.nome,
        data_limite: data_limite,
        data_vencimento: data_limite,
        status: 'Pendente',
        ciclo_recorrente: false,
        tipo_ciclo: 'Experiência',
        created_at: new Date().toISOString(),
      })

      if (!insertError) {
        console.log(`Avaliação criada com sucesso para ciclo_id=${ciclo_id}`)
        criadas++
      } else {
        console.error('Erro ao criar avaliação:', insertError)
      }
    }

    return new Response(
      JSON.stringify({ data: { message: 'Processamento concluído com sucesso.', criadas } }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro na função create-experience-evaluations:', err)
    return new Response(JSON.stringify({ error: 'Ocorreu um erro interno no servidor.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
