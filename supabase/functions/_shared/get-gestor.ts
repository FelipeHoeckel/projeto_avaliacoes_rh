export async function getGestorResponsavel(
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
          const { data: historicosPai } = await supabase
            .from('historico_setores')
            .select('colaborador_id')
            .eq('setor_id', setorAtual.setor_pai_id)
            .eq('status', 'Ativo')
            .order('created_at', { ascending: false })

          if (historicosPai && historicosPai.length > 0) {
            let foundManager = false
            for (const hist of historicosPai) {
              const { data: gestorPai } = await supabase
                .from('colaboradores')
                .select('id')
                .eq('id', hist.colaborador_id)
                .eq('eh_gestor', true)
                .eq('status', 'Ativo')
                .single()

              if (gestorPai) {
                gestorAtribuidoId = gestorPai.id
                foundManager = true
                break
              }
            }

            if (!foundManager) {
              errorMsg = 'Não há gestor ativo designado para o setor pai.'
            }
          } else {
            errorMsg = 'Não há gestor ativo designado para o setor pai.'
          }
        }
      }
    }
  }

  if (gestorAtribuidoId && gestorAtribuidoId === colaboradorId) {
    errorMsg = 'O gestor atribuído não pode ser o mesmo colaborador sendo avaliado.'
    gestorAtribuidoId = null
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
