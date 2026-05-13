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
    const { record } = payload

    if (!record || !record.colaborador_id || !record.data_ingresso) {
      return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (
      !record.necessita_experiencia ||
      !record.ciclos_experiencia_ids ||
      record.ciclos_experiencia_ids.length === 0
    ) {
      return new Response(
        JSON.stringify({
          data: { message: 'Não necessita experiência ou nenhum ciclo selecionado.' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { gestorId: gestor_id } = await getGestorResponsavel(supabase, record.colaborador_id)

    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .in('id', record.ciclos_experiencia_ids)
      .eq('tipo', 'Experiência')
      .eq('status', 'Ativo')

    if (ciclosError) throw ciclosError

    let criadas = 0

    if (ciclos && ciclos.length > 0) {
      for (const ciclo of ciclos) {
        const dias_ciclo = ciclo.dias || 0
        const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
        dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)
        const data_vencimento = dataBase.toISOString().split('T')[0]

        const { data: existingEval, error: errExisting } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', record.colaborador_id)
          .eq('data_vencimento', data_vencimento)
          .limit(1)

        if (errExisting) throw errExisting

        if (existingEval && existingEval.length > 0) {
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
          criadas++
        }
      }
    }

    return new Response(JSON.stringify({ data: { message: 'Concluído.', criadas } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
