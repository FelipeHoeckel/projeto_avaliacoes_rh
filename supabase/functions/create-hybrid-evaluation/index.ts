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
    let baseDate = new Date()

    // 2. Cria as avaliações sequenciais iniciais com datas_limite calculadas progressivamente
    for (let i = 0; i < ciclosIds.length; i++) {
      const cId = ciclosIds[i]
      const ciclo = ciclos.find((c) => c.id === cId)
      if (!ciclo) continue

      let limitDate = new Date(baseDate)

      if (regra.tipo_estrutura === 'Sequencial' || regra.tipo_estrutura === 'Híbrido') {
        limitDate.setDate(limitDate.getDate() + ciclo.dias)
      } else {
        limitDate.setDate(limitDate.getDate() + ciclo.dias)
      }

      // O último ciclo da regra será configurado como recorrente
      const isLast = i === ciclosIds.length - 1

      avaliacoesToInsert.push({
        colaborador_id,
        gestor_id,
        ciclo: ciclo.nome,
        ciclo_id: ciclo.id,
        data_limite: limitDate.toISOString().split('T')[0],
        status: 'Pendente',
        // 3. Configura um agendamento recorrente para o último ciclo (365 dias)
        // 4. Armazena na tabela "avaliacoes" um campo "ciclo_recorrente" (boolean)
        ciclo_recorrente: isLast,
      })
    }

    const { data: inserted, error: insertError } = await supabase
      .from('avaliacoes')
      .insert(avaliacoesToInsert)
      .select()

    if (insertError) throw insertError

    return new Response(JSON.stringify({ success: true, data: inserted }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
