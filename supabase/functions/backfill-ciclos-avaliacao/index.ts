import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
const supabase = createClient(supabaseUrl, supabaseKey)

Deno.serve(async (req: Request) => {
  // CORS para permitir invocação via navegador se necessário
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 1. Obter todos os ciclos cadastrados na tabela ciclos_avaliacao
    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('id, dias, nome, status')

    if (ciclosError) throw ciclosError

    // 2. Obter avaliações antigas que ainda não possuem ciclo_id preenchido
    const { data: avaliacoes, error: avalError } = await supabase
      .from('avaliacoes')
      .select('id, data_limite, created_at, ciclo')
      .is('ciclo_id', null)

    if (avalError) throw avalError

    let atualizadas = 0
    const avisos: string[] = []

    // 3. Processar cada avaliação para identificar o ciclo correspondente
    for (const avaliacao of avaliacoes || []) {
      const dataCriacao = new Date(avaliacao.created_at)
      const dataLimite = new Date(avaliacao.data_limite)

      // Calcula diferença de dias entre a criação e o limite
      const diffMilissegundos = dataLimite.getTime() - dataCriacao.getTime()
      const diffDias = Math.round(diffMilissegundos / (1000 * 60 * 60 * 24))

      let cicloIdEncontrado = null

      // Estratégia A: Tentar encontrar pelo nome original (texto legado armazenado em 'ciclo')
      if (avaliacao.ciclo && ciclos) {
        const cicloPorNome = ciclos.find(
          (c) =>
            c.nome.toLowerCase() === avaliacao.ciclo.toLowerCase() ||
            avaliacao.ciclo.toLowerCase().includes(c.nome.toLowerCase()),
        )
        if (cicloPorNome) cicloIdEncontrado = cicloPorNome.id
      }

      // Estratégia B: Mapear pela diferença de dias calculada
      if (!cicloIdEncontrado && ciclos) {
        // Tolerância de +/- 5 dias para absorver variações de feriados/meses de 31 dias no cálculo antigo
        const cicloCompativel = ciclos.find((c) => Math.abs(c.dias - diffDias) <= 5)

        if (cicloCompativel) {
          cicloIdEncontrado = cicloCompativel.id
        }
      }

      // 4. Atualizar o registro se um ciclo foi pareado, senão, registrar o aviso
      if (cicloIdEncontrado) {
        const { error: updateError } = await supabase
          .from('avaliacoes')
          .update({ ciclo_id: cicloIdEncontrado })
          .eq('id', avaliacao.id)

        if (updateError) {
          avisos.push(`[ERRO UPDATE] Falha ao atualizar ID ${avaliacao.id}: ${updateError.message}`)
        } else {
          atualizadas++
        }
      } else {
        const mensagemAviso = `[AVISO] Nenhum ciclo encontrado para a avaliação ID: ${avaliacao.id}. Ciclo legado: '${avaliacao.ciclo}', Diferença calculada: ${diffDias} dias.`
        avisos.push(mensagemAviso)
        console.warn(mensagemAviso)
      }
    }

    return new Response(
      JSON.stringify({
        sucesso: true,
        mensagem: `Higienização concluída com sucesso.`,
        totalProcessado: avaliacoes?.length || 0,
        atualizadas,
        avisos,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (err: any) {
    console.error('Erro na função backfill-ciclos-avaliacao:', err)
    return new Response(JSON.stringify({ erro: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
