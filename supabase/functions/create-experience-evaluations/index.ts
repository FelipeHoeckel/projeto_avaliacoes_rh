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

    console.log(`eh_gestor=${colaborador.eh_gestor}`)

    let criadas = 0

    for (const ciclo_id of ciclosIds) {
      console.log(`Processando ciclo_id=${ciclo_id}`)

      const { data: ciclo, error: errCiclo } = await supabase
        .from('ciclos_avaliacao')
        .select('*')
        .eq('id', ciclo_id)
        .single()

      if (errCiclo || !ciclo) {
        console.log('Ciclo não encontrado, pulando')
        continue
      }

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

      let gestor_id = null

      if (!colaborador.eh_gestor) {
        console.log(`Colaborador NÃO é gestor, buscando gestor do seu setor=${setorAtivo.setor_id}`)

        const { data: managers, error: errManagers } = await supabase
          .from('historico_setores')
          .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
          .eq('setor_id', setorAtivo.setor_id)
          .eq('status', 'Ativo')
          .eq('colaboradores.eh_gestor', true)
          .eq('colaboradores.status', 'Ativo')
          .limit(1)

        if (!errManagers && managers && managers.length > 0) {
          // Garante que o colaborador não seja avaliador de si mesmo caso haja alguma falha na base
          if (managers[0].colaborador_id !== record.colaborador_id) {
            gestor_id = managers[0].colaborador_id
          }
        }
      } else {
        console.log('Colaborador É gestor, buscando gestor do setor pai')
        const { data: setorData, error: errPai } = await supabase
          .from('setores')
          .select('setor_pai_id')
          .eq('id', setorAtivo.setor_id)
          .single()

        if (errPai || !setorData) {
          console.log('Setor não encontrado ou erro ao buscar')
        } else {
          console.log(`setor_pai_id=${setorData.setor_pai_id}`)
          if (!setorData.setor_pai_id) {
            console.log('Colaborador é responsável por setor raiz, gestor_id = NULL')
          } else {
            console.log(`Buscando gestor do setor pai=${setorData.setor_pai_id}`)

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

      if (gestor_id) {
        console.log(`Gestor encontrado: gestor_id=${gestor_id}`)
      } else {
        console.log('Nenhum gestor ativo encontrado, gestor_id = NULL')
      }

      const dias_ciclo = ciclo.dias || 0
      console.log(`dias_ciclo=${dias_ciclo}`)

      const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
      dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)
      const data_limite = dataBase.toISOString().split('T')[0]

      console.log(
        `data_ingresso=${record.data_ingresso} dias_ciclo=${dias_ciclo} data_limite=${data_limite}`,
      )
      console.log(
        `Criando avaliação com colaborador_id=${record.colaborador_id} ciclo_id=${ciclo_id} gestor_id=${gestor_id || 'NULL'}`,
      )

      const { data: existingEval, error: errExisting } = await supabase
        .from('avaliacoes')
        .select('id')
        .eq('colaborador_id', record.colaborador_id)
        .eq('ciclo', ciclo.nome)
        .eq('data_limite', data_limite)
        .eq('tipo_ciclo', 'Experiência')
        .limit(1)

      if (errExisting) {
        console.error('Erro ao verificar avaliações existentes:', errExisting)
        throw errExisting
      }

      if (existingEval && existingEval.length > 0) {
        console.log(`Avaliação já existe para ciclo_id=${ciclo_id}`)
        continue
      }

      const { error: insertError } = await supabase.from('avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        gestor_id: gestor_id,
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
        throw insertError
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
    console.error('Erro completo capturado na função create-experience-evaluations:', err)
    return new Response(
      JSON.stringify({
        error:
          'Ocorreu um erro interno no servidor ao processar a avaliação de experiência. Detalhes no log do servidor.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
