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

    if (
      !record ||
      !record.colaborador_id ||
      !record.data_ingresso ||
      !('atualiza_data_ciclo_recorrente' in record) ||
      !table
    ) {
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

    // a. Determinar data base do ciclo
    let dataBaseStr = ''

    if (record.atualiza_data_ciclo_recorrente && record.data_ingresso) {
      dataBaseStr = record.data_ingresso
    } else {
      // Buscar a data_contratacao do colaborador em "historico_contratos" (registro ativo)
      const { data: contrato, error: contratoError } = await supabase
        .from('historico_contratos')
        .select('data_contratacao')
        .eq('colaborador_id', record.colaborador_id)
        .eq('status', 'Ativo')
        .order('data_contratacao', { ascending: false })
        .limit(1)
        .single()

      if (contratoError || !contrato) {
        return new Response(
          JSON.stringify({ error: 'Contrato ativo não encontrado para o colaborador.' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }

      dataBaseStr = contrato.data_contratacao
    }

    // b. Calcular primeira_data_avaliacao = data_base + dias_do_ciclo_recorrente
    const d = new Date(dataBaseStr + 'T12:00:00Z')
    d.setUTCDate(d.getUTCDate() + diasCiclo)
    const proximaDataStr = d.toISOString().split('T')[0]

    let message = ''

    // 3. Garantir que avaliações duplicadas não sejam criadas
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
      // Novo fluxo para buscar o gestor responsável
      let gestorAtribuidoId = null
      let errorMsg = null

      const { data: colaboradorInfo } = await supabase
        .from('colaboradores')
        .select('eh_gestor')
        .eq('id', record.colaborador_id)
        .single()

      if (colaboradorInfo?.eh_gestor) {
        const { data: setorGerenciado } = await supabase
          .from('setores')
          .select('id, setor_pai_id')
          .eq('gestor_id', record.colaborador_id)
          .eq('ativo', true)
          .limit(1)
          .single()

        if (setorGerenciado) {
          if (!setorGerenciado.setor_pai_id) {
            errorMsg =
              'Este gestor é responsável por um setor raiz. Não há gestor superior para realizar sua avaliação.'
          } else {
            const { data: setorPai } = await supabase
              .from('setores')
              .select('gestor_id')
              .eq('id', setorGerenciado.setor_pai_id)
              .single()

            if (!setorPai || !setorPai.gestor_id) {
              errorMsg = 'O setor pai não possui um gestor designado para realizar a avaliação.'
            } else {
              const { data: gestorExists } = await supabase
                .from('colaboradores')
                .select('id')
                .eq('id', setorPai.gestor_id)
                .eq('status', 'Ativo')
                .single()

              if (!gestorExists) {
                errorMsg = 'O gestor designado do setor pai não está ativo ou não existe.'
              } else {
                gestorAtribuidoId = setorPai.gestor_id
              }
            }
          }
        }
      }

      if (errorMsg) {
        return new Response(JSON.stringify({ error: errorMsg }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      if (!gestorAtribuidoId) {
        const { data: setorAtivo } = await supabase
          .from('historico_setores')
          .select('setor_id')
          .eq('colaborador_id', record.colaborador_id)
          .eq('status', 'Ativo')
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        if (setorAtivo && setorAtivo.setor_id) {
          let currentSetorId = setorAtivo.setor_id
          while (currentSetorId && !gestorAtribuidoId) {
            const { data: setorInfo } = await supabase
              .from('setores')
              .select('id, gestor_id, setor_pai_id')
              .eq('id', currentSetorId)
              .single()

            if (setorInfo) {
              if (setorInfo.gestor_id && setorInfo.gestor_id !== record.colaborador_id) {
                const { data: gestorExists } = await supabase
                  .from('colaboradores')
                  .select('id')
                  .eq('id', setorInfo.gestor_id)
                  .eq('status', 'Ativo')
                  .single()

                if (gestorExists) {
                  gestorAtribuidoId = setorInfo.gestor_id
                  break
                }
              }
              currentSetorId = setorInfo.setor_pai_id
            } else {
              break
            }
          }
        }
      }

      // c. Criar avaliação em "avaliacoes"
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

    // d. Atualizar campo "proxima_recorrencia"
    await supabase.from(table).update({ proxima_recorrencia: proximaDataStr }).eq('id', record.id)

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
