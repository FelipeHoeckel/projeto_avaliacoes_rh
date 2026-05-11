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
    if (!record || !record.colaborador_id || !table) {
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

    // 6. Se "necessita_experiencia" = false ou não está "Ativo", não faz nada a mais
    if (!record.necessita_experiencia || record.status !== 'Ativo') {
      if (responseMessages.length === 0) {
        responseMessages.push('Registro não necessita de avaliações de experiência no momento.')
      }
      return new Response(JSON.stringify({ data: { message: responseMessages.join(' ') } }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Processamento da criação das avaliações
    if (record.ciclos_experiencia_ids && record.ciclos_experiencia_ids.length > 0) {
      // 1. Buscar os ciclos selecionados
      const { data: ciclos } = await supabase
        .from('ciclos_avaliacao')
        .select('*')
        .in('id', record.ciclos_experiencia_ids)

      // Novo fluxo para buscar o gestor responsável
      const { data: setorAtivo } = await supabase
        .from('historico_setores')
        .select('setor_id')
        .eq('colaborador_id', record.colaborador_id)
        .eq('status', 'Ativo')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      let gestorAtribuidoId = null

      if (setorAtivo && setorAtivo.setor_id) {
        const { data: setorInfo } = await supabase
          .from('setores')
          .select('id, gestor_id, setor_pai_id')
          .eq('id', setorAtivo.setor_id)
          .single()

        if (setorInfo) {
          if (setorInfo.setor_pai_id) {
            const { data: setorPaiInfo } = await supabase
              .from('setores')
              .select('gestor_id')
              .eq('id', setorInfo.setor_pai_id)
              .single()
            gestorAtribuidoId = setorPaiInfo?.gestor_id || null
          } else {
            gestorAtribuidoId = setorInfo.gestor_id
          }
        }
      }

      if (!gestorAtribuidoId) {
        return new Response(
          JSON.stringify({
            error:
              'Não foi possível atribuir um gestor responsável. Verifique se o setor pai possui um gestor designado.',
          }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }

      const { data: gestorExists } = await supabase
        .from('colaboradores')
        .select('id')
        .eq('id', gestorAtribuidoId)
        .eq('status', 'Ativo')
        .single()

      if (!gestorExists) {
        return new Response(
          JSON.stringify({
            error:
              'Não foi possível atribuir um gestor responsável. Verifique se o setor pai possui um gestor designado.',
          }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }

      // 2. Buscar a data_ingresso_contrato do colaborador em historico_contratos (registro ativo)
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

      const dataContratacao = new Date(contrato.data_contratacao + 'T12:00:00Z')
      let criadas = 0

      for (const ciclo of ciclos || []) {
        // 3. Calcular data_vencimento = data_ingresso_contrato + dias_do_ciclo
        const proximaData = new Date(dataContratacao)
        proximaData.setUTCDate(proximaData.getUTCDate() + (ciclo.dias || 0))
        const proximaDataStr = proximaData.toISOString().split('T')[0]

        // 5. Garantir que avaliações duplicadas não sejam criadas para a mesma data e ciclo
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

        // 4. Criar avaliação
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
    } else {
      if (responseMessages.length === 0) {
        responseMessages.push('Nenhum ciclo selecionado para processar.')
      }
    }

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
