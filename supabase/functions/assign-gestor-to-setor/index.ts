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

    const type = payload.type || 'INSERT'
    const table = payload.table || 'historico_setores'
    const record = payload.record || payload
    const old_record = payload.old_record || null

    if (!record || !record.colaborador_id || !record.setor_id) {
      return new Response(
        JSON.stringify({ error: 'Campos obrigatórios ausentes no corpo da requisição.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 1. Log
    console.log(
      `Iniciando assign-gestor-to-setor com type=${type} setor_id=${record.setor_id} colaborador_id=${record.colaborador_id}`,
    )

    // 2. Se record.status != "Ativo"
    if (record.status !== 'Ativo') {
      console.log('Registro não está ativo, ignorando')
      return new Response(
        JSON.stringify({ data: { message: 'Registro não está ativo, ignorando' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 3. Buscar colaborador
    const { data: colaborador, error: fetchError } = await supabase
      .from('colaboradores')
      .select('id, eh_gestor, status')
      .eq('id', record.colaborador_id)
      .single()

    if (fetchError || !colaborador) {
      return new Response(JSON.stringify({ error: 'Colaborador não encontrado.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 4. Log
    console.log(
      `Colaborador encontrado: eh_gestor=${colaborador.eh_gestor} status=${colaborador.status}`,
    )

    let returnedMessage = 'Operação processada.'

    // 5. Se colaborador.status != "Ativo"
    if (colaborador.status !== 'Ativo') {
      console.log('Colaborador não está ativo, ignorando')
      returnedMessage = 'Colaborador não está ativo, ignorando'
    }
    // 6. Se colaborador.eh_gestor = false
    else if (!colaborador.eh_gestor) {
      console.log('Colaborador não é gestor, ignorando')
      returnedMessage = 'Colaborador não é gestor, ignorando'
    }
    // 7. Se colaborador.eh_gestor = true E colaborador.status = "Ativo"
    else if (colaborador.eh_gestor && colaborador.status === 'Ativo') {
      console.log('Colaborador é gestor e está ativo, atribuindo gestor_id ao setor')
      const { error: updateError } = await supabase
        .from('setores')
        .update({ gestor_id: record.colaborador_id })
        .eq('id', record.setor_id)

      if (updateError) {
        console.error('Erro ao atualizar gestor_id no setor:', updateError)
        throw new Error('Falha ao atualizar o setor com o novo gestor.')
      }

      console.log(
        `gestor_id atualizado com sucesso para setor_id=${record.setor_id} gestor_id=${record.colaborador_id}`,
      )
      returnedMessage = 'Gestor atribuído ao setor com sucesso.'
    }

    // 8. Se UPDATE e old_record.colaborador_id != record.colaborador_id
    if (type === 'UPDATE' && old_record && old_record.colaborador_id !== record.colaborador_id) {
      console.log('Colaborador foi alterado, verificando se anterior era gestor')
      const { data: oldColaborador } = await supabase
        .from('colaboradores')
        .select('id, eh_gestor, status')
        .eq('id', old_record.colaborador_id)
        .single()

      if (
        oldColaborador &&
        oldColaborador.eh_gestor === true &&
        oldColaborador.status === 'Ativo'
      ) {
        // Se o novo colaborador também é um gestor ativo, já atualizamos no passo 7, então não apagamos.
        // Só apagamos se o novo não substituiu o gestor.
        if (!(colaborador.eh_gestor && colaborador.status === 'Ativo')) {
          console.log('Colaborador anterior era gestor ativo, removendo gestor_id do setor')
          await supabase.from('setores').update({ gestor_id: null }).eq('id', record.setor_id)
          console.log('gestor_id removido do setor')
        }
      }
    }

    // Retorna mensagem apenas no final para garantir que o passo 8 sempre rode se aplicável
    return new Response(JSON.stringify({ data: { message: returnedMessage } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('Erro na função assign-gestor-to-setor:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
