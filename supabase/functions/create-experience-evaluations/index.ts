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
    const { table, record, old_record, type: rawType } = payload
    const type = rawType || (old_record ? 'UPDATE' : 'INSERT')

    // 1. Validação de campos obrigatórios
    if (!record || !record.colaborador_id || !record.data_ingresso || !table) {
      return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes no payload.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let responseMessages: string[] = []

    // Verificações para caso de UPDATE (alterações em flags ou ciclos)
    if (type === 'UPDATE' && old_record) {
      const expChanged = old_record.necessita_experiencia !== record.necessita_experiencia
      const ciclosChanged =
        JSON.stringify(old_record.ciclos_experiencia_ids || []) !==
        JSON.stringify(record.ciclos_experiencia_ids || [])

      // Se necessita_experiencia mudou para false, cancela as avaliações pendentes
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

      // Se os ciclos de experiência mudaram, remove as antigas pendentes para criar as novas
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

    // 2. Se "necessita_experiencia" = false ou não está "Ativo", não faz nada a mais
    if (!record.necessita_experiencia || record.status !== 'Ativo') {
      if (responseMessages.length === 0) {
        responseMessages.push('Registro não necessita de avaliações de experiência no momento.')
      }
      return new Response(JSON.stringify({ data: { message: responseMessages.join(' ') } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 4. Validação de ciclos_experiencia_ids se necessita_experiencia é true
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

    // Processamento da criação das avaliações
    // 3a. Buscar os ciclos selecionados
    const { data: ciclos } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .in('id', record.ciclos_experiencia_ids)

    // 3c. Buscar o gestor responsável (Lógica de Validação de Gestor Responsável)
    let gestorAtribuidoId = null
    let errorMsg = null
    const colaboradorIdAvaliacao = record.colaborador_id

    const { data: colaboradorInfo } = await supabase
      .from('colaboradores')
      .select('eh_gestor')
      .eq('id', colaboradorIdAvaliacao)
      .single()

    if (colaboradorInfo?.eh_gestor) {
      const { data: historicoAtual } = await supabase
        .from('historico_setores')
        .select('setor_id')
        .eq('colaborador_id', colaboradorIdAvaliacao)
        .eq('status', 'Ativo')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (historicoAtual && historicoAtual.setor_id) {
        const { data: setorAtual } = await supabase
          .from('setores')
          .select('setor_pai_id')
          .eq('id', historicoAtual.setor_id)
          .single()

        if (setorAtual) {
          if (!setorAtual.setor_pai_id) {
            errorMsg =
              'Este gestor é responsável por um setor raiz. Não há gestor superior para realizar sua avaliação.'
          } else {
            const { data: parentManagers } = await supabase
              .from('historico_setores')
              .select('colaborador_id')
              .eq('setor_id', setorAtual.setor_pai_id)
              .eq('status', 'Ativo')

            if (parentManagers && parentManagers.length > 0) {
              let foundManagerId = null
              for (const pm of parentManagers) {
                const { data: managerInfo } = await supabase
                  .from('colaboradores')
                  .select('id')
                  .eq('id', pm.colaborador_id)
                  .eq('eh_gestor', true)
                  .single()

                if (managerInfo) {
                  foundManagerId = managerInfo.id
                  break
                }
              }

              if (foundManagerId) {
                if (foundManagerId === colaboradorIdAvaliacao) {
                  errorMsg = 'O gestor atribuído é o mesmo colaborador sendo avaliado.'
                } else {
                  gestorAtribuidoId = foundManagerId
                }
              } else {
                errorMsg = 'Não há gestor ativo designado para o setor pai.'
              }
            } else {
              errorMsg = 'Não há gestor ativo designado para o setor pai.'
            }
          }
        }
      }
    } else {
      const { data: setorAtivo } = await supabase
        .from('historico_setores')
        .select('setor_id')
        .eq('colaborador_id', colaboradorIdAvaliacao)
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
            if (setorInfo.gestor_id && setorInfo.gestor_id !== colaboradorIdAvaliacao) {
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

    if (errorMsg) {
      return new Response(JSON.stringify({ error: errorMsg }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
    let criadas = 0

    for (const ciclo of ciclos || []) {
      // 3b. Calcular data_vencimento = data_ingresso + dias_do_ciclo
      const proximaData = new Date(dataBase)
      proximaData.setUTCDate(proximaData.getUTCDate() + (ciclo.dias || 0))
      const proximaDataStr = proximaData.toISOString().split('T')[0]

      // 3e. Garantir que avaliações duplicadas não sejam criadas para a mesma data e ciclo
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

      // 3d. Criar avaliação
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
