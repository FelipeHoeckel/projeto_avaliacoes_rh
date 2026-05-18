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
        { status: 401, headers: corsHeaders },
      )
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

    if (!colaborador_id) {
      return new Response(JSON.stringify({ error: 'O ID do colaborador é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!novo_setor_id && !novo_cargo_id) {
      return new Response(
        JSON.stringify({ error: 'É necessário informar o novo setor ou novo cargo.' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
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
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const { data: colaborador } = await supabase
      .from('colaboradores')
      .select('id, eh_gestor')
      .eq('id', colaborador_id)
      .single()
    if (!colaborador)
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })

    if (novo_setor_id) {
      const { data: setor } = await supabase
        .from('setores')
        .select('id, ativo')
        .eq('id', novo_setor_id)
        .single()
      if (!setor || !setor.ativo)
        return new Response(JSON.stringify({ error: 'Setor inválido ou inativo.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })

      if (colaborador.eh_gestor) {
        const { data: sectorManagers } = await supabase
          .from('historico_setores')
          .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
          .eq('setor_id', novo_setor_id)
          .eq('status', 'Ativo')
          .eq('colaboradores.eh_gestor', true)
          .eq('colaboradores.status', 'Ativo')
          .neq('colaborador_id', colaborador_id)
          .limit(1)

        if (sectorManagers && sectorManagers.length > 0) {
          return new Response(
            JSON.stringify({ error: 'Este setor já possui um gestor responsável.' }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
          )
        }
      }
    }

    if (novo_cargo_id) {
      const { data: cargo } = await supabase
        .from('descritivos_funcao')
        .select('id, ativo, eh_cargo_gestao')
        .eq('id', novo_cargo_id)
        .single()
      if (!cargo || !cargo.ativo)
        return new Response(JSON.stringify({ error: 'Cargo inválido ou inativo.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      if (cargo.eh_cargo_gestao !== colaborador.eh_gestor) {
        return new Response(JSON.stringify({ error: 'Incompatibilidade de gestor/cargo.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    const todayObj = new Date()
    const todayStr = todayObj.toISOString().split('T')[0]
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
        data_ingresso: todayStr,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
      }
      const { data: inserted } = await supabase
        .from('historico_setores')
        .insert(payloadSetor)
        .select('*')
        .single()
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
        data_ingresso: todayStr,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
      }
      const { data: inserted } = await supabase
        .from('historico_cargos')
        .insert(payloadCargo)
        .select('*')
        .single()
      hcData = inserted
    }

    if (atualizar_data_base_recorrente) {
      const { data: ciclosReq } = await supabase
        .from('ciclos_avaliacao')
        .select('nome, dias')
        .eq('tipo', 'Recorrente')
        .eq('status', 'Ativo')
        .limit(1)
      if (ciclosReq && ciclosReq.length > 0) {
        const cicloRec = ciclosReq[0]
        const dataLimite = new Date(todayObj)
        dataLimite.setUTCDate(dataLimite.getUTCDate() + (cicloRec.dias || 0))
        const dataLimiteStr = dataLimite.toISOString().split('T')[0]

        await supabase
          .from('avaliacoes')
          .update({ data_limite: dataLimiteStr, data_vencimento: dataLimiteStr })
          .eq('colaborador_id', colaborador_id)
          .eq('tipo_ciclo', 'Recorrente')
          .eq('status', 'Pendente')
      }
    }

    if (necessidade_experiencia) {
      if (hsData) {
        await supabase.functions
          .invoke('create-experience-evaluations', {
            body: { record: { ...hsData, ciclos_experiencia_ids: ciclos_selecionados } },
          })
          .catch(() => {})
      }
      if (hcData) {
        await supabase.functions
          .invoke('create-experience-evaluations', {
            body: { record: { ...hcData, ciclos_experiencia_ids: ciclos_selecionados } },
          })
          .catch(() => {})
      }
    }

    if (hsData || hcData) {
      await supabase.functions
        .invoke('create-recurrent-evaluations', { body: { record: { colaborador_id } } })
        .catch(() => {})
    }

    return new Response(
      JSON.stringify({ data: { message: 'Atualização concluída com sucesso.' } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
