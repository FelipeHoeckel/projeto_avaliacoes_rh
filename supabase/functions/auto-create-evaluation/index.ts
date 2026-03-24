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

    if (!record || !record.id) {
      return new Response(JSON.stringify({ error: 'No record provided' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    const colabId = record.id

    // Calcula a data base (contratação ou mudança de setor mais recente)
    let baseDate = new Date(record.created_at)

    const { data: contrato } = await supabase
      .from('historico_contratos')
      .select('data_contratacao')
      .eq('colaborador_id', colabId)
      .order('data_contratacao', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (contrato?.data_contratacao) {
      baseDate = new Date(contrato.data_contratacao)
    }

    const { data: historico } = await supabase
      .from('historico_setores')
      .select('data_ingresso')
      .eq('colaborador_id', colabId)
      .order('data_ingresso', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (historico?.data_ingresso) {
      const sectorDate = new Date(historico.data_ingresso)
      if (sectorDate > baseDate) {
        baseDate = sectorDate
      }
    }

    const now = new Date()
    const diffTime = now.getTime() - baseDate.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    let ciclo = '365 dias'
    if (diffDays < 30) ciclo = '30 dias'
    else if (diffDays <= 90) ciclo = '90 dias'

    // Verifica duplicação para ciclo de 365 dias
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

    // Verifica se já existe avaliação pendente para o mesmo ciclo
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

    // Busca o gestor responsável do setor (ativo e eh_gestor = true)
    let gestorId = null
    let avisoGestor = null

    if (record.setor_id) {
      const { data: gestores } = await supabase
        .from('colaboradores')
        .select('id, eh_gestor, historico_contratos(data_desligamento)')
        .eq('setor_id', record.setor_id)
        .eq('eh_gestor', true)

      if (gestores && gestores.length > 0) {
        const gestorAtivo = gestores.find((g) => {
          if (!g.historico_contratos || g.historico_contratos.length === 0) return true
          const isDesligado = g.historico_contratos.some(
            (c: any) => c.data_desligamento !== null && new Date(c.data_desligamento) <= new Date(),
          )
          return !isDesligado
        })

        if (gestorAtivo) {
          gestorId = gestorAtivo.id
        } else {
          avisoGestor = 'Nenhum gestor ativo encontrado para este setor.'
        }
      } else {
        avisoGestor = 'Nenhum gestor responsável encontrado para este setor.'
      }
    } else {
      avisoGestor = 'Colaborador sem setor definido, gestor não atribuído.'
    }

    // A avaliação deve ser criada 30 dias ANTES da data_limite
    // Logo: data_limite = now + 30 dias
    const dataLimite = new Date()
    dataLimite.setDate(now.getDate() + 30)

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

    // Atualiza data da última avaliação
    await supabase
      .from('colaboradores')
      .update({ last_evaluation_date: now.toISOString().split('T')[0] })
      .eq('id', colabId)

    return new Response(
      JSON.stringify({
        success: true,
        data: novaAvaliacao,
        aviso: avisoGestor,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
