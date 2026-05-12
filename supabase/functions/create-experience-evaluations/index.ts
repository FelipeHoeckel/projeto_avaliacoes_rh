import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { getGestorResponsavel } from '../_shared/get-gestor.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const payload = await req.json()
    const { type = 'INSERT', table, record, old_record } = payload

    if (!table || !record || !record.colaborador_id || !record.data_ingresso) {
      return new Response(
        JSON.stringify({ error: 'Campos obrigatórios ausentes no corpo da requisição.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    console.log(
      `Iniciando create-experience-evaluations com type=${type} colaborador_id=${record.colaborador_id}`,
    )

    if (!record.necessita_experiencia) {
      console.log('Sem necessidade de experiência, retornando sucesso')
      return new Response(
        JSON.stringify({
          data: { message: 'Não necessita experiência. Nenhuma avaliação criada.' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { data: colaborador, error: errColab } = await supabase
      .from('colaboradores')
      .select('id, eh_gestor')
      .eq('id', record.colaborador_id)
      .single()

    if (errColab || !colaborador) {
      console.error('Erro ao buscar colaborador:', errColab)
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    console.log('Colaborador encontrado')

    const { gestorId: gestor_id } = await getGestorResponsavel(supabase, record.colaborador_id)

    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Experiência')
      .eq('status', 'Ativo')

    if (ciclosError) {
      console.error('Erro ao buscar ciclos:', ciclosError)
      throw ciclosError
    }

    let criadas = 0

    if (ciclos && ciclos.length > 0) {
      for (const ciclo of ciclos) {
        console.log(`Processando ciclo_id=${ciclo.id}`)

        const dias_ciclo = ciclo.dias || 0
        const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
        dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)
        const data_vencimento = dataBase.toISOString().split('T')[0]

        console.log(`data_vencimento=${data_vencimento}`)

        const { data: existingEval, error: errExisting } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', record.colaborador_id)
          .eq('ciclo', ciclo.nome)
          .eq('data_vencimento', data_vencimento)
          .eq('tipo_ciclo', 'Experiência')
          .limit(1)

        if (errExisting) {
          console.error('Erro ao verificar avaliações existentes:', errExisting)
          throw errExisting
        }

        if (existingEval && existingEval.length > 0) {
          console.log(`Avaliação já existe para ciclo_id=${ciclo.id}`)
          continue
        }

        const { error: insertError } = await supabase.from('avaliacoes').insert({
          colaborador_id: record.colaborador_id,
          gestor_id: gestor_id,
          ciclo: ciclo.nome,
          data_limite: data_vencimento,
          data_vencimento: data_vencimento,
          status: 'Pendente',
          ciclo_recorrente: false,
          tipo_ciclo: 'Experiência',
          created_at: new Date().toISOString(),
        })

        if (!insertError) {
          console.log(`Avaliação criada com sucesso para ciclo_id=${ciclo.id}`)
          criadas++
        } else {
          console.error('Erro ao criar avaliação:', insertError)
          throw insertError
        }
      }
    }

    return new Response(
      JSON.stringify({ data: { message: 'Processamento concluído com sucesso.', criadas } }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro completo capturado na função create-experience-evaluations:', err)
    return new Response(
      JSON.stringify({
        error:
          'Ocorreu um erro interno no servidor ao processar a avaliação de experiência. Detalhes no log do servidor.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
