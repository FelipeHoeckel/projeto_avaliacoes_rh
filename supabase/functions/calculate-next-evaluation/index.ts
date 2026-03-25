import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    const supabase = createClient(supabaseUrl, supabaseKey)

    const payload = await req.json()
    const record = payload.record

    if (!record || payload.table !== 'historico_setores') {
      return new Response(JSON.stringify({ error: 'Invalid payload or table' }), {
        status: 400,
        headers: corsHeaders,
      })
    }

    const { colaborador_id, ciclo_avaliacao_id, data_ingresso, status_ciclo } = record

    if (status_ciclo !== 'Ativo' || !ciclo_avaliacao_id || !data_ingresso) {
      return new Response(
        JSON.stringify({
          message: 'Ignorado: Status inativo ou dados incompletos',
          color: '#f9c3ad',
        }),
        { headers: corsHeaders },
      )
    }

    const { data: ciclo, error: cicloError } = await supabase
      .from('ciclos_avaliacao')
      .select('dias')
      .eq('id', ciclo_avaliacao_id)
      .single()

    if (cicloError || !ciclo) {
      throw new Error('Ciclo de avaliação não encontrado')
    }

    const baseDate = new Date(data_ingresso)
    baseDate.setDate(baseDate.getDate() + ciclo.dias)
    const proximaData = baseDate.toISOString().split('T')[0]

    // Cancela as pendentes anteriores
    await supabase
      .from('proximas_avaliacoes')
      .update({ status: 'Cancelado' })
      .eq('colaborador_id', colaborador_id)
      .eq('status', 'Pendente')

    // Insere a nova avaliação usando os nomes atualizados do schema
    const { data: newEval, error: insertError } = await supabase
      .from('proximas_avaliacoes')
      .insert({
        colaborador_id,
        proxima_data_avaliacao: proximaData,
        ciclo_avaliacao_id: ciclo_avaliacao_id,
        status: 'Pendente',
      })
      .select()
      .single()

    if (insertError) throw insertError

    return new Response(
      JSON.stringify({
        success: true,
        data: newEval,
        message: 'Próxima avaliação calculada com sucesso',
        color: '#ea5543',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message, color: '#ee725f' }), {
      status: 500,
      headers: corsHeaders,
    })
  }
})
