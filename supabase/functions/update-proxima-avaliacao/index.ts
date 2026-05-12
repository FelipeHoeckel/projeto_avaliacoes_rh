import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Cabeçalho de autorização ausente.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    let body
    try {
      body = await req.json()
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Corpo da requisição inválido.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    let colaboradorId = null
    if (body?.record?.id) {
      colaboradorId = body.record.id
    } else if (body?.record?.colaborador_id) {
      colaboradorId = body.record.colaborador_id
    } else if (body?.colaborador_id) {
      colaboradorId = body.colaborador_id
    } else if (body?.id) {
      colaboradorId = body.id
    }

    if (!colaboradorId) {
      return new Response(JSON.stringify({ error: 'ID do colaborador é obrigatório.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // 1. Buscar avaliações do colaborador em "avaliacoes" onde colaborador_id = record.id e status = "Pendente"
    const { data: avaliacoes, error: avaliacoesError } = await supabase
      .from('avaliacoes')
      .select('id, data_limite, status')
      .eq('colaborador_id', colaboradorId)
      .eq('status', 'Pendente')

    if (avaliacoesError) {
      throw new Error(`Erro ao buscar avaliações: ${avaliacoesError.message}`)
    }

    let proximaData: string | null = null

    if (avaliacoes && avaliacoes.length > 0) {
      // 3. Se houver avaliações pendentes:
      // a. Identificar a avaliação com data_limite mais próxima da data atual.
      const hojeObj = new Date()
      const hojeStr = new Date(hojeObj.getTime() - hojeObj.getTimezoneOffset() * 60000)
        .toISOString()
        .split('T')[0]
      const hojeTime = new Date(hojeStr + 'T00:00:00Z').getTime()

      let menorDiferenca = Infinity
      let menorDiferencaAtrasada = Infinity
      let proximaDataAtrasada: string | null = null

      for (const av of avaliacoes) {
        if (!av.data_limite) continue

        const dataLimite = new Date(av.data_limite + 'T00:00:00Z').getTime()
        if (isNaN(dataLimite)) continue

        const diff = dataLimite - hojeTime

        if (diff >= 0) {
          if (diff < menorDiferenca) {
            menorDiferenca = diff
            proximaData = av.data_limite
          }
        } else {
          const absDiff = Math.abs(diff)
          if (absDiff < menorDiferencaAtrasada) {
            menorDiferencaAtrasada = absDiff
            proximaDataAtrasada = av.data_limite
          }
        }
      }

      if (!proximaData && proximaDataAtrasada) {
        proximaData = proximaDataAtrasada
      }
    }

    // 2 e 3b. Atualizar colaborador com proxima_avaliacao
    const { error: updateError } = await supabase
      .from('colaboradores')
      .update({ proxima_avaliacao: proximaData })
      .eq('id', colaboradorId)

    if (updateError) {
      throw new Error(`Erro ao atualizar colaborador: ${updateError.message}`)
    }

    return new Response(
      JSON.stringify({
        data: {
          message: 'Próxima avaliação atualizada com sucesso.',
          proxima_avaliacao: proximaData,
        },
      }),
      {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
        status: 200,
      },
    )
  } catch (error: any) {
    console.error('Erro na função update-proxima-avaliacao:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      },
    )
  }
})
