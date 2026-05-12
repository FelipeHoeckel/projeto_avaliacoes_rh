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
    const { table, record } = payload

    if (!record || !record.colaborador_id || !record.data_ingresso || !table) {
      return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes no payload.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (record.status !== 'Ativo') {
      return new Response(
        JSON.stringify({ data: { message: 'Registro não está ativo. Nenhuma ação realizada.' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { data: ciclos } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .eq('tipo', 'Recorrente')
      .eq('status', 'Ativo')
      .limit(1)

    if (!ciclos || ciclos.length === 0) {
      return new Response(JSON.stringify({ error: 'Nenhum ciclo recorrente ativo encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const ciclo = ciclos[0]
    const diasCiclo = ciclo.dias || 0

    let dataBaseStr = ''

    if (record.atualiza_data_ciclo_recorrente && record.data_ingresso) {
      dataBaseStr = record.data_ingresso
    } else {
      const { data: contrato, error: contratoError } = await supabase
        .from('historico_contratos')
        .select('data_contratacao')
        .eq('colaborador_id', record.colaborador_id)
        .eq('status', 'Ativo')
        .order('data_contratacao', { ascending: false })
        .limit(1)
        .single()

      if (contratoError || !contrato) {
        dataBaseStr = record.data_ingresso
      } else {
        dataBaseStr = contrato.data_contratacao
      }
    }

    const proximaDataObj = new Date(dataBaseStr + 'T12:00:00Z')
    proximaDataObj.setUTCDate(proximaDataObj.getUTCDate() + diasCiclo)

    const today = new Date()
    const currentMonthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))

    if (diasCiclo > 0) {
      while (proximaDataObj < currentMonthStart) {
        proximaDataObj.setUTCDate(proximaDataObj.getUTCDate() + diasCiclo)
      }
    }

    const proximaDataStr = proximaDataObj.toISOString().split('T')[0]
    let message = ''

    const { data: existingEval } = await supabase
      .from('avaliacoes')
      .select('id')
      .eq('colaborador_id', record.colaborador_id)
      .eq('tipo_ciclo', 'Recorrente')
      .eq('data_vencimento', proximaDataStr)
      .limit(1)

    if (existingEval && existingEval.length > 0) {
      message = 'Avaliação recorrente já existe para esta data.'
    } else {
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

      const { error: insertError } = await supabase.from('avaliacoes').insert({
        colaborador_id: record.colaborador_id,
        gestor_id: gestorAtribuidoId,
        ciclo: ciclo.nome,
        data_limite: proximaDataStr,
        data_vencimento: proximaDataStr,
        status: 'Pendente',
        ciclo_recorrente: true,
        tipo_ciclo: 'Recorrente',
        created_at: new Date().toISOString(),
      })
      if (insertError) throw insertError
      message = 'Avaliação recorrente criada com sucesso.'
    }

    await supabase.from(table).update({ proxima_recorrencia: proximaDataStr }).eq('id', record.id)

    const nextOccurrenceObj = new Date(proximaDataObj)
    nextOccurrenceObj.setUTCDate(nextOccurrenceObj.getUTCDate() + diasCiclo)
    const nextOccurrenceStr = nextOccurrenceObj.toISOString().split('T')[0]

    const { data: agendamentos } = await supabase
      .from('agendamentos_recorrentes')
      .select('id')
      .eq('colaborador_id', record.colaborador_id)
      .eq('ciclo_nome', ciclo.nome)
      .limit(1)

    if (agendamentos && agendamentos.length > 0) {
      await supabase
        .from('agendamentos_recorrentes')
        .update({
          proxima_data_avaliacao: nextOccurrenceStr,
          frequencia_dias: diasCiclo,
          data_atualizacao: new Date().toISOString(),
        })
        .eq('id', agendamentos[0].id)
    } else {
      await supabase.from('agendamentos_recorrentes').insert({
        colaborador_id: record.colaborador_id,
        proxima_data_avaliacao: nextOccurrenceStr,
        frequencia_dias: diasCiclo,
        status: 'Ativo',
        ciclo_nome: ciclo.nome,
      })
    }

    return new Response(
      JSON.stringify({ data: { message, proxima_recorrencia: proximaDataStr } }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (err: any) {
    console.error('Erro na função create-recurrent-evaluations:', err)
    return new Response(JSON.stringify({ error: 'Ocorreu um erro interno no servidor.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
