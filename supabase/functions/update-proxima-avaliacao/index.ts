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

    const payload = await req.json()

    // Fallback support for requests coming from trigger webhooks or other edge functions
    let colaborador_id =
      payload.colaborador_id || payload.record?.colaborador_id || payload.record?.id
    let setor_id = payload.setor_id
    let data_ingresso = payload.data_ingresso

    if (!colaborador_id) {
      return new Response(JSON.stringify({ error: 'O campo colaborador_id é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Attempt to fill missing required fields querying the active historico_setores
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
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    console.log(
      `Iniciando update-proxima-avaliacao com colaborador_id=${colaborador_id} setor_id=${setor_id}`,
    )

    const { data: colaborador, error: colabError } = await supabase
      .from('colaboradores')
      .select('eh_gestor')
      .eq('id', colaborador_id)
      .single()

    if (colabError || !colaborador) {
      console.error('Colaborador não encontrado:', colabError)
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    console.log(`eh_gestor=${colaborador.eh_gestor}`)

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
      console.log('Nenhum ciclo ativo encontrado, retornando sucesso')
      return new Response(
        JSON.stringify({ data: { message: 'Nenhum ciclo ativo encontrado, retornando sucesso' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    console.log(`Ciclo encontrado: ciclo_id=${ciclo.id} dias=${ciclo.dias}`)

    let gestor_id = null

    if (!colaborador.eh_gestor) {
      console.log(`Colaborador NÃO é gestor, buscando gestor do seu setor=${setor_id}`)

      const { data: managers, error: errManagers } = await supabase
        .from('historico_setores')
        .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
        .eq('setor_id', setor_id)
        .eq('status', 'Ativo')
        .eq('colaboradores.eh_gestor', true)
        .eq('colaboradores.status', 'Ativo')
        .limit(1)

      if (!errManagers && managers && managers.length > 0) {
        if (managers[0].colaborador_id !== colaborador_id) {
          gestor_id = managers[0].colaborador_id
        }
      }
    } else {
      console.log('Colaborador É gestor, buscando gestor do setor pai')

      const { data: setorData, error: errPai } = await supabase
        .from('setores')
        .select('setor_pai_id')
        .eq('id', setor_id)
        .maybeSingle()

      if (errPai || !setorData) {
        console.log('Setor não encontrado ou erro ao buscar')
      } else {
        const setor_pai_id = setorData.setor_pai_id
        console.log(`setor_pai_id=${setor_pai_id}`)

        if (!setor_pai_id) {
          console.log('Colaborador é responsável por setor raiz, gestor_id = NULL')
        } else {
          console.log(`Buscando gestor do setor pai=${setor_pai_id}`)

          const { data: parentManagers, error: errParentManagers } = await supabase
            .from('historico_setores')
            .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
            .eq('setor_id', setor_pai_id)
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

    const dataBase = new Date(data_ingresso + 'T12:00:00Z')
    dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)
    const proxima_data_avaliacao = dataBase.toISOString().split('T')[0]

    console.log(`proxima_data_avaliacao=${proxima_data_avaliacao}`)

    const limiteBase = new Date(proxima_data_avaliacao + 'T12:00:00Z')
    limiteBase.setUTCDate(limiteBase.getUTCDate() + 7)
    const data_limite = limiteBase.toISOString().split('T')[0]

    console.log(`data_limite=${data_limite}`)
    console.log(
      `Atualizando proxima_avaliacao com colaborador_id=${colaborador_id} ciclo_id=${ciclo.id} gestor_id=${gestor_id || 'NULL'}`,
    )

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
          proxima_data_avaliacao: proxima_data_avaliacao,
          data_limite: data_limite,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)

      if (updateError) throw updateError
    } else {
      const { error: insertError } = await supabase.from('proximas_avaliacoes').insert({
        colaborador_id: colaborador_id,
        ciclo_id: ciclo.id,
        gestor_responsavel_id: gestor_id,
        proxima_data_avaliacao: proxima_data_avaliacao,
        data_limite: data_limite,
      })

      if (insertError) {
        if (insertError.code === '42P01') {
          console.log(
            'Tabela proximas_avaliacoes não encontrada, atualizando apenas colaboradores.proxima_avaliacao',
          )
        } else {
          throw insertError
        }
      }
    }

    // Mantém a coluna proxima_avaliacao sincronizada caso ainda seja consumida pela interface web
    await supabase
      .from('colaboradores')
      .update({ proxima_avaliacao: proxima_data_avaliacao })
      .eq('id', colaborador_id)

    console.log('proxima_avaliacao atualizada com sucesso')

    return new Response(
      JSON.stringify({
        data: {
          message: 'proxima_avaliacao atualizada com sucesso',
          proxima_data_avaliacao,
          data_limite,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro completo:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
