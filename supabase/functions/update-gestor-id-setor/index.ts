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

    const type = payload.type
    const table = payload.table
    const record = payload.record
    const old_record = payload.old_record || null

    if (!type || !table || !record || !record.id) {
      return new Response(
        JSON.stringify({ error: 'Campos obrigatórios ausentes no corpo da requisição.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 1. Log: Iniciando update-gestor-id-setor com type=...
    console.log(
      `Iniciando update-gestor-id-setor com type=${type} colaborador_id=${record.id} eh_gestor=${record.eh_gestor}`,
    )

    // 5. Se UPDATE e old_record.eh_gestor = true E record.eh_gestor = false:
    if (
      type === 'UPDATE' &&
      old_record &&
      old_record.eh_gestor === true &&
      record.eh_gestor === false
    ) {
      console.log('Colaborador deixou de ser gestor, removendo gestor_id dos setores')

      const { data: setores, error: setoresErr } = await supabase
        .from('setores')
        .select('id')
        .eq('gestor_id', record.id)

      if (!setoresErr && setores && setores.length > 0) {
        for (const s of setores) {
          console.log(`Removendo gestor_id do setor_id=${s.id}`)
          await supabase.from('setores').update({ gestor_id: null }).eq('id', s.id)
        }
        console.log('gestor_id removido de todos os setores')
      }

      return new Response(
        JSON.stringify({
          data: { message: 'gestor_id removido de todos os setores (se aplicável)' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 2. Se record.status != "Ativo"
    if (record.status !== 'Ativo') {
      console.log('Colaborador não está ativo, ignorando')
      return new Response(
        JSON.stringify({ data: { message: 'Colaborador não está ativo, ignorando' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 3. Se record.eh_gestor = false
    if (record.eh_gestor === false) {
      console.log('Colaborador não é gestor, ignorando')
      return new Response(
        JSON.stringify({ data: { message: 'Colaborador não é gestor, ignorando' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    // 4. Se record.eh_gestor = true E record.status = "Ativo"
    if (record.eh_gestor === true && record.status === 'Ativo') {
      console.log('Colaborador é gestor e está ativo, buscando setor vinculado')

      const { data: setorAtivo, error: setorErr } = await supabase
        .from('historico_setores')
        .select('setor_id')
        .eq('colaborador_id', record.id)
        .eq('status', 'Ativo')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (setorErr || !setorAtivo) {
        console.log('Nenhum setor ativo encontrado para o colaborador, ignorando')
        return new Response(
          JSON.stringify({
            data: { message: 'Nenhum setor ativo encontrado para o colaborador, ignorando' },
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }

      console.log(`Setor encontrado: setor_id=${setorAtivo.setor_id}`)

      const { error: updateErr } = await supabase
        .from('setores')
        .update({ gestor_id: record.id })
        .eq('id', setorAtivo.setor_id)

      if (updateErr) {
        throw new Error(`Erro ao atualizar a tabela setores: ${updateErr.message}`)
      }

      console.log(
        `gestor_id atualizado com sucesso para setor_id=${setorAtivo.setor_id} gestor_id=${record.id}`,
      )

      return new Response(
        JSON.stringify({ data: { message: 'gestor_id atualizado com sucesso' } }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    return new Response(JSON.stringify({ data: { message: 'Nenhuma ação realizada' } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('Erro na função update-gestor-id-setor:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Ocorreu um erro interno no servidor.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
