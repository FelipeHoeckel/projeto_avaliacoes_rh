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

    if (table !== 'historico_setores') {
      return new Response(JSON.stringify({ message: 'Ignored: not targeting historico_setores' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    if (record.status_ciclo !== 'Ativo' || !record.regra_ciclo_id) {
      return new Response(
        JSON.stringify({ message: 'Ignored: status is not active or no rule assigned' }),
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
      .eq('id', record.regra_ciclo_id)
      .single()

    if (ruleError || !rule) {
      throw new Error(`Rule not found: ${ruleError?.message}`)
    }

    // 2. Extract Data Ingresso
    const dataIngresso = new Date(record.data_ingresso)
    if (isNaN(dataIngresso.getTime())) {
      throw new Error('Invalid data_ingresso date format')
    }

    // 3. Process Calculation Logic based on Rule Structure
    let daysToAdd = rule.dias || 30

    const tipoEstrutura = rule.tipo_estrutura || rule.tipo_execucao || 'Sequencial'
    const ordemExecucao = rule.ordem_execucao || rule.ciclos_selecionados || []

    if (Array.isArray(ordemExecucao) && ordemExecucao.length > 0) {
      // Find intervals defined in the execution order cycles
      const daysArray = ordemExecucao
        .map((c: any) => Number(c.dias || c.intervalo || 0))
        .filter((d) => d > 0)

      if (daysArray.length > 0) {
        if (tipoEstrutura === 'Sequencial' || tipoEstrutura === 'Híbrido') {
          // Sequential/Hybrid: Start with the first cycle duration
          daysToAdd = daysArray[0]
        } else if (tipoEstrutura === 'Paralelo') {
          // Parallel: Target the closest/earliest deadline among all cycles
          daysToAdd = Math.min(...daysArray)
        }
      }
    }

    dataIngresso.setUTCDate(dataIngresso.getUTCDate() + daysToAdd)
    const nextEvalDateStr = dataIngresso.toISOString().split('T')[0]

    // 4. Store the result in proximas_avaliacoes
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

    return new Response(
      JSON.stringify({
        success: true,
        nextEvalDateStr,
        daysAdded: daysToAdd,
        metadata: {
          // Requested brand palette for process logs and potential frontend badge syncing
          theme_colors: ['#ea5543', '#ee725f', '#f9c3ad'],
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
