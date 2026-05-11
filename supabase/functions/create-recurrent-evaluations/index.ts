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
      return new Response(
        JSON.stringify({
          error: 'Campos obrigatórios ausentes no payload (colaborador_id, data_ingresso, table).',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (record.status !== 'Ativo') {
      return new Response(
        JSON.stringify({ data: { message: 'Registro não está ativo. Nenhuma ação realizada.' } }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const { data: ciclos } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .limit(1)

    if (!ciclos || ciclos.length === 0) {
      return new Response(
        JSON.stringify({
          data: { message: 'Nenhum ciclo recorrente ativo encontrado no momento.' },
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const ciclo = ciclos[0]
    const diasCiclo = ciclo.dias || 0

    const { data: avaliacoes } = await supabase
      .from('avaliacoes')
      .select('id, data_vencimento, status')
      .eq('colaborador_id', record.colaborador_id)
      .eq('tipo_ciclo', 'Recorrente')
      .order('data_vencimento', { ascending: false })

    const pendenteEval = avaliacoes?.find((a) => a.status === 'Pendente')
    const lastConcluida = avaliacoes?.find((a) => a.status === 'Concluído')

    let proximaDataStr = ''
    if (lastConcluida && lastConcluida.data_vencimento) {
      const ud = new Date(lastConcluida.data_vencimento + 'T12:00:00Z')
      ud.setUTCDate(ud.getUTCDate() + diasCiclo)
      proximaDataStr = ud.toISOString().split('T')[0]
    } else {
      const d = new Date(record.data_ingresso + 'T12:00:00Z')
      d.setUTCDate(d.getUTCDate() + diasCiclo)
      proximaDataStr = d.toISOString().split('T')[0]
    }

    let message = ''
    const dataIngressoChanged =
      type === 'UPDATE' && old_record && old_record.data_ingresso !== record.data_ingresso

    if (pendenteEval) {
      if (dataIngressoChanged || pendenteEval.data_vencimento !== proximaDataStr) {
        await supabase
          .from('avaliacoes')
          .update({
            data_limite: proximaDataStr,
            data_vencimento: proximaDataStr,
          })
          .eq('id', pendenteEval.id)
        message = 'Data de avaliação recorrente pendente atualizada.'
      } else {
        message = 'Avaliação recorrente já existe e está atualizada.'
      }
    } else {
      const { data: colab } = await supabase
        .from('colaboradores')
        .select('gestor_id')
        .eq('id', record.colaborador_id)
        .single()

      const { error: insertError } = await supabase.from('avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        gestor_id: colab?.gestor_id || null,
        ciclo: ciclo.nome,
        data_limite: proximaDataStr,
        data_vencimento: proximaDataStr,
        status: 'Pendente',
        ciclo_recorrente: true,
        tipo_ciclo: 'Recorrente',
      })
      if (insertError) throw insertError
      message = 'Avaliação recorrente criada e agendada com sucesso.'
    }

    await supabase.from(table).update({ proxima_recorrencia: proximaDataStr }).eq('id', record.id)

    return new Response(
      JSON.stringify({ data: { message, proxima_recorrencia: proximaDataStr } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (err: any) {
    console.error('Erro na função create-recurrent-evaluations:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }
})
