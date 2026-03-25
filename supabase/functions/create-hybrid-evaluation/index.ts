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

    const { colaborador_id, gestor_id, regra_id } = await req.json()

    if (!colaborador_id || !regra_id) {
      return new Response(JSON.stringify({ error: 'Parâmetros ausentes' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    const { data: regra, error: regraError } = await supabase
      .from('regras_ciclos')
      .select('*')
      .eq('id', regra_id)
      .single()

    if (regraError || !regra) throw new Error('Regra não encontrada')

    const ciclosIds =
      regra.ordem_execucao && regra.ordem_execucao.length > 0
        ? regra.ordem_execucao
        : regra.ciclos_ids || []

    if (!ciclosIds || ciclosIds.length === 0) {
      throw new Error('A regra selecionada não possui ciclos configurados.')
    }

    const { data: ciclos } = await supabase.from('ciclos_avaliacao').select('*').in('id', ciclosIds)

    if (!ciclos) throw new Error('Ciclos não encontrados')

    const avaliacoesToInsert = []
    const agendamentosToInsert = []
    let baseDate = new Date()
    let accumulatedDays = 0

    // 2. Cria as avaliações e agendamentos independentes
    for (let i = 0; i < ciclosIds.length; i++) {
      const cId = ciclosIds[i]
      const ciclo = ciclos.find((c: any) => c.id === cId)
      if (!ciclo) continue

      let limitDate = new Date(baseDate)
      let isRecorrente = false
      let proximaData = new Date(baseDate)

      if (regra.tipo_estrutura === 'Sequencial' || regra.tipo_estrutura === 'Híbrido') {
        accumulatedDays += ciclo.dias
        limitDate.setDate(limitDate.getDate() + accumulatedDays)
        // Apenas o último é recorrente
        isRecorrente = i === ciclosIds.length - 1
        proximaData = new Date(limitDate)
      } else if (regra.tipo_estrutura === 'Paralelo') {
        limitDate.setDate(limitDate.getDate() + ciclo.dias)
        // Em ciclos paralelos, todos são recorrentes independentes
        isRecorrente = true
        proximaData = new Date(limitDate)
      }

      avaliacoesToInsert.push({
        colaborador_id,
        gestor_id,
        ciclo: ciclo.nome,
        ciclo_id: ciclo.id,
        data_limite: limitDate.toISOString().split('T')[0],
        status: 'Pendente',
        ciclo_recorrente: isRecorrente,
      })

      if (isRecorrente) {
        agendamentosToInsert.push({
          colaborador_id,
          regra_ciclo_id: regra.id,
          ciclo_id: ciclo.id,
          proxima_data_avaliacao: proximaData.toISOString().split('T')[0],
          frequencia_dias: ciclo.dias,
          status: 'Ativo',
        })
      }
    }

    const { data: inserted, error: insertError } = await supabase
      .from('avaliacoes')
      .insert(avaliacoesToInsert)
      .select()

    if (insertError) throw insertError

    if (agendamentosToInsert.length > 0) {
      const { error: agendamentosError } = await supabase
        .from('agendamentos_recorrentes')
        .insert(agendamentosToInsert)

      if (agendamentosError) {
        console.error('Erro ao criar agendamentos recorrentes:', agendamentosError)
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: inserted,
        message: 'Avaliações e agendamentos criados.',
        color: '#ea5543',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message, color: '#ee725f' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
