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
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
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
      nome,
      cpf,
      email,
      telefone,
      eh_gestor,
      data_fim,
      status,
      novo_setor_id,
      novo_cargo_id,
      necessidade_experiencia,
      ciclos_selecionados,
      atualizar_data_base_recorrente,
    } = body

    // 1. Validar que colaborador_id existe.
    if (!colaborador_id) {
      return new Response(JSON.stringify({ error: 'O ID do colaborador é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: colab, error: errColab } = await supabase
      .from('colaboradores')
      .select('id')
      .eq('id', colaborador_id)
      .single()

    if (errColab || !colab) {
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 2. Validar campos obrigatórios (nome, email, telefone).
    if (!nome || !nome.trim()) {
      return new Response(JSON.stringify({ error: 'O nome é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!email || !email.trim()) {
      return new Response(JSON.stringify({ error: 'O e-mail é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!telefone || !telefone.trim()) {
      return new Response(JSON.stringify({ error: 'O telefone é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 3. Validar formato e-mail.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return new Response(JSON.stringify({ error: 'Formato de e-mail inválido.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 5. Se necessidade_experiencia = true: validar que ciclos_selecionados tem ao menos 1 ciclo.
    if (
      necessidade_experiencia &&
      (!ciclos_selecionados ||
        !Array.isArray(ciclos_selecionados) ||
        ciclos_selecionados.length === 0)
    ) {
      return new Response(
        JSON.stringify({ error: 'Selecione pelo menos um ciclo de experiência.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    // Obter contrato ativo
    const { data: contrato } = await supabase
      .from('historico_contratos')
      .select('id, data_contratacao')
      .eq('colaborador_id', colaborador_id)
      .eq('status', 'Ativo')
      .order('data_contratacao', { ascending: false })
      .limit(1)
      .single()

    // 4. Validar que data_fim >= data_inicio (se preenchida).
    if (data_fim && contrato && contrato.data_contratacao) {
      if (new Date(data_fim) < new Date(contrato.data_contratacao)) {
        return new Response(
          JSON.stringify({
            error: 'A data de fim não pode ser anterior à data de início do contrato.',
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
      }
    }

    // 6. Se novo_setor_id: validar que setor_id existe em setores e status = Ativo.
    if (novo_setor_id) {
      const { data: setor } = await supabase
        .from('setores')
        .select('id, ativo')
        .eq('id', novo_setor_id)
        .single()
      if (!setor) {
        return new Response(JSON.stringify({ error: 'O novo setor informado não existe.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      if (!setor.ativo) {
        return new Response(JSON.stringify({ error: 'O novo setor informado está inativo.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    // 7. Se novo_cargo_id: validar que cargo_id existe em cargos e eh_gestor corresponde.
    if (novo_cargo_id) {
      const { data: cargo } = await supabase
        .from('descritivos_funcao')
        .select('id, ativo, eh_cargo_gestao')
        .eq('id', novo_cargo_id)
        .single()
      if (!cargo) {
        return new Response(JSON.stringify({ error: 'O novo cargo informado não existe.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      if (!cargo.ativo) {
        return new Response(JSON.stringify({ error: 'O novo cargo informado está inativo.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      if (cargo.eh_cargo_gestao !== eh_gestor) {
        return new Response(
          JSON.stringify({
            error: 'A configuração de gestão do novo cargo não corresponde à opção "É Gestor".',
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
      }
    }

    // LÓGICA:
    // 1. Atualizar em colaboradores: nome, email, telefone, eh_gestor, status.
    const { error: errUpdateColab } = await supabase
      .from('colaboradores')
      .update({
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.replace(/\D/g, ''),
        eh_gestor,
        status: status || 'Ativo',
      })
      .eq('id', colaborador_id)

    if (errUpdateColab) throw errUpdateColab

    // 2. Se data_fim preenchida: atualizar em historico_contratos com data_fim.
    if (contrato) {
      await supabase
        .from('historico_contratos')
        .update({
          data_desligamento: data_fim || null,
          status: status || 'Ativo',
        })
        .eq('id', contrato.id)
    }

    const todayStr = new Date().toISOString().split('T')[0]

    // 3. Se novo_setor_id: inserir em historico_setores com status=Ativo (desativa anterior).
    // 5. Se necessidade_experiencia = true: inserir em historico_ciclos para cada ciclo_id.
    // 6. Se atualizar_data_base_recorrente = true: recalcular próxima avaliação baseado em data_mudanca.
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

    // 4. Se novo_cargo_id: inserir em historico_cargos com status=Ativo (desativa anterior).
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

    // 8. Chamar Edge Function "update-proxima-avaliacao" para atualizar próxima avaliação.
    await supabase.functions
      .invoke('update-proxima-avaliacao', {
        body: { record: { colaborador_id } },
      })
      .catch((e) => console.error('Error invoking update-proxima-avaliacao:', e))

    // 9. Chamar Edge Function "create-experience-evaluations" se necessidade_experiencia = true.
    if (necessidade_experiencia) {
      await supabase.functions
        .invoke('create-experience-evaluations', {
          body: { record: { colaborador_id } },
        })
        .catch((e) => console.error('Error invoking create-experience-evaluations:', e))
    }

    return new Response(JSON.stringify({ data: { success: true } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error: any) {
    console.error('Erro na função update-colaborador-completo:', error)
    return new Response(
      JSON.stringify({ error: 'Ocorreu um erro interno ao atualizar o colaborador.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
