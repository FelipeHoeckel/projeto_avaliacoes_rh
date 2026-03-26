import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const authHeader = req.headers.get('Authorization')

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader || '' } },
    })

    const body = await req.json()
    const { table, record } = body

    if (!['historico_contratos', 'historico_cargos', 'historico_setores'].includes(table)) {
      throw new Error('Tabela inválida')
    }

    if (!record || !record.colaborador_id) {
      throw new Error('Record e colaborador_id são obrigatórios')
    }

    // Desativa registros anteriores automaticamente se o novo for Ativo
    if (record.status === 'Ativo') {
      let deactivateQuery = supabase
        .from(table)
        .update({ status: 'Inativo' })
        .eq('colaborador_id', record.colaborador_id)
        .eq('status', 'Ativo')

      if (record.id) {
        deactivateQuery = deactivateQuery.neq('id', record.id)
      }

      const { error: deactivateError } = await deactivateQuery
      if (deactivateError) throw deactivateError
    }

    // Insere ou atualiza o registro atual
    let result
    if (record.id) {
      result = await supabase.from(table).update(record).eq('id', record.id).select().single()
    } else {
      result = await supabase.from(table).insert(record).select().single()
    }

    if (result.error) throw result.error

    return new Response(JSON.stringify({ data: result.data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
