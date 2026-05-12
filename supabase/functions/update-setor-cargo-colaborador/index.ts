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
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    const authHeader = req.headers.get('Authorization')

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Não autorizado. Header Authorization ausente.' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Não autorizado. Token inválido.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const body = await req.json()
    const {
      colaborador_id,
      novo_setor_id,
      novo_cargo_id,
      necessidade_experiencia,
      ciclos_selecionados,
      atualizar_data_base_recorrente,
    } = body

    console.log(`Iniciando update-setor-cargo-colaborador com colaborador_id=${colaborador_id}`)

    if (!colaborador_id) {
      return new Response(JSON.stringify({ error: 'O ID do colaborador é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!novo_setor_id && !novo_cargo_id) {
      return new Response(
        JSON.stringify({ error: 'É necessário informar o novo setor ou novo cargo.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    if (
      necessidade_experiencia &&
      (!ciclos_selecionados ||
        !Array.isArray(ciclos_selecionados) ||
        ciclos_selecionados.length === 0)
    ) {
      return new Response(
        JSON.stringify({ error: 'Selecione pelo menos um ciclo de experiência.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { data: colaborador, error: colabErr } = await supabase
      .from('colaboradores')
      .select('id, eh_gestor')
      .eq('id', colaborador_id)
      .single()

    if (colabErr || !colaborador) {
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    console.log(`eh_gestor=${colaborador.eh_gestor}`)

    if (novo_setor_id) {
      const { data: setor, error: setorErr } = await supabase
        .from('setores')
        .select('id, ativo')
        .eq('id', novo_setor_id)
        .single()
      if (setorErr || !setor || !setor.ativo) {
        return new Response(JSON.stringify({ error: 'Setor inválido ou inativo.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    if (novo_cargo_id) {
      const { data: cargo, error: cargoErr } = await supabase
        .from('descritivos_funcao')
        .select('id, ativo, eh_cargo_gestao')
        .eq('id', novo_cargo_id)
        .single()
      if (cargoErr || !cargo || !cargo.ativo) {
        return new Response(JSON.stringify({ error: 'Cargo inválido ou inativo.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      if (cargo.eh_cargo_gestao !== colaborador.eh_gestor) {
        return new Response(
          JSON.stringify({
            error:
              'Incompatibilidade: a configuração de gestor não corresponde ao cargo selecionado.',
          }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }
    }

    const todayObj = new Date()
    const today = todayObj.toISOString().split('T')[0]
    let hsData = null
    let hcData = null

    if (novo_setor_id) {
      await supabase
        .from('historico_setores')
        .update({ status: 'Inativo' })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')

      const payloadSetor = {
        colaborador_id,
        setor_id: novo_setor_id,
        data_ingresso: today,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
      }

      const { data: inserted, error: insertErr } = await supabase
        .from('historico_setores')
        .insert(payloadSetor)
        .select('*')
        .single()
      if (insertErr) throw new Error('Falha ao inserir novo setor: ' + insertErr.message)
      hsData = inserted
    }

    if (novo_cargo_id) {
      await supabase
        .from('historico_cargos')
        .update({ status: 'Inativo' })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')

      const payloadCargo = {
        colaborador_id,
        descritivo_funcao_id: novo_cargo_id,
        data_ingresso: today,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
      }

      const { data: inserted, error: insertErr } = await supabase
        .from('historico_cargos')
        .insert(payloadCargo)
        .select('*')
        .single()
      if (insertErr) throw new Error('Falha ao inserir novo cargo: ' + insertErr.message)
      hcData = inserted
    }

    if (atualizar_data_base_recorrente) {
      console.log('Recalculando data_limite com base em data_mudanca')
      const data_base = todayObj

      if (ciclos_selecionados && Array.isArray(ciclos_selecionados)) {
        for (const ciclo_id of ciclos_selecionados) {
          const { data: ciclo } = await supabase
            .from('ciclos_avaliacao')
            .select('nome, dias')
            .eq('id', ciclo_id)
            .single()

          if (ciclo && typeof ciclo.dias === 'number') {
            const dataLimite = new Date(data_base)
            dataLimite.setUTCDate(dataLimite.getUTCDate() + ciclo.dias)
            const dataLimiteStr = dataLimite.toISOString().split('T')[0]

            console.log(`Ciclo ${ciclo_id} data_limite=${dataLimiteStr}`)

            await supabase
              .from('avaliacoes')
              .update({ data_limite: dataLimiteStr, data_vencimento: dataLimiteStr })
              .eq('colaborador_id', colaborador_id)
              .eq('ciclo', ciclo.nome)
              .eq('status', 'Pendente')
          }
        }
      }
    } else {
      console.log('Mantendo data_limite anterior')
    }

    try {
      await supabase.functions.invoke('update-proxima-avaliacao', {
        body: { colaborador_id },
      })
    } catch (e: any) {
      console.error('Erro ao chamar update-proxima-avaliacao:', e.message)
    }

    if (necessidade_experiencia) {
      if (hsData) {
        try {
          await supabase.functions.invoke('create-experience-evaluations', {
            body: { table: 'historico_setores', record: hsData },
          })
        } catch (e: any) {
          console.error(
            'Erro ao chamar create-experience-evaluations para historico_setores:',
            e.message,
          )
        }
      }
      if (hcData) {
        try {
          await supabase.functions.invoke('create-experience-evaluations', {
            body: { table: 'historico_cargos', record: hcData },
          })
        } catch (e: any) {
          console.error(
            'Erro ao chamar create-experience-evaluations para historico_cargos:',
            e.message,
          )
        }
      }
    }

    return new Response(
      JSON.stringify({ data: { message: 'Atualização concluída com sucesso.' } }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro em update-setor-cargo-colaborador:', err)
    return new Response(JSON.stringify({ error: err.message || 'Ocorreu um erro interno.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
