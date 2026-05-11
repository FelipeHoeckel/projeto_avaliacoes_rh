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
    const { table, record, old_record } = payload
    const type = payload.type || (old_record ? 'UPDATE' : 'INSERT')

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
      const dataIngressoChanged = old_record.data_ingresso !== record.data_ingresso

      if (expChanged && !record.necessita_experiencia) {
        await supabase
          .from('avaliacoes')
          .update({ status: 'Cancelado' })
          .eq('colaborador_id', record.colaborador_id)
          .eq('tipo_ciclo', 'Experiência')
          .eq('status', 'Pendente')
        responseMessages.push('Avaliações de experiência pendentes canceladas.')
        return new Response(JSON.stringify({ data: { message: responseMessages.join(' ') } }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      if (record.necessita_experiencia && dataIngressoChanged && !ciclosChanged) {
        const { data: pendentes } = await supabase
          .from('avaliacoes')
          .select('id, ciclo')
          .eq('colaborador_id', record.colaborador_id)
          .eq('tipo_ciclo', 'Experiência')
          .eq('status', 'Pendente')

        if (pendentes && pendentes.length > 0) {
          const { data: ciclos } = await supabase
            .from('ciclos_avaliacao')
            .select('nome, dias')
            .in('id', record.ciclos_experiencia_ids || [])
          const cicloMap = new Map(ciclos?.map((c) => [c.nome, c.dias]))

          const dataIngresso = new Date(record.data_ingresso + 'T12:00:00Z')
          for (const p of pendentes) {
            const dias = cicloMap.get(p.ciclo) || 0
            const proximaData = new Date(dataIngresso)
            proximaData.setUTCDate(proximaData.getUTCDate() + dias)
            const proximaDataStr = proximaData.toISOString().split('T')[0]

            await supabase
              .from('avaliacoes')
              .update({
                data_limite: proximaDataStr,
                data_vencimento: proximaDataStr,
              })
              .eq('id', p.id)
          }
          responseMessages.push('Datas de avaliações de experiência pendentes recalculadas.')
        }
      }

      if (record.necessita_experiencia && ciclosChanged) {
        await supabase
          .from('avaliacoes')
          .update({ status: 'Cancelado' })
          .eq('colaborador_id', record.colaborador_id)
          .eq('tipo_ciclo', 'Experiência')
          .eq('status', 'Pendente')
        responseMessages.push('Avaliações pendentes antigas canceladas para recriação.')
      }
    }

    if (
      record.status === 'Ativo' &&
      record.necessita_experiencia &&
      record.ciclos_experiencia_ids &&
      record.ciclos_experiencia_ids.length > 0
    ) {
      const { data: ciclos } = await supabase
        .from('ciclos_avaliacao')
        .select('*')
        .in('id', record.ciclos_experiencia_ids)
      const { data: colab } = await supabase
        .from('colaboradores')
        .select('gestor_id')
        .eq('id', record.colaborador_id)
        .single()

      const dataIngresso = new Date(record.data_ingresso + 'T12:00:00Z')
      let criadas = 0

      for (const ciclo of ciclos || []) {
        const proximaData = new Date(dataIngresso)
        proximaData.setUTCDate(proximaData.getUTCDate() + (ciclo.dias || 0))
        const proximaDataStr = proximaData.toISOString().split('T')[0]

        const { data: existingEval } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', record.colaborador_id)
          .eq('ciclo', ciclo.nome)
          .eq('tipo_ciclo', 'Experiência')
          .neq('status', 'Cancelado')
          .limit(1)

        if (existingEval && existingEval.length > 0) {
          continue
        }

        const { error } = await supabase.from('avaliacoes').insert({
          colaborador_id: record.colaborador_id,
          gestor_id: colab?.gestor_id || null,
          ciclo: ciclo.nome,
          data_limite: proximaDataStr,
          data_vencimento: proximaDataStr,
          status: 'Pendente',
          ciclo_recorrente: false,
          tipo_ciclo: 'Experiência',
        })

        if (!error) criadas++
      }

      responseMessages.push(`${criadas} avaliações de experiência criadas.`)
    } else {
      if (responseMessages.length === 0) {
        responseMessages.push('Condições não atendidas para criar avaliações de experiência.')
      }
    }

    return new Response(JSON.stringify({ data: { message: responseMessages.join(' ') } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('Erro na função create-experience-evaluations:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }
})
