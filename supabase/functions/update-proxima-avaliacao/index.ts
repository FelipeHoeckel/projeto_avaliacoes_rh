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
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const payload = await req.json()

    // Compatibilidade com webhooks/triggers
    let colaborador_id =
      payload.colaborador_id || payload.record?.colaborador_id || payload.record?.id

    let setor_id = payload.setor_id
    let data_ingresso = payload.data_ingresso
    let menor_data_avaliacao = payload.menor_data_avaliacao

    if (!colaborador_id) {
      return new Response(
        JSON.stringify({
          error: 'O campo colaborador_id é obrigatório.',
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        },
      )
    }

    // Busca setor ativo e data_ingresso se não vier no payload
    if (!setor_id || !data_ingresso) {
      const { data: setorData } = await supabase
        .from('historico_setores')
        .select('setor_id, data_ingresso')
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (setorData) {
        if (!setor_id) setor_id = setorData.setor_id
        if (!data_ingresso) data_ingresso = setorData.data_ingresso
      }
    }

    if (!setor_id || !data_ingresso) {
      return new Response(
        JSON.stringify({
          error: 'setor_id e data_ingresso são obrigatórios e não foram encontrados no histórico.',
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        },
      )
    }

    console.log(`Iniciando update-proxima-avaliacao com colaborador_id=${colaborador_id}`)

    // Busca colaborador
    const { data: colaborador, error: colabError } = await supabase
      .from('colaboradores')
      .select('id, nome, eh_gestor')
      .eq('id', colaborador_id)
      .single()

    if (colabError || !colaborador) {
      console.error('Erro ao buscar colaborador:', colabError)

      return new Response(
        JSON.stringify({
          error: 'Colaborador não encontrado.',
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        },
      )
    }

    console.log(`Colaborador=${colaborador.nome} eh_gestor=${colaborador.eh_gestor}`)

    // Busca ciclo ativo
    const { data: ciclo, error: cicloError } = await supabase
      .from('ciclos_avaliacao')
      .select('id, dias')
      .eq('status', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (cicloError) {
      console.error('Erro ao buscar ciclo:', cicloError)

      throw cicloError
    }

    if (!ciclo) {
      return new Response(
        JSON.stringify({
          data: {
            message: 'Nenhum ciclo ativo encontrado.',
          },
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        },
      )
    }

    console.log(`Ciclo encontrado: id=${ciclo.id} dias=${ciclo.dias}`)

    let gestor_id = null

    // ======================================================
    // FUNCIONÁRIO COMUM
    // ======================================================

    if (!colaborador.eh_gestor) {
      console.log(`Colaborador NÃO é gestor. Buscando gestor do mesmo setor=${setor_id}`)

      const { data: managers, error: errManagers } = await supabase
        .from('historico_setores')
        .select(`
          colaborador_id,
          created_at,
          colaboradores!inner(
            id,
            nome,
            eh_gestor,
            status
          )
        `)
        .eq('setor_id', setor_id)
        .eq('status', 'Ativo')
        .eq('colaboradores.eh_gestor', true)
        .eq('colaboradores.status', 'Ativo')
        .neq('colaborador_id', colaborador_id)
        .order('created_at', { ascending: false })

      if (errManagers) {
        console.error('Erro ao buscar gestores:', errManagers)
      }

      if (managers && managers.length > 0) {
        gestor_id = managers[0].colaborador_id

        console.log(`Gestor encontrado=${gestor_id}`)
      } else {
        console.log('Nenhum gestor ativo encontrado no setor.')
      }
    }

    // ======================================================
    // GESTOR
    // ======================================================
    else {
      console.log(`Colaborador É gestor. Buscando setor pai do setor=${setor_id}`)

      const { data: setorData, error: errPai } = await supabase
        .from('setores')
        .select(`
            id,
            nome,
            setor_pai_id
          `)
        .eq('id', setor_id)
        .maybeSingle()

      if (errPai) {
        console.error('Erro ao buscar setor:', errPai)
      }

      if (!setorData) {
        console.log('Setor não encontrado.')
      } else {
        console.log(`Setor=${setorData.nome} setor_pai_id=${setorData.setor_pai_id}`)

        const setor_pai_id = setorData.setor_pai_id

        // Gestor raiz
        if (!setor_pai_id) {
          console.log('Setor raiz detectado. gestor_id=NULL')
        } else {
          console.log(`Buscando gestor do setor pai=${setor_pai_id}`)

          const { data: parentManagers, error: errParentManagers } = await supabase
            .from('historico_setores')
            .select(`
              colaborador_id,
              created_at,
              colaboradores!inner(
                id,
                nome,
                eh_gestor,
                status
              )
            `)
            .eq('setor_id', setor_pai_id)
            .eq('status', 'Ativo')
            .eq('colaboradores.eh_gestor', true)
            .eq('colaboradores.status', 'Ativo')
            .neq('colaborador_id', colaborador_id)
            .order('created_at', {
              ascending: false,
            })

          if (errParentManagers) {
            console.error('Erro ao buscar gestor pai:', errParentManagers)
          }

          if (parentManagers && parentManagers.length > 0) {
            gestor_id = parentManagers[0].colaborador_id

            console.log(`Gestor responsável encontrado=${gestor_id}`)
          } else {
            console.log('Nenhum gestor encontrado no setor pai.')
          }
        }
      }
    }

    // ======================================================
    // CALCULA PRÓXIMA AVALIAÇÃO
    // ======================================================

    const dias_ciclo = ciclo.dias || 0

    let proxima_data_avaliacao: string
    let data_limite: string

    if (
      menor_data_avaliacao !== undefined &&
      menor_data_avaliacao !== null &&
      menor_data_avaliacao !== ''
    ) {
      proxima_data_avaliacao = menor_data_avaliacao

      data_limite = menor_data_avaliacao
    } else {
      const dataBase = new Date(data_ingresso + 'T12:00:00Z')

      dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)

      proxima_data_avaliacao = dataBase.toISOString().split('T')[0]

      data_limite = proxima_data_avaliacao
    }

    console.log(`proxima_data_avaliacao=${proxima_data_avaliacao}`)

    // ======================================================
    // UPSERT EM proximas_avaliacoes
    // ======================================================

    const { data: existing } = await supabase
      .from('proximas_avaliacoes')
      .select('id')
      .eq('colaborador_id', colaborador_id)
      .limit(1)
      .maybeSingle()

    if (existing) {
      const { error: updateError } = await supabase
        .from('proximas_avaliacoes')
        .update({
          ciclo_id: ciclo.id,
          gestor_responsavel_id: gestor_id,
          proxima_data_avaliacao,
          data_limite,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)

      if (updateError) {
        throw updateError
      }
    } else {
      const { error: insertError } = await supabase.from('proximas_avaliacoes').insert({
        colaborador_id,
        ciclo_id: ciclo.id,
        gestor_responsavel_id: gestor_id,
        proxima_data_avaliacao,
        data_limite,
      })

      if (insertError) {
        throw insertError
      }
    }

    // Mantém sincronizado
    await supabase
      .from('colaboradores')
      .update({
        proxima_avaliacao: proxima_data_avaliacao,
      })
      .eq('id', colaborador_id)

    console.log('Próxima avaliação atualizada com sucesso.')

    return new Response(
      JSON.stringify({
        data: {
          message: 'proxima_avaliacao atualizada com sucesso',
          gestor_id,
          proxima_data_avaliacao,
          data_limite,
        },
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      },
    )
  } catch (err: any) {
    console.error('Erro completo:', err)

    return new Response(
      JSON.stringify({
        error: err.message || 'Ocorreu um erro interno no servidor.',
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      },
    )
  }
})
