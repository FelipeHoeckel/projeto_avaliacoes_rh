import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authorization header ausente.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY') || ''
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    })

    let specificColaboradorId = null
    try {
      const body = await req.json()
      if (body?.record?.colaborador_id) {
        specificColaboradorId = body.record.colaborador_id
      }
    } catch (e) {
      // Ignora erro de parse de JSON caso venha vazio
    }

    // 1. Buscar TODAS as avaliações (ou de um específico)
    let query = supabase
      .from('avaliacoes')
      .select('id, colaborador_id, data_vencimento, status')
      .in('status', ['Pendente', 'Em Andamento'])

    if (specificColaboradorId) {
      query = query.eq('colaborador_id', specificColaboradorId)
    }

    const { data: avaliacoes, error: avaliacoesError } = await query

    if (avaliacoesError) {
      throw new Error(`Erro ao buscar avaliações: ${avaliacoesError.message}`)
    }

    const avaliacoesPorColaborador: Record<string, any[]> = {}
    if (avaliacoes) {
      for (const av of avaliacoes) {
        if (!av.colaborador_id) continue
        if (!avaliacoesPorColaborador[av.colaborador_id]) {
          avaliacoesPorColaborador[av.colaborador_id] = []
        }
        avaliacoesPorColaborador[av.colaborador_id].push(av)
      }
    }

    // 5. Buscar colaboradores validando que existem
    let colabQuery = supabase.from('colaboradores').select('id, proxima_avaliacao')
    if (specificColaboradorId) {
      colabQuery = colabQuery.eq('id', specificColaboradorId)
    }

    const { data: colaboradores, error: colabError } = await colabQuery
    if (colabError) {
      throw new Error(`Erro ao buscar colaboradores: ${colabError.message}`)
    }

    const updates = []
    const hoje = new Date()

    if (colaboradores) {
      for (const colab of colaboradores) {
        const colabId = colab.id
        const avs = avaliacoesPorColaborador[colabId] || []

        let proximaData: string | null = null

        // 2. Identificar a avaliação com a data_vencimento mais próxima
        if (avs.length > 0) {
          let menorDiferenca = Infinity

          for (const av of avs) {
            if (!av.data_vencimento) continue

            const dataVencimento = new Date(av.data_vencimento)
            if (isNaN(dataVencimento.getTime())) continue

            const diff = Math.abs(dataVencimento.getTime() - hoje.getTime())

            if (diff < menorDiferenca) {
              menorDiferenca = diff
              proximaData = av.data_vencimento
            }
          }
        }

        // 3. Atualizar o campo proxima_avaliacao ou deixar como NULL (Se não tiver avaliações)
        if (colab.proxima_avaliacao !== proximaData) {
          updates.push(
            supabase
              .from('colaboradores')
              .update({ proxima_avaliacao: proximaData })
              .eq('id', colabId),
          )
        }
      }
    }

    // Executar atualizações em lotes
    if (updates.length > 0) {
      const chunkSize = 50
      for (let i = 0; i < updates.length; i += chunkSize) {
        await Promise.all(updates.slice(i, i + chunkSize))
      }
    }

    return new Response(
      JSON.stringify({ data: 'Atualização concluída com sucesso.', atualizados: updates.length }),
      {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      },
    )
  } catch (error: any) {
    console.error('Erro na função update-proxima-avaliacao:', error)
    return new Response(JSON.stringify({ error: error.message || 'Erro interno no servidor' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }
})
