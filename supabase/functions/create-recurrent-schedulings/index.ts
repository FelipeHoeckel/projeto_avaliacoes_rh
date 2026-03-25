import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const payload = await req.json()
    const { type, table, record } = payload

    // Only process INSERTs on proximas_avaliacoes
    if (table !== 'proximas_avaliacoes' || type !== 'INSERT') {
      return new Response(JSON.stringify({ message: 'Ignored: Event type or table mismatch' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    if (!record.regra_id || !record.colaborador_id) {
      return new Response(
        JSON.stringify({ message: 'Ignored: Missing regra_id or colaborador_id' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        },
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase environment variables')
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // 1. Fetch the assigned cycle rule
    const { data: rule, error: ruleError } = await supabase
      .from('regras_ciclos')
      .select('*')
      .eq('id', record.regra_id)
      .single()

    if (ruleError || !rule) {
      throw new Error(`Rule not found: ${ruleError?.message}`)
    }

    // 2. Determine base date (prefer data_ingresso from active historico_setores, fallback to record's proxima_data)
    const { data: hist } = await supabase
      .from('historico_setores')
      .select('data_ingresso')
      .eq('colaborador_id', record.colaborador_id)
      .eq('regra_ciclo_id', record.regra_id)
      .eq('status_ciclo', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    const baseDateStr = hist?.data_ingresso || record.proxima_data_avaliacao
    const baseDate = new Date(baseDateStr)

    // 3. Extract execution structure
    const tipoEstrutura = rule.tipo_estrutura || rule.tipo_execucao || 'Sequencial'
    const ordemExecucao = rule.ordem_execucao || rule.ciclos_selecionados || []

    if (!Array.isArray(ordemExecucao) || ordemExecucao.length === 0) {
      return new Response(JSON.stringify({ message: 'Rule has no execution order defined' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    // 4. Delete existing active recurrent schedulings for this specific user and rule
    // This ensures we start fresh and avoid duplicate schedulings if rules change
    await supabase
      .from('agendamentos_recorrentes')
      .delete()
      .eq('colaborador_id', record.colaborador_id)
      .eq('regra_ciclo_id', record.regra_id)
      .eq('status', 'Ativo')

    // 5. Calculate and prepare new schedulings based on the structure type
    const agendamentos = []
    let acumulado = 0

    for (let i = 0; i < ordemExecucao.length; i++) {
      const item = ordemExecucao[i]
      const dias = Number(item.dias || item.intervalo || 30)

      if (dias <= 0) continue

      let proximaData = new Date(baseDate)
      let frequenciaDias = dias

      if (tipoEstrutura === 'Sequencial') {
        // Sequential: Add accumulated days for each cycle
        acumulado += dias
        proximaData.setUTCDate(proximaData.getUTCDate() + acumulado)
        frequenciaDias = dias // Keep standard frequency
      } else if (tipoEstrutura === 'Paralelo') {
        // Parallel: Each cycle is independent, calculated from base date
        proximaData.setUTCDate(proximaData.getUTCDate() + dias)
        frequenciaDias = dias
      } else if (tipoEstrutura === 'Híbrido') {
        // Hybrid: Accumulate days. Sequential cycles run once (freq=0), last repeats (freq=dias)
        acumulado += dias
        proximaData.setUTCDate(proximaData.getUTCDate() + acumulado)

        if (i === ordemExecucao.length - 1) {
          frequenciaDias = dias // Last cycle repeats
        } else {
          frequenciaDias = 0 // Represents a one-time execution
        }
      }

      agendamentos.push({
        colaborador_id: record.colaborador_id,
        regra_ciclo_id: record.regra_id,
        proxima_data_avaliacao: proximaData.toISOString().split('T')[0],
        frequencia_dias: frequenciaDias,
        status: 'Ativo',
      })
    }

    // 6. Insert new recurrent schedulings
    if (agendamentos.length > 0) {
      const { error: insertError } = await supabase
        .from('agendamentos_recorrentes')
        .insert(agendamentos)

      if (insertError) throw new Error(`Failed to insert schedulings: ${insertError.message}`)
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Agendamentos recorrentes criados com sucesso.',
        tipoEstrutura,
        agendamentos_criados: agendamentos.length,
        metadata: {
          // Applying the requested visual palette for processing logs integration
          theme_colors: ['#ea5543', '#ee725f', '#f9c3ad'],
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (err: any) {
    console.error('Edge Function Error:', err)
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
