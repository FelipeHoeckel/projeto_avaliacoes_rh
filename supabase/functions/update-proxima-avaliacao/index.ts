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
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const payload = await req.json()

    // Fallback support for requests coming from trigger webhooks or other edge functions
    const colaborador_id =
      payload.colaborador_id || payload.record?.colaborador_id || payload.record?.id

    if (!colaborador_id) {
      return new Response(JSON.stringify({ error: 'O campo colaborador_id é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    console.log(`Iniciando update-proxima-avaliacao com colaborador_id=${colaborador_id}`)
    console.log(`Buscando menor data_vencimento para colaborador_id=${colaborador_id}`)

    const { data: avaliacao, error: avalError } = await supabase
      .from('avaliacoes')
      .select('data_vencimento')
      .eq('colaborador_id', colaborador_id)
      .neq('status', 'Finalizado')
      .not('data_vencimento', 'is', null)
      .order('data_vencimento', { ascending: true })
      .limit(1)
      .maybeSingle()

    if (avalError) {
      console.error('Erro ao buscar avaliações:', avalError)
      throw avalError
    }

    if (avaliacao && avaliacao.data_vencimento) {
      const data_vencimento = avaliacao.data_vencimento
      console.log(`Menor data_vencimento encontrada: ${data_vencimento}`)

      const { error: updateError } = await supabase
        .from('colaboradores')
        .update({ proxima_avaliacao: data_vencimento })
        .eq('id', colaborador_id)

      if (updateError) throw updateError

      console.log(`proxima_avaliacao atualizada com sucesso: ${data_vencimento}`)

      return new Response(
        JSON.stringify({
          data: {
            message: 'proxima_avaliacao atualizada com sucesso',
            proxima_avaliacao: data_vencimento,
          },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    } else {
      console.log('Nenhuma avaliação pendente encontrada')

      const { error: updateError } = await supabase
        .from('colaboradores')
        .update({ proxima_avaliacao: null })
        .eq('id', colaborador_id)

      if (updateError) throw updateError

      console.log('proxima_avaliacao atualizada para NULL')

      return new Response(
        JSON.stringify({
          data: { message: 'proxima_avaliacao atualizada para NULL', proxima_avaliacao: null },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }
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
