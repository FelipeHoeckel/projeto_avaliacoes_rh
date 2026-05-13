export async function getGestorResponsavel(
  supabase: any,
  colaboradorId: string,
): Promise<{ gestorId: string | null; errorMsg: string | null }> {
  let gestorAtribuidoId = null
  let errorMsg = null

  const { data: colaboradorInfo } = await supabase
    .from('colaboradores')
    .select('eh_gestor, status')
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
          const { data: parentSetor } = await supabase
            .from('setores')
            .select('gestor_id')
            .eq('id', setorAtual.setor_pai_id)
            .single()

          if (parentSetor && parentSetor.gestor_id) {
            const { data: isGestorActive } = await supabase
              .from('colaboradores')
              .select('id')
              .eq('id', parentSetor.gestor_id)
              .eq('eh_gestor', true)
              .eq('status', 'Ativo')
              .maybeSingle()

            if (isGestorActive) {
              gestorAtribuidoId = parentSetor.gestor_id
            }
          }

          if (!gestorAtribuidoId) {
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
  } else {
    const { data: setorAtivo } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', colaboradorId)
      .eq('status', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (setorAtivo && setorAtivo.setor_id) {
      const { data: setorInfo } = await supabase
        .from('setores')
        .select('gestor_id')
        .eq('id', setorAtivo.setor_id)
        .single()

      if (setorInfo && setorInfo.gestor_id) {
        const { data: isGestorActive } = await supabase
          .from('colaboradores')
          .select('id')
          .eq('id', setorInfo.gestor_id)
          .eq('eh_gestor', true)
          .eq('status', 'Ativo')
          .maybeSingle()

        if (isGestorActive) {
          gestorAtribuidoId = setorInfo.gestor_id
        }
      }

      if (!gestorAtribuidoId) {
        const { data: sectorManagers } = await supabase
          .from('historico_setores')
          .select('colaborador_id, colaboradores!inner(eh_gestor, status)')
          .eq('setor_id', setorAtivo.setor_id)
          .eq('status', 'Ativo')
          .eq('colaboradores.eh_gestor', true)
          .eq('colaboradores.status', 'Ativo')
          .limit(1)

        if (sectorManagers && sectorManagers.length > 0) {
          gestorAtribuidoId = sectorManagers[0].colaborador_id
        }
      }
    }
  }

  return { gestorId: gestorAtribuidoId, errorMsg }
}
