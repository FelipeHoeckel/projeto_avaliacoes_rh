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

    // 1) Busca em historico_setores o registro com MAX(data_ingresso) para identificar o setor atual do colaborador
    const { data: historico } = await supabase
      .from('historico_setores')
      .select('data_ingresso, setor_id')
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

    let gestorId = null
    let avisoGestor = null

    if (historico?.setor_id) {
      // 2) Busque em colaboradores todos os que possuem setor_id igual e eh_gestor = true E status = 'Ativo'
      // Aplicando a mesma validação avançada de Cadastros > Setores (baseada em histórico)
      const { data: gestores } = await supabase
        .from('colaboradores')
        .select(`
          id,
          setor_id,
          historico_contratos ( data_desligamento, data_contratacao ),
          historico_setores ( setor_id, data_ingresso )
        `)
        .eq('eh_gestor', true)
        .eq('status', 'Ativo')

      let validGestorId = null

      if (gestores) {
        for (const m of gestores) {
          const sortedContracts = (m.historico_contratos || []).sort(
            (a: any, b: any) =>
              new Date(b.data_contratacao).getTime() - new Date(a.data_contratacao).getTime(),
          )

          const isTerminated = sortedContracts.length > 0 && !!sortedContracts[0].data_desligamento

          if (!isTerminated) {
            const sortedSectors = (m.historico_setores || []).sort(
              (a: any, b: any) =>
                new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
            )
            const latestSectorId = sortedSectors[0]?.setor_id || m.setor_id

            // Verifica se o setor atual do gestor é o mesmo do colaborador
            if (latestSectorId === historico.setor_id) {
              validGestorId = m.id
              break // 3) Atribua o primeiro colaborador encontrado como gestor_id
            }
          }
        }
      }

      if (validGestorId) {
        gestorId = validGestorId
      } else {
        // Se nenhum gestor for encontrado, deixe o campo vazio e registre um log de aviso
        avisoGestor = 'Nenhum gestor responsável encontrado para este colaborador.'
        console.warn(
          `[AVISO] Criação de avaliação: ${avisoGestor} | Colaborador ID: ${colabId} | Setor ID: ${historico.setor_id}`,
        )
      }
    } else {
      avisoGestor = 'Nenhum gestor responsável encontrado para este colaborador.'
      console.warn(
        `[AVISO] Criação de avaliação: Colaborador não possui um setor atual definido no histórico. | Colaborador ID: ${colabId}`,
      )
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
    console.error(`[ERRO] Falha ao criar avaliação: ${err.message}`)
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
