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
    console.log('Iniciando busca de colaboradores')

    const authHeader = req.headers.get('Authorization')

    if (!authHeader || authHeader.trim() === '') {
      console.log('Authorization header ausente ou vazio')
      return new Response(JSON.stringify({ error: 'Token de autenticacao ausente' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const token = authHeader.replace(/^Bearer\s+/i, '').trim()
    console.log('Token extraido com sucesso')

    if (token.split('.').length !== 3) {
      console.log('Token invalido: nao tem 3 partes')
      return new Response(JSON.stringify({ error: 'Token invalido' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    console.log('Token valido, buscando colaboradores')

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const { data: colaboradores, error } = await supabase
      .from('colaboradores')
      .select('*')
      .eq('status', 'Ativo')

    if (error) {
      throw error
    }

    const result = []

    for (const colab of colaboradores || []) {
      const { data: cargos, error: errCargos } = await supabase
        .from('historico_cargos')
        .select('*')
        .eq('colaborador_id', colab.id)
        .eq('status', 'Ativo')

      const { data: setores, error: errSetores } = await supabase
        .from('historico_setores')
        .select('*')
        .eq('colaborador_id', colab.id)
        .eq('status', 'Ativo')

      if (errCargos) throw errCargos
      if (errSetores) throw errSetores

      result.push({
        ...colab,
        cargo_atual: cargos && cargos.length > 0 ? cargos[0] : null,
        setor_atual: setores && setores.length > 0 ? setores[0] : null,
      })
    }

    console.log('Colaboradores encontrados: ' + result.length)

    return new Response(JSON.stringify({ data: result }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error: any) {
    console.error('Erro ao buscar colaboradores:', error)
    return new Response(
      JSON.stringify({ error: 'Ocorreu um erro interno ao buscar colaboradores.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
