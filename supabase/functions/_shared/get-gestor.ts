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
    // 1. Buscar em "historico_setores" o registro onde colaborador_id = colaboradorId E status = "Ativo"
    const { data: historicoAtual } = await supabase
      .from('historico_setores')
      .select('setor_id')
      .eq('colaborador_id', colaboradorId)
      .eq('status', 'Ativo')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (historicoAtual && historicoAtual.setor_id) {
      // 2. Obter o setor_id deste registro
      const setorId = historicoAtual.setor_id

      // 3. Buscar em "setores" o setor onde id = setor_id
      const { data: setorAtual } = await supabase
        .from('setores')
        .select('setor_pai_id')
        .eq('id', setorId)
        .single()

      if (setorAtual) {
        // 4. Obter o setor_pai_id deste setor
        const setorPaiId = setorAtual.setor_pai_id

        // 5. Se setor_pai_id é nulo (setor raiz)
        if (!setorPaiId) {
          errorMsg =
            'Este gestor é responsável por um setor raiz. Não há gestor superior para realizar sua avaliação.'
        } else {
          // 6. Se setor_pai_id existe:
          // a. Buscar em "historico_setores" o registro onde setor_id = setor_pai_id E status = "Ativo"
          const { data: historicosPai } = await supabase
            .from('historico_setores')
            .select('colaborador_id')
            .eq('setor_id', setorPaiId)
            .eq('status', 'Ativo')
            .order('created_at', { ascending: false })

          let foundManager = false

          if (historicosPai && historicosPai.length > 0) {
            for (const hp of historicosPai) {
              // b. Obter o colaborador_id deste registro
              const gestorPaiId = hp.colaborador_id

              // c. Buscar em "colaboradores" o colaborador onde id = colaborador_id E eh_gestor = true
              const { data: colaboradorGestor } = await supabase
                .from('colaboradores')
                .select('id')
                .eq('id', gestorPaiId)
                .eq('eh_gestor', true)
                .eq('status', 'Ativo')
                .single()

              if (colaboradorGestor && colaboradorGestor.id) {
                // 7. Validar que o gestor atribuído é diferente do colaborador sendo avaliado
                if (colaboradorGestor.id !== colaboradorId) {
                  // d. Se encontrar: obter o id deste colaborador e atribuir como "gestor_responsavel_id"
                  gestorAtribuidoId = colaboradorGestor.id
                  foundManager = true
                  break
                }
              }
            }
          }

          if (!foundManager) {
            // e. Se não encontrar: retornar erro 400
            errorMsg = 'Não há gestor ativo designado para o setor pai.'
          }
        }
      }
    }
  }

  // Lógica de fallback para não gestores, se não achou e não é gestor
  if (!colaboradorInfo?.eh_gestor && !gestorAtribuidoId && !errorMsg) {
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
        // Tenta achar o gestor ativo neste setor via historico_setores
        const { data: historicosAtual } = await supabase
          .from('historico_setores')
          .select('colaborador_id')
          .eq('setor_id', currentSetorId)
          .eq('status', 'Ativo')
          .order('created_at', { ascending: false })

        let managerFound = false

        if (historicosAtual && historicosAtual.length > 0) {
          for (const h of historicosAtual) {
            if (h.colaborador_id === colaboradorId) continue

            const { data: colab } = await supabase
              .from('colaboradores')
              .select('id')
              .eq('id', h.colaborador_id)
              .eq('eh_gestor', true)
              .eq('status', 'Ativo')
              .single()

            if (colab && colab.id) {
              gestorAtribuidoId = colab.id
              managerFound = true
              break
            }
          }
        }

        if (managerFound) {
          break
        }

        // Se não encontrou, tenta no setor pai
        const { data: setorInfo } = await supabase
          .from('setores')
          .select('setor_pai_id')
          .eq('id', currentSetorId)
          .single()

        if (setorInfo && setorInfo.setor_pai_id) {
          currentSetorId = setorInfo.setor_pai_id
        } else {
          break
        }
      }
    }
  }

  return { gestorId: gestorAtribuidoId, errorMsg }
}
