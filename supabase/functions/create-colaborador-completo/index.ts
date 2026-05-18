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
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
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
      return new Response(JSON.stringify({ error: 'Não autorizado.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const body = await req.json()
    const {
      nome,
      cpf,
      email,
      telefone,
      data_contratacao,
      eh_gestor,
      setor_id,
      cargo_id,
      data_inicio,
      data_fim,
      status,
      necessidade_experiencia,
      ciclos_selecionados,
      avatar_url,
      grupo_id,
    } = body

    const dataIngresso = data_contratacao || data_inicio
    const isGestor = eh_gestor === true || eh_gestor === 'true'

    if (!nome || !cpf || !dataIngresso || !setor_id || !cargo_id) {
      return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const rawCpf = cpf.replace(/\D/g, '')
    const { data: existingCpf } = await supabase
      .from('colaboradores')
      .select('id')
      .eq('cpf', rawCpf)
      .maybeSingle()
    if (existingCpf) {
      return new Response(
        JSON.stringify({ error: 'Já existe um colaborador cadastrado com este CPF.' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (isGestor) {
      const { data: sectorManagers } = await supabase
        .from('historico_setores')
        .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
        .eq('setor_id', setor_id)
        .eq('status', 'Ativo')
        .eq('colaboradores.eh_gestor', true)
        .eq('colaboradores.status', 'Ativo')
        .limit(1)

      if (sectorManagers && sectorManagers.length > 0) {
        return new Response(
          JSON.stringify({ error: 'Este setor já possui um gestor responsável.' }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
      }
    }

    const { data: colab, error: colabError } = await supabase
      .from('colaboradores')
      .insert({
        nome: nome.trim(),
        cpf: rawCpf,
        email: email ? email.trim() : null,
        telefone: telefone ? telefone.replace(/\D/g, '') : null,
        eh_gestor: isGestor,
        status: 'Ativo',
        avatar_url: avatar_url || null,
        grupo_id: grupo_id || null,
      })
      .select('id')
      .single()

    if (colabError || !colab) throw new Error('Falha ao inserir colaborador')

    const colaborador_id = colab.id

    if (grupo_id !== undefined && email) {
      await supabase
        .from('usuarios')
        .update({ grupo_id: grupo_id || null })
        .eq('email', email.trim())
    }

    await supabase.from('historico_contratos').insert({
      colaborador_id,
      data_contratacao: dataIngresso,
      data_desligamento: data_fim || null,
      status: status || 'Ativo',
    })

    const payloadSetor = {
      colaborador_id,
      setor_id,
      data_ingresso: dataIngresso,
      status: 'Ativo',
      necessita_experiencia: necessidade_experiencia || false,
      ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
    }
    const { data: hsData } = await supabase
      .from('historico_setores')
      .insert(payloadSetor)
      .select('*')
      .single()

    const payloadCargo = {
      colaborador_id,
      descritivo_funcao_id: cargo_id,
      data_ingresso: dataIngresso,
      status: 'Ativo',
      necessita_experiencia: necessidade_experiencia || false,
      ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
    }
    const { data: hcData } = await supabase
      .from('historico_cargos')
      .insert(payloadCargo)
      .select('*')
      .single()

    if (isGestor) {
      try {
        await fetch(`${supabaseUrl}/functions/v1/update-gestor-id-setor`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${supabaseServiceKey}`,
          },
          body: JSON.stringify({
            type: 'INSERT',
            table: 'colaboradores',
            record: { id: colaborador_id, eh_gestor: true, status: 'Ativo' },
          }),
        })
      } catch (fetchErr) {}
    }

    if (necessidade_experiencia) {
      await supabase.functions
        .invoke('create-experience-evaluations', {
          body: { record: { ...hsData, ciclos_experiencia_ids: ciclos_selecionados } },
        })
        .catch(() => {})
      await supabase.functions
        .invoke('create-experience-evaluations', {
          body: { record: { ...hcData, ciclos_experiencia_ids: ciclos_selecionados } },
        })
        .catch(() => {})
    }

    await supabase.functions
      .invoke('create-recurrent-evaluations', { body: { record: { colaborador_id } } })
      .catch(() => {})

    return new Response(JSON.stringify({ data: { colaborador_id } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || 'Erro interno ao criar colaborador.' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }
})
