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
    const dataIngresso = new Date(record.data_ingresso + 'T00:00:00Z') // Ensure UTC parsing for date-only strings
    if (isNaN(dataIngresso.getTime())) {
      throw new Error('Invalid data_ingresso date format')
    }

    // 3. Extract execution structure
    const tipoEstrutura = rule.tipo_estrutura || 'Sequencial'
    const ordemExecucao = rule.ordem_execucao || []

    let diasPrimeiroCiclo = rule.dias || 30
    if (ordemExecucao.length > 0) {
      diasPrimeiroCiclo = Number(ordemExecucao[0].dias || 30)
    }

    const nextEvalDate = new Date(dataIngresso)
    nextEvalDate.setUTCDate(nextEvalDate.getUTCDate() + diasPrimeiroCiclo)
    const nextEvalDateStr = nextEvalDate.toISOString().split('T')[0]

    // 4. Update or Insert proximas_avaliacoes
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

      if (updateError)
        throw new Error(`Failed to update proximas_avaliacoes: ${updateError.message}`)
    } else {
      const { error: insertError } = await supabase.from('proximas_avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        proxima_data_avaliacao: nextEvalDateStr,
        regra_id: record.regra_ciclo_id,
        status: 'Pendente',
      })

      if (insertError)
        throw new Error(`Failed to insert proximas_avaliacoes: ${insertError.message}`)
    }

    // 5. Create agendamentos_recorrentes based on the rule structure
    // Clean up existing active schedules for this user to avoid duplication
    await supabase
      .from('agendamentos_recorrentes')
      .delete()
      .eq('colaborador_id', record.colaborador_id)
      .eq('status', 'Ativo')

    const agendamentos = []
    let acumulado = 0

    for (let i = 0; i < ordemExecucao.length; i++) {
      const item = ordemExecucao[i]
      const dias = Number(item.dias || 30)
      const cicloNome = item.nome || `Ciclo ${dias} dias`
      if (dias <= 0) continue

      let proximaData = new Date(dataIngresso)
      let frequenciaDias = 0

      if (tipoEstrutura === 'Sequencial') {
        acumulado += dias
        proximaData.setUTCDate(proximaData.getUTCDate() + acumulado)
        frequenciaDias = 0 // Executa sequencialmente apenas uma vez (cada ciclo)
      } else if (tipoEstrutura === 'Paralelo') {
        proximaData.setUTCDate(proximaData.getUTCDate() + dias)
        frequenciaDias = 0 // Cada ciclo ocorre no intervalo determinado a partir da data de ingresso
      } else if (tipoEstrutura === 'Híbrido') {
        acumulado += dias
        proximaData.setUTCDate(proximaData.getUTCDate() + acumulado)
        if (i === ordemExecucao.length - 1) {
          frequenciaDias = dias // O último ciclo se torna recorrente
        } else {
          frequenciaDias = 0
        }
      }

      agendamentos.push({
        colaborador_id: record.colaborador_id,
        regra_ciclo_id: record.regra_ciclo_id,
        ciclo_nome: cicloNome,
        proxima_data_avaliacao: proximaData.toISOString().split('T')[0],
        frequencia_dias: frequenciaDias,
        status: 'Ativo',
      })
    }

    if (agendamentos.length > 0) {
      const { error: insertAgendamentosError } = await supabase
        .from('agendamentos_recorrentes')
        .insert(agendamentos)

      if (insertAgendamentosError) {
        throw new Error(
          `Failed to insert agendamentos_recorrentes: ${insertAgendamentosError.message}`,
        )
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        nextEvalDateStr,
        agendamentos_criados: agendamentos.length,
        metadata: { theme_colors: ['#ea5543', '#ee725f', '#f9c3ad'] },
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
