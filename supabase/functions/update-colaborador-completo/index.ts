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
      return new Response(JSON.stringify({ error: 'Ausência de token de autorização' }), {
        status: 401,
        headers: corsHeaders,
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Não autorizado. Token inválido.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const body = await req.json()
    const {
      colaborador_id,
      nome,
      email,
      telefone,
      eh_gestor,
      data_inicio,
      data_fim,
      status,
      novo_setor_id,
      novo_cargo_id,
      setor_id,
      cargo_id,
      necessidade_experiencia,
      ciclos_selecionados,
      atualizar_data_base_recorrente,
      nova_contratacao,
      avatar_url,
      grupo_id,
    } = body

    if (!colaborador_id || !nome || !nome.trim()) {
      return new Response(JSON.stringify({ error: 'Dados obrigatórios ausentes.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: userCurrent } = await supabase
      .from('colaboradores')
      .select('status')
      .eq('id', colaborador_id)
      .single()

    if (eh_gestor && (status === 'Ativo' || !status)) {
      const target_setor = novo_setor_id || setor_id
      if (target_setor) {
        const { data: sectorManagers } = await supabase
          .from('historico_setores')
          .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
          .eq('setor_id', target_setor)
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

    const { error: errUpdateColab } = await supabase
      .from('colaboradores')
      .update({
        nome: nome.trim(),
        email: email ? email.trim() : null,
        telefone: telefone ? telefone.replace(/\D/g, '') : null,
        eh_gestor,
        status: status || 'Ativo',
        avatar_url: avatar_url || null,
        grupo_id: grupo_id || null,
      })
      .eq('id', colaborador_id)

    if (errUpdateColab) throw errUpdateColab

    if (grupo_id !== undefined && email) {
      await supabase
        .from('usuarios')
        .update({ grupo_id: grupo_id || null })
        .eq('email', email.trim())
    }

    const todayStr = new Date().toISOString().split('T')[0]

    // INACTIVATION LOGIC
    if (status === 'Inativo' && userCurrent?.status === 'Ativo') {
      const { data: contrato } = await supabase
        .from('historico_contratos')
        .select('id')
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
        .order('data_contratacao', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (contrato) {
        await supabase
          .from('historico_contratos')
          .update({ data_desligamento: data_fim || todayStr, status: 'Inativo' })
          .eq('id', contrato.id)
      }
      await supabase
        .from('historico_setores')
        .update({ status: 'Inativo' })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
      await supabase
        .from('historico_cargos')
        .update({ status: 'Inativo' })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
      await supabase
        .from('avaliacoes')
        .delete()
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Pendente')
      return new Response(JSON.stringify({ data: { success: true } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // REHIRE LOGIC
    if (nova_contratacao) {
      await supabase.from('historico_contratos').insert({
        colaborador_id,
        data_contratacao: data_inicio || todayStr,
        status: 'Ativo',
      })
      await supabase.from('historico_setores').insert({
        colaborador_id,
        setor_id: setor_id,
        data_ingresso: data_inicio || todayStr,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
      })
      await supabase.from('historico_cargos').insert({
        colaborador_id,
        descritivo_funcao_id: cargo_id,
        data_ingresso: data_inicio || todayStr,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
      })

      if (necessidade_experiencia) {
        await supabase.functions
          .invoke('create-experience-evaluations', {
            body: {
              record: {
                colaborador_id,
                data_ingresso: data_inicio || todayStr,
                necessita_experiencia: true,
                ciclos_experiencia_ids: ciclos_selecionados,
              },
            },
          })
          .catch(() => {})
      }
      await supabase.functions
        .invoke('create-recurrent-evaluations', { body: { record: { colaborador_id } } })
        .catch(() => {})

      return new Response(JSON.stringify({ data: { success: true } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // NORMAL UPDATE LOGIC
    const { data: contrato } = await supabase
      .from('historico_contratos')
      .select('id, data_contratacao')
      .eq('colaborador_id', colaborador_id)
      .eq('status', 'Ativo')
      .order('data_contratacao', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (contrato) {
      await supabase
        .from('historico_contratos')
        .update({ data_desligamento: data_fim || null, status: status || 'Ativo' })
        .eq('id', contrato.id)
    }

    if (novo_setor_id) {
      await supabase
        .from('historico_setores')
        .update({ status: 'Inativo' })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
      await supabase.from('historico_setores').insert({
        colaborador_id,
        setor_id: novo_setor_id,
        data_ingresso: todayStr,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
      })
    } else {
      await supabase
        .from('historico_setores')
        .update({
          necessita_experiencia: necessidade_experiencia || false,
          ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
        })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
    }

    if (novo_cargo_id) {
      await supabase
        .from('historico_cargos')
        .update({ status: 'Inativo' })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
      await supabase.from('historico_cargos').insert({
        colaborador_id,
        descritivo_funcao_id: novo_cargo_id,
        data_ingresso: todayStr,
        status: 'Ativo',
        necessita_experiencia: necessidade_experiencia || false,
        ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
        atualiza_data_ciclo_recorrente: atualizar_data_base_recorrente || false,
      })
    } else {
      await supabase
        .from('historico_cargos')
        .update({
          necessita_experiencia: necessidade_experiencia || false,
          ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
        })
        .eq('colaborador_id', colaborador_id)
        .eq('status', 'Ativo')
    }

    if (atualizar_data_base_recorrente) {
      const { data: ciclosReq } = await supabase
        .from('ciclos_avaliacao')
        .select('nome, dias')
        .eq('tipo', 'Recorrente')
        .eq('status', 'Ativo')
        .limit(1)
      if (ciclosReq && ciclosReq.length > 0) {
        const dataLimite = new Date()
        dataLimite.setUTCDate(dataLimite.getUTCDate() + (ciclosReq[0].dias || 0))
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
      await supabase.functions
        .invoke('create-experience-evaluations', {
          body: {
            record: {
              colaborador_id,
              data_ingresso: todayStr,
              necessita_experiencia: true,
              ciclos_experiencia_ids: ciclos_selecionados,
            },
          },
        })
        .catch(() => {})
    }

    await supabase.functions
      .invoke('create-recurrent-evaluations', { body: { record: { colaborador_id } } })
      .catch(() => {})

    return new Response(JSON.stringify({ data: { success: true } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: 'Erro interno' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
