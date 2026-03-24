import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from '@supabase/supabase-js'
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

    if (!record || !record.id) {
      return new Response(JSON.stringify({ error: 'No record provided' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    const colabId = record.id

    // Fetch latest history to determine data_ingresso
    const { data: historico } = await supabase
      .from('historico_setores')
      .select('data_ingresso')
      .eq('colaborador_id', colabId)
      .order('data_ingresso', { ascending: false })
      .limit(1)
      .single()

    let baseDate = new Date(record.created_at)
    if (historico && historico.data_ingresso) {
      baseDate = new Date(historico.data_ingresso)
    }

    const now = new Date()
    const diffTime = Math.abs(now.getTime() - baseDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    let ciclo = '365 dias'
    if (diffDays < 30) ciclo = '30 dias'
    else if (diffDays <= 90) ciclo = '90 dias'

    // Check duplicates for 365 days
    if (ciclo === '365 dias') {
      const oneYearAgo = new Date()
      oneYearAgo.setFullYear(now.getFullYear() - 1)

      const { data: concluidas } = await supabase
        .from('avaliacoes')
        .select('id')
        .eq('colaborador_id', colabId)
        .eq('status', 'Concluído')
        .gte('data_limite', oneYearAgo.toISOString().split('T')[0])
        .limit(1)

      if (concluidas && concluidas.length > 0) {
        return new Response(
          JSON.stringify({ message: 'Evaluation already exists for the last 365 days.' }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }
    }

    // Check if there is already a pending evaluation for this exact cycle
    const { data: pendentes } = await supabase
      .from('avaliacoes')
      .select('id')
      .eq('colaborador_id', colabId)
      .eq('ciclo', ciclo)
      .neq('status', 'Concluído')
      .limit(1)

    if (pendentes && pendentes.length > 0) {
      return new Response(
        JSON.stringify({ message: 'Pending evaluation already exists for this cycle.' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // Get Gestor from Setor
    let gestorId = null
    if (record.setor_id) {
      const { data: setor } = await supabase
        .from('setores')
        .select('gestor_id')
        .eq('id', record.setor_id)
        .single()
      gestorId = setor?.gestor_id || null
    }

    const dataLimite = new Date()
    dataLimite.setDate(now.getDate() + 15) // Give 15 days to complete

    const { data: novaAvaliacao, error: insertError } = await supabase
      .from('avaliacoes')
      .insert({
        colaborador_id: colabId,
        gestor_id: gestorId,
        ciclo: ciclo,
        data_limite: dataLimite.toISOString().split('T')[0],
        status: 'Pendente',
      })
      .select()
      .single()

    if (insertError) throw insertError

    // Update last_evaluation_date
    await supabase
      .from('colaboradores')
      .update({ last_evaluation_date: now.toISOString().split('T')[0] })
      .eq('id', colabId)

    return new Response(JSON.stringify({ success: true, data: novaAvaliacao }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
