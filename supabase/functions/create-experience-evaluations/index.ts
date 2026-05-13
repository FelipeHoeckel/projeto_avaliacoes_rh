import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

async function getGestorResponsavel(
  supabase: any,
  colaboradorId: string,
): Promise<{ gestorId: string | null; errorMsg: string | null }> {
  let gestorAtribuidoId = null
  let errorMsg = null

  const { data: colaboradorInfo } = await supabase
    .from('colaboradores')
    .select('eh_gestor')
    .eq('id', colaboradorId)
    .single()

  if (colaboradorInfo?.eh_gestor) {
    const { data: historicoAtual } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', colaboradorId)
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
            .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
            .eq('setor_id', setorAtual.setor_pai_id)
            .eq('status', 'Ativo')
            .eq('colaboradores.eh_gestor', true)
            .eq('colaboradores.status', 'Ativo')
            .limit(1)

          if (parentManagers && parentManagers.length > 0) {
            gestorAtribuidoId = parentManagers[0].colaborador_id
          } else {
            errorMsg = 'Não há gestor ativo designado para o setor pai.'
          }
        }
      }
    }
  }

  if (!gestorAtribuidoId && !errorMsg) {
    const { data: setorAtivo } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', colaboradorId)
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
          if (setorInfo.gestor_id && setorInfo.gestor_id !== colaboradorId) {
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

  return { gestorId: gestorAtribuidoId, errorMsg }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const payload = await req.json()
    const { record } = payload

    if (!record || !record.colaborador_id || !record.data_ingresso) {
      return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (
      !record.necessita_experiencia ||
      !record.ciclos_experiencia_ids ||
      record.ciclos_experiencia_ids.length === 0
    ) {
      return new Response(
        JSON.stringify({
          data: { message: 'Não necessita experiência ou nenhum ciclo selecionado.' },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { gestorId: gestor_id } = await getGestorResponsavel(supabase, record.colaborador_id)

    const { data: ciclos, error: ciclosError } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .in('id', record.ciclos_experiencia_ids)
      .eq('tipo', 'Experiência')
      .eq('status', 'Ativo')

    if (ciclosError) throw ciclosError

    let criadas = 0

    if (ciclos && ciclos.length > 0) {
      for (const ciclo of ciclos) {
        const dias_ciclo = ciclo.dias || 0
        const dataBase = new Date(record.data_ingresso + 'T12:00:00Z')
        dataBase.setUTCDate(dataBase.getUTCDate() + dias_ciclo)
        const data_vencimento = dataBase.toISOString().split('T')[0]

        const { data: existingEval, error: errExisting } = await supabase
          .from('avaliacoes')
          .select('id')
          .eq('colaborador_id', record.colaborador_id)
          .eq('data_vencimento', data_vencimento)
          .limit(1)

        if (errExisting) throw errExisting

        if (existingEval && existingEval.length > 0) {
          continue
        }

        const { error: insertError } = await supabase.from('avaliacoes').insert({
          colaborador_id: record.colaborador_id,
          gestor_id: gestor_id,
          ciclo: ciclo.nome,
          data_limite: data_vencimento,
          data_vencimento: data_vencimento,
          status: 'Pendente',
          ciclo_recorrente: false,
          tipo_ciclo: 'Experiência',
          created_at: new Date().toISOString(),
        })

        if (!insertError) {
          criadas++
        }
      }
    }

    return new Response(JSON.stringify({ data: { message: 'Concluído.', criadas } }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
