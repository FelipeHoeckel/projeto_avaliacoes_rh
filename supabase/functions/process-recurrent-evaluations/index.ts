import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

const supabase = createClient(supabaseUrl, supabaseServiceKey)

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const today = new Date().toISOString().split('T')[0]

    // 1. Busca agendamentos pendentes
    const { data: agendamentos, error: agendamentosError } = await supabase
      .from('agendamentos_recorrentes')
      .select(`
        id, 
        colaborador_id, 
        ciclo_id, 
        proxima_data_avaliacao, 
        frequencia_dias, 
        ciclos_avaliacao (nome, dias)
      `)
      .eq('status', 'Ativo')
      .lte('proxima_data_avaliacao', today)

    if (agendamentosError) throw agendamentosError

    if (!agendamentos || agendamentos.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Nenhum agendamento pendente encontrado para hoje.',
          color: '#f9c3ad',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        },
      )
    }

    let processados = 0

    for (const ag of agendamentos) {
      // Determinar o gestor responsável
      const { data: colab } = await supabase
        .from('colaboradores')
        .select('setor_id, gestor_id')
        .eq('id', ag.colaborador_id)
        .single()

      let gestorId = colab?.gestor_id || null

      if (!gestorId && colab?.setor_id) {
        // Tenta pegar o gestor do setor
        const { data: setor } = await supabase
          .from('setores')
          .select('gestor_id')
          .eq('id', colab.setor_id)
          .single()

        gestorId = setor?.gestor_id || null

        // Fallback: busca qualquer gestor ativo no mesmo setor
        if (!gestorId) {
          const { data: gestores } = await supabase
            .from('colaboradores')
            .select('id')
            .eq('eh_gestor', true)
            .eq('status', 'Ativo')
            .eq('setor_id', colab.setor_id)
            .limit(1)

          if (gestores && gestores.length > 0) {
            gestorId = gestores[0].id
          }
        }
      }

      // 2. Criar a nova avaliação
      // Trata o retorno de ciclos_avaliacao caso seja um array ou objeto único
      const cicloData = Array.isArray(ag.ciclos_avaliacao)
        ? ag.ciclos_avaliacao[0]
        : ag.ciclos_avaliacao
      const cicloNome = cicloData?.nome || 'Ciclo Recorrente'
      const cicloDias = cicloData?.dias || ag.frequencia_dias || 30

      const dataLimite = new Date()
      dataLimite.setDate(dataLimite.getDate() + cicloDias)

      const { error: insertError } = await supabase.from('avaliacoes').insert({
        colaborador_id: ag.colaborador_id,
        gestor_id: gestorId,
        ciclo: cicloNome,
        ciclo_id: ag.ciclo_id,
        data_limite: dataLimite.toISOString().split('T')[0],
        status: 'Pendente',
        ciclo_recorrente: true,
      })

      if (insertError) {
        console.error(`[ERRO] Falha ao criar avaliação para agendamento ${ag.id}:`, insertError)
        continue
      }

      // 3. Atualizar a próxima data no agendamento recorrente
      const nextDate = new Date(ag.proxima_data_avaliacao)
      nextDate.setDate(nextDate.getDate() + ag.frequencia_dias)

      const { error: updateError } = await supabase
        .from('agendamentos_recorrentes')
        .update({
          proxima_data_avaliacao: nextDate.toISOString().split('T')[0],
          data_atualizacao: new Date().toISOString(),
        })
        .eq('id', ag.id)

      if (updateError) {
        console.error(
          `[ERRO] Falha ao atualizar próxima data do agendamento ${ag.id}:`,
          updateError,
        )
      } else {
        processados++
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `${processados} agendamentos processados com sucesso.`,
        color: '#ea5543',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (err: any) {
    console.error('Error processing recurrent evaluations:', err)
    return new Response(JSON.stringify({ error: err.message, color: '#ee725f' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
