import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2.45.4'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const payload = await req.json()
    const { type, table, record } = payload

    if (table !== 'historico_setores') {
      return new Response(JSON.stringify({ message: 'Ignored: not targeting historico_setores' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    if (record.status_ciclo !== 'Ativo') {
      return new Response(JSON.stringify({ message: 'Ignored: status is not active' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    if (!record.regra_ciclo_id) {
      return new Response(JSON.stringify({ message: 'Ignored: no rule assigned' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase environment variables')
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // Fetch the assigned cycle rule
    const { data: rule, error: ruleError } = await supabase
      .from('regras_ciclos')
      .select('*')
      .eq('id', record.regra_ciclo_id)
      .single()

    if (ruleError || !rule) {
      throw new Error(`Rule not found: ${ruleError?.message}`)
    }

    let daysToAdd = rule.dias || 30
    let daysArray: number[] = []

    if (
      rule.ordem_execucao &&
      Array.isArray(rule.ordem_execucao) &&
      rule.ordem_execucao.length > 0
    ) {
      daysArray = rule.ordem_execucao.map((c: any) => Number(c.dias) || 0)
    }

    // Calculation logic based on rule structure
    if (daysArray.length > 0) {
      if (rule.tipo_estrutura === 'Sequencial') {
        daysToAdd = daysArray.reduce((acc: number, curr: number) => acc + curr, 0)
      } else if (rule.tipo_estrutura === 'Paralelo') {
        daysToAdd = Math.min(...daysArray)
      } else if (rule.tipo_estrutura === 'Híbrido') {
        // Sequential up to the last cycle, then recurring. For the first calculation, it's the sum.
        daysToAdd = daysArray.reduce((acc: number, curr: number) => acc + curr, 0)
      }
    }

    const dataIngresso = new Date(record.data_ingresso)
    if (isNaN(dataIngresso.getTime())) {
      throw new Error('Invalid data_ingresso date format')
    }

    dataIngresso.setUTCDate(dataIngresso.getUTCDate() + daysToAdd)
    const nextEvalDateStr = dataIngresso.toISOString().split('T')[0]

    // Check if the user already has a pending next evaluation
    const { data: existing } = await supabase
      .from('proximas_avaliacoes')
      .select('id')
      .eq('colaborador_id', record.colaborador_id)
      .maybeSingle()

    if (existing) {
      const { error: updateError } = await supabase
        .from('proximas_avaliacoes')
        .update({
          proxima_data_avaliacao: nextEvalDateStr,
          regra_id: record.regra_ciclo_id,
          status: 'Pendente',
          data_atualizacao: new Date().toISOString(),
        })
        .eq('id', existing.id)

      if (updateError) throw new Error(`Failed to update: ${updateError.message}`)
    } else {
      const { error: insertError } = await supabase.from('proximas_avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        proxima_data_avaliacao: nextEvalDateStr,
        regra_id: record.regra_ciclo_id,
        status: 'Pendente',
      })

      if (insertError) throw new Error(`Failed to insert: ${insertError.message}`)
    }

    return new Response(JSON.stringify({ success: true, nextEvalDateStr, daysAdded: daysToAdd }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
