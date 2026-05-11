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
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    // Usa Service Role para garantir permissão de atualização nos colaboradores
    const supabase = createClient(supabaseUrl, supabaseKey)

    let specificColaboradorId = null
    try {
      const body = await req.json()
      if (body?.colaborador_id) {
        specificColaboradorId = body.colaborador_id
      } else if (body?.record?.colaborador_id) {
        specificColaboradorId = body.record.colaborador_id
      }
    } catch (e) {
      // Ignora erro de parse de JSON caso venha vazio
    }

    // 5. Validar que colaborador_id existe antes de atualizar
    let colabQuery = supabase.from('colaboradores').select('id, proxima_avaliacao')
    if (specificColaboradorId) {
      colabQuery = colabQuery.eq('id', specificColaboradorId)
    }

    const { data: colaboradores, error: colabError } = await colabQuery
    if (colabError) {
      throw new Error(`Erro ao buscar colaboradores: ${colabError.message}`)
    }

    if (specificColaboradorId && (!colaboradores || colaboradores.length === 0)) {
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // 1. Buscar TODAS as avaliações (ou de um específico) não concluídas/canceladas
    let query = supabase
      .from('avaliacoes')
      .select('id, colaborador_id, data_vencimento, status')
      .neq('status', 'Concluído')
      .neq('status', 'Concluída')
      .neq('status', 'Cancelado')
      .neq('status', 'Cancelada')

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

    const updates = []

    // Configura "hoje" considerando a data local (ex: string YYYY-MM-DD)
    const hojeObj = new Date()
    const hojeStr = new Date(hojeObj.getTime() - hojeObj.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0]
    const hojeTime = new Date(hojeStr + 'T00:00:00Z').getTime()

    if (colaboradores) {
      for (const colab of colaboradores) {
        const colabId = colab.id
        const avs = avaliacoesPorColaborador[colabId] || []

        let proximaData: string | null = null

        // 2. Identificar a avaliação com a data_vencimento mais próxima
        if (avs.length > 0) {
          let menorDiferenca = Infinity
          let menorDiferencaAtrasada = Infinity
          let proximaDataAtrasada: string | null = null

          for (const av of avs) {
            if (!av.data_vencimento) continue

            const dataVencimento = new Date(av.data_vencimento + 'T00:00:00Z')
            if (isNaN(dataVencimento.getTime())) continue

            const diff = dataVencimento.getTime() - hojeTime

            if (diff >= 0) {
              // Datas no futuro ou hoje
              if (diff < menorDiferenca) {
                menorDiferenca = diff
                proximaData = av.data_vencimento
              }
            } else {
              // Datas no passado (atrasadas) - pega a mais próxima de hoje
              const absDiff = Math.abs(diff)
              if (absDiff < menorDiferencaAtrasada) {
                menorDiferencaAtrasada = absDiff
                proximaDataAtrasada = av.data_vencimento
              }
            }
          }

          // Se não houver data futura, mostramos a atrasada mais recente
          if (!proximaData && proximaDataAtrasada) {
            proximaData = proximaDataAtrasada
          }
        }

        // 3. Atualizar o campo proxima_avaliacao ou deixar como NULL (Se não tiver avaliações)
        if (colab.proxima_avaliacao !== proximaData) {
          updates.push(
            supabase
              .from('colaboradores')
              .update({ proxima_avaliacao: proximaData })
              .eq('id', colabId)
              .then(({ error }) => {
                if (error) {
                  console.error(`Erro ao atualizar colab ${colabId}:`, error.message)
                }
              }),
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
