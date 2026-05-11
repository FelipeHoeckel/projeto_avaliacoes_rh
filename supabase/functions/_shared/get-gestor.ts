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
          return {
            gestorId: null,
            errorMsg:
              'Este gestor é responsável por um setor raiz. Não há gestor superior para realizar sua avaliação.',
          }
        } else {
          const { data: parentManagers } = await supabase
            .from('historico_setores')
            .select('colaborador_id')
            .eq('setor_id', setorAtual.setor_pai_id)
            .eq('status', 'Ativo')

          let foundManagerId = null

          if (parentManagers && parentManagers.length > 0) {
            for (const parentManager of parentManagers) {
              if (parentManager.colaborador_id === colaboradorId) {
                continue
              }

              const { data: managerInfo } = await supabase
                .from('colaboradores')
                .select('id, eh_gestor, status')
                .eq('id', parentManager.colaborador_id)
                .eq('eh_gestor', true)
                .eq('status', 'Ativo')
                .single()

              if (managerInfo) {
                foundManagerId = managerInfo.id
                break
              }
            }
          }

          if (foundManagerId) {
            return { gestorId: foundManagerId, errorMsg: null }
          } else {
            return { gestorId: null, errorMsg: 'Não há gestor ativo designado para o setor pai.' }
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
