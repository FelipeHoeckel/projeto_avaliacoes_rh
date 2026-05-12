import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { getGestorResponsavel } from '../_shared/get-gestor.ts'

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
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const payload = await req.json()
    const { table, record, old_record, type: rawType } = payload
    const type = rawType || (old_record ? 'UPDATE' : 'INSERT')

    if (!record || !record.colaborador_id || !record.data_ingresso || !table) {
      return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes no payload.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let responseMessages: string[] = []

    if (type === 'UPDATE' && old_record) {
      const expChanged = old_record.necessita_experiencia !== record.necessita_experiencia
      const ciclosChanged =
        JSON.stringify(old_record.ciclos_experiencia_ids || []) !==
        JSON.stringify(record.ciclos_experiencia_ids || [])

      if (expChanged && !record.necessita_experiencia) {
        await supabase
          .from('avaliacoes')
          .update({ status: 'Cancelado' })
          .eq('colaborador_id', record.colaborador_id)
          .eq('tipo_ciclo', 'Experiência')
          .eq('status', 'Pendente')

        responseMessages.push('Avaliações de experiência pendentes foram canceladas.')
        return new Response(JSON.stringify({ data: { message: responseMessages.join(' ') } }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      if (record.necessita_experiencia && ciclosChanged) {
        await supabase
          .from('avaliacoes')
          .delete()
          .eq('colaborador_id', record.colaborador_id)
          .eq('tipo_ciclo', 'Experiência')
          .eq('status', 'Pendente')

        responseMessages.push(
          'Avaliações de experiência pendentes antigas deletadas para recriação.',
        )
      }
    }

    if (!record.necessita_experiencia || record.status !== 'Ativo') {
      if (responseMessages.length === 0) {
        responseMessages.push('Registro não necessita de avaliações de experiência no momento.')
      }
      return new Response(JSON.stringify({ data: { message: responseMessages.join(' ') } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (
      !record.ciclos_experiencia_ids ||
      !Array.isArray(record.ciclos_experiencia_ids) ||
      record.ciclos_experiencia_ids.length === 0
    ) {
      return new Response(
        JSON.stringify({ error: 'Nenhum ciclo de experiência selecionado ou formato inválido.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { data: ciclos } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .in('id', record.ciclos_experiencia_ids)

    const { gestorId: gestorAtribuidoId, errorMsg } = await getGestorResponsavel(
      supabase,
      record.colaborador_id,
    )

    if (errorMsg) {
      return new Response(JSON.stringify({ error: errorMsg }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
    let criadas = 0

    for (const ciclo of ciclos || []) {
      const proximaData = new Date(dataBase)
      proximaData.setUTCDate(proximaData.getUTCDate() + (ciclo.dias || 0))
      const proximaDataStr = proximaData.toISOString().split('T')[0]

      const { data: existingEval } = await supabase
        .from('avaliacoes')
        .select('id')
        .eq('colaborador_id', record.colaborador_id)
        .eq('ciclo', ciclo.nome)
        .eq('data_vencimento', proximaDataStr)
        .eq('tipo_ciclo', 'Experiência')
        .limit(1)

      if (existingEval && existingEval.length > 0) {
        continue
      }

      const { error } = await supabase.from('avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        gestor_id: gestorAtribuidoId,
        ciclo: ciclo.nome,
        data_limite: proximaDataStr,
        data_vencimento: proximaDataStr,
        status: 'Pendente',
        ciclo_recorrente: false,
        tipo_ciclo: 'Experiência',
        created_at: new Date().toISOString(),
      })

      if (!error) criadas++
    }

    responseMessages.push(`${criadas} avaliações de experiência criadas.`)

    return new Response(JSON.stringify({ data: { message: responseMessages.join(' ') } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('Erro na função create-experience-evaluations:', err)
    return new Response(
      JSON.stringify({ error: 'Ocorreu um erro interno no servidor ao tentar gerar avaliações.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
