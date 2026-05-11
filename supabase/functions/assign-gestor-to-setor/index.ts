import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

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

    // Suporta chamada via webhook (payload.record) ou chamada direta (payload)
    const record = payload.record || payload
    const colaborador_id = record.colaborador_id
    const setor_id = record.setor_id

    if (!colaborador_id || !setor_id) {
      return new Response(
        JSON.stringify({ error: 'Campos obrigatórios ausentes: colaborador_id e setor_id.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { data: colaborador, error: fetchError } = await supabase
      .from('colaboradores')
      .select('id, eh_gestor')
      .eq('id', colaborador_id)
      .single()

    if (fetchError || !colaborador) {
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (colaborador.eh_gestor === true) {
      const { error: updateError } = await supabase
        .from('setores')
        .update({ gestor_id: colaborador_id })
        .eq('id', setor_id)

      if (updateError) {
        console.error('Erro ao atualizar gestor_id no setor:', updateError)
        throw new Error('Falha ao atualizar o setor com o novo gestor.')
      }

      return new Response(
        JSON.stringify({ data: { message: 'Gestor atribuído ao setor com sucesso.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    } else {
      return new Response(
        JSON.stringify({ data: { message: 'Operação ignorada: O colaborador não é um gestor.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }
  } catch (err: any) {
    console.error('Erro na função assign-gestor-to-setor:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
