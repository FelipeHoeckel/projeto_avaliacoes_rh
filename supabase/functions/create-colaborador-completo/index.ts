import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { corsHeaders } from '../_shared/cors.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

function isValidCPF(cpf: string) {
  cpf = cpf.replace(/[^\d]+/g, '')
  if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return false
  let sum = 0,
    rest
  for (let i = 1; i <= 9; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (11 - i)
  rest = (sum * 10) % 11
  if (rest === 10 || rest === 11) rest = 0
  if (rest !== parseInt(cpf.substring(9, 10))) return false
  sum = 0
  for (let i = 1; i <= 10; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (12 - i)
  rest = (sum * 10) % 11
  if (rest === 10 || rest === 11) rest = 0
  if (rest !== parseInt(cpf.substring(10, 11))) return false
  return true
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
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

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const body = await req.json()
    const {
      nome,
      cpf,
      email,
      telefone,
      eh_gestor,
      data_inicio,
      data_fim,
      status,
      setor_id,
      cargo_id,
      necessidade_experiencia,
      ciclos_selecionados,
    } = body

    // 1. Validar campos obrigatórios
    if (!nome || !cpf || !email || !telefone || !data_inicio || !setor_id || !cargo_id) {
      return new Response(
        JSON.stringify({ error: 'Todos os campos obrigatórios devem ser preenchidos.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const rawCpf = cpf.replace(/\D/g, '')

    // 2. Validar formato CPF
    if (!isValidCPF(rawCpf)) {
      return new Response(JSON.stringify({ error: 'CPF inválido.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 3. Validar formato e-mail
    if (!isValidEmail(email)) {
      return new Response(JSON.stringify({ error: 'E-mail com formato inválido.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 4. Validar que data_fim >= data_inicio
    if (data_fim && new Date(data_fim) < new Date(data_inicio)) {
      return new Response(
        JSON.stringify({ error: 'A data de fim não pode ser anterior à data de início.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 5. Validar necessidade de experiência
    if (necessidade_experiencia && (!ciclos_selecionados || ciclos_selecionados.length === 0)) {
      return new Response(
        JSON.stringify({ error: 'Selecione pelo menos um ciclo de experiência.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 6. Validar Setor
    const { data: setor, error: setorErr } = await supabase
      .from('setores')
      .select('id, ativo')
      .eq('id', setor_id)
      .single()
    if (setorErr || !setor || !setor.ativo) {
      return new Response(JSON.stringify({ error: 'Setor inválido ou inativo.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 7. Validar Cargo
    const { data: cargo, error: cargoErr } = await supabase
      .from('descritivos_funcao')
      .select('id, ativo, eh_cargo_gestao')
      .eq('id', cargo_id)
      .single()
    if (cargoErr || !cargo || !cargo.ativo) {
      return new Response(JSON.stringify({ error: 'Cargo inválido ou inativo.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (cargo.eh_cargo_gestao !== eh_gestor) {
      return new Response(
        JSON.stringify({
          error: 'Incompatibilidade: a opção "É Gestor" não corresponde ao cargo selecionado.',
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // Verificar se CPF já existe
    const { data: existingCpf } = await supabase
      .from('colaboradores')
      .select('id')
      .eq('cpf', rawCpf)
      .maybeSingle()
    if (existingCpf) {
      return new Response(
        JSON.stringify({ error: 'Já existe um colaborador cadastrado com este CPF.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 1. Inserir em colaboradores
    const { data: colab, error: colabError } = await supabase
      .from('colaboradores')
      .insert({
        nome: nome.trim(),
        cpf: rawCpf,
        email: email.trim(),
        telefone: telefone.replace(/\D/g, ''),
        eh_gestor,
        status: 'Ativo',
      })
      .select('id')
      .single()

    if (colabError || !colab) {
      throw new Error('Falha ao inserir colaborador: ' + (colabError?.message || ''))
    }

    const colabId = colab.id

    // 2. Inserir em historico_contratos
    const { error: contratoErr } = await supabase.from('historico_contratos').insert({
      colaborador_id: colabId,
      data_contratacao: data_inicio,
      data_desligamento: data_fim || null,
      status: status || 'Ativo',
    })
    if (contratoErr) throw new Error('Falha ao inserir contrato: ' + contratoErr.message)

    // 3. Inserir em historico_setores
    const payloadSetor = {
      colaborador_id: colabId,
      setor_id,
      data_ingresso: data_inicio,
      status: 'Ativo',
      necessita_experiencia: necessidade_experiencia || false,
      ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
    }
    const { data: hsData, error: hsErr } = await supabase
      .from('historico_setores')
      .insert(payloadSetor)
      .select('*')
      .single()
    if (hsErr) throw new Error('Falha ao vincular setor: ' + hsErr.message)

    // 4. Inserir em historico_cargos
    const payloadCargo = {
      colaborador_id: colabId,
      descritivo_funcao_id: cargo_id,
      data_ingresso: data_inicio,
      status: 'Ativo',
      necessita_experiencia: necessidade_experiencia || false,
      ciclos_experiencia_ids: necessidade_experiencia ? ciclos_selecionados : [],
    }
    const { data: hcData, error: hcErr } = await supabase
      .from('historico_cargos')
      .insert(payloadCargo)
      .select('*')
      .single()
    if (hcErr) throw new Error('Falha ao vincular cargo: ' + hcErr.message)

    // 7. Chamar Edge Functions complementares
    if (necessidade_experiencia) {
      await supabase.functions.invoke('create-experience-evaluations', {
        body: { table: 'historico_setores', record: hsData },
      })
      await supabase.functions.invoke('create-experience-evaluations', {
        body: { table: 'historico_cargos', record: hcData },
      })
    }

    await supabase.functions.invoke('create-recurrent-evaluations', {
      body: { table: 'historico_setores', record: hsData },
    })
    await supabase.functions.invoke('create-recurrent-evaluations', {
      body: { table: 'historico_cargos', record: hcData },
    })

    // 6. Chamar update-proxima-avaliacao
    await supabase.functions.invoke('update-proxima-avaliacao', {
      body: { record: colab },
    })

    return new Response(JSON.stringify({ data: { colaborador_id: colabId } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('Erro na criação do colaborador completo:', err)
    return new Response(JSON.stringify({ error: err.message || 'Ocorreu um erro interno.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
