import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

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
      nome,
      cpf,
      email,
      telefone,
      data_contratacao,
      eh_gestor,
      setor_id,
      cargo_id,

      // Fallbacks para manter compatibilidade com front-end (criação completa com etapas de ciclo)
      data_inicio,
      data_fim,
      status,
      necessidade_experiencia,
      ciclos_selecionados,
    } = body

    const dataIngresso = data_contratacao || data_inicio
    const isGestor = eh_gestor === true || eh_gestor === 'true'

    console.log(`Iniciando create-colaborador-completo com nome=${nome} eh_gestor=${isGestor}`)

    // 2. Validar campos obrigatorios. Se invalido: Log "Validacao falhou: [campo]" e retornar erro 400.
    if (!nome) {
      console.log('Validacao falhou: nome')
      return new Response(JSON.stringify({ error: 'O campo nome é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!cpf) {
      console.log('Validacao falhou: cpf')
      return new Response(JSON.stringify({ error: 'O campo cpf é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!email) {
      console.log('Validacao falhou: email')
      return new Response(JSON.stringify({ error: 'O campo email é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!telefone) {
      console.log('Validacao falhou: telefone')
      return new Response(JSON.stringify({ error: 'O campo telefone é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!dataIngresso) {
      console.log('Validacao falhou: data_contratacao')
      return new Response(JSON.stringify({ error: 'O campo data_contratacao é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!setor_id) {
      console.log('Validacao falhou: setor_id')
      return new Response(JSON.stringify({ error: 'O campo setor_id é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!cargo_id) {
      console.log('Validacao falhou: cargo_id')
      return new Response(JSON.stringify({ error: 'O campo cargo_id é obrigatório.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const rawCpf = cpf.replace(/\D/g, '')
    if (!isValidCPF(rawCpf)) {
      console.log('Validacao falhou: cpf invalido')
      return new Response(JSON.stringify({ error: 'CPF inválido.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!isValidEmail(email)) {
      console.log('Validacao falhou: email invalido')
      return new Response(JSON.stringify({ error: 'E-mail com formato inválido.' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: existingCpf } = await supabase
      .from('colaboradores')
      .select('id')
      .eq('cpf', rawCpf)
      .maybeSingle()
    if (existingCpf) {
      console.log('Validacao falhou: cpf duplicado')
      return new Response(
        JSON.stringify({ error: 'Já existe um colaborador cadastrado com este CPF.' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    console.log('Campos validados com sucesso')

    // 4. Criar colaborador em "colaboradores"
    const { data: colab, error: colabError } = await supabase
      .from('colaboradores')
      .insert({
        nome: nome.trim(),
        cpf: rawCpf,
        email: email.trim(),
        telefone: telefone.replace(/\D/g, ''),
        eh_gestor: isGestor,
        status: 'Ativo',
      })
      .select('id')
      .single()

    if (colabError || !colab) {
      throw new Error('Falha ao inserir colaborador: ' + (colabError?.message || ''))
    }

    const colaborador_id = colab.id

    console.log(`Colaborador criado com sucesso: colaborador_id=${colaborador_id}`)

    // Tabela dependente: histórico de contratos
    const { error: contratoErr } = await supabase.from('historico_contratos').insert({
      colaborador_id,
      data_contratacao: dataIngresso,
      data_desligamento: data_fim || null,
      status: status || 'Ativo',
    })
    if (contratoErr) throw new Error('Falha ao inserir contrato: ' + contratoErr.message)

    console.log(`Inserindo em historico_setores com setor_id=${setor_id}`)

    // 7. Inserir em historico_setores
    const payloadSetor = {
      colaborador_id,
      setor_id,
      data_ingresso: dataIngresso,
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

    console.log('Registro em historico_setores criado com sucesso')

    console.log(`Inserindo em historico_cargos com cargo_id=${cargo_id}`)

    // 10. Inserir em historico_cargos
    const payloadCargo = {
      colaborador_id,
      descritivo_funcao_id: cargo_id,
      data_ingresso: dataIngresso,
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

    console.log('Registro em historico_cargos criado com sucesso')

    // 12. Se eh_gestor = true, chamar update-gestor-id-setor
    if (isGestor) {
      console.log('Colaborador é gestor, chamando update-gestor-id-setor')

      const payloadGestor = {
        type: 'INSERT',
        table: 'colaboradores',
        record: {
          id: colaborador_id,
          eh_gestor: true,
          status: 'Ativo',
        },
      }

      try {
        const responseGestor = await fetch(`${supabaseUrl}/functions/v1/update-gestor-id-setor`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${supabaseServiceKey}`,
          },
          body: JSON.stringify(payloadGestor),
        })

        if (!responseGestor.ok) {
          console.error('Erro na resposta de update-gestor-id-setor: ', await responseGestor.text())
        } else {
          console.log('update-gestor-id-setor retornou com sucesso')
        }
      } catch (fetchErr) {
        console.error('Falha ao invocar update-gestor-id-setor via fetch:', fetchErr)
      }
    }

    console.log(`Colaborador criado com sucesso: colaborador_id=${colaborador_id}`)

    // Integrações complementares
    if (necessidade_experiencia) {
      await supabase.functions
        .invoke('create-experience-evaluations', {
          body: { table: 'historico_setores', record: hsData },
        })
        .catch((e) => console.error(e))
      await supabase.functions
        .invoke('create-experience-evaluations', {
          body: { table: 'historico_cargos', record: hcData },
        })
        .catch((e) => console.error(e))
    }

    await supabase.functions
      .invoke('create-recurrent-evaluations', {
        body: { table: 'historico_setores', record: hsData },
      })
      .catch((e) => console.error(e))
    await supabase.functions
      .invoke('create-recurrent-evaluations', {
        body: { table: 'historico_cargos', record: hcData },
      })
      .catch((e) => console.error(e))

    await supabase.functions
      .invoke('update-proxima-avaliacao', {
        body: { record: { id: colaborador_id } },
      })
      .catch((e) => console.error(e))

    return new Response(JSON.stringify({ data: { colaborador_id } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('Erro COMPLETO:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno ao criar colaborador.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
