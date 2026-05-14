DO $$
BEGIN
  -- Fix get_user_accessible_sectors
  CREATE OR REPLACE FUNCTION public.get_user_accessible_sectors(p_uid uuid)
   RETURNS SETOF uuid
   LANGUAGE plpgsql
   STABLE SECURITY DEFINER
  AS $$
  DECLARE
      v_user_email VARCHAR;
      v_colab_id UUID;
  BEGIN
      SELECT email INTO v_user_email FROM public.usuarios WHERE id = p_uid;
      SELECT id INTO v_colab_id FROM public.colaboradores WHERE email = v_user_email LIMIT 1;

      -- Sector the user belongs to
      IF v_colab_id IS NOT NULL THEN
          RETURN QUERY SELECT setor_id FROM public.historico_setores WHERE colaborador_id = v_colab_id AND status = 'Ativo';
      END IF;

      -- Sectors the user manages
      IF v_colab_id IS NOT NULL THEN
          RETURN QUERY SELECT id FROM public.setores WHERE gestor_id = v_colab_id;
      END IF;

      -- Sectors granted explicitly
      RETURN QUERY SELECT setor_id FROM public.permissoes_usuario WHERE usuario_id = p_uid AND setor_id IS NOT NULL AND permissao = true;
  END;
  $$;

  -- Add RLS to colaboradores
  DROP POLICY IF EXISTS "authenticated_select_colaboradores" ON public.colaboradores;
  CREATE POLICY "authenticated_select_colaboradores" ON public.colaboradores
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid()) = 'Admin') OR
    has_feature_permission(auth.uid(), 'colaboradores') OR
    (email = (SELECT email FROM public.usuarios WHERE id = auth.uid())) OR
    EXISTS (
      SELECT 1 FROM public.historico_setores hs 
      WHERE hs.colaborador_id = id AND hs.status = 'Ativo' 
      AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid()))
    )
  );

  -- Add RLS to avaliacoes
  DROP POLICY IF EXISTS "Allow authenticated users to read avaliacoes" ON public.avaliacoes;
  CREATE POLICY "Allow authenticated users to read avaliacoes" ON public.avaliacoes
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid()) = 'Admin') OR
    has_feature_permission(auth.uid(), 'avaliacoes') OR
    (colaborador_id IN (SELECT c.id FROM public.colaboradores c WHERE c.email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))) OR
    (gestor_id IN (SELECT c.id FROM public.colaboradores c WHERE c.email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))) OR
    EXISTS (
      SELECT 1 FROM public.historico_setores hs 
      WHERE hs.colaborador_id = avaliacoes.colaborador_id AND hs.status = 'Ativo' 
      AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid()))
    )
  );

  -- Add RLS to pdis
  DROP POLICY IF EXISTS "rls_pdis_select" ON public.pdis;
  CREATE POLICY "rls_pdis_select" ON public.pdis
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid()) = 'Admin') OR
    has_feature_permission(auth.uid(), 'pdi') OR
    (colaborador_id IN (SELECT c.id FROM public.colaboradores c WHERE c.email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))) OR
    (gestor_id IN (SELECT c.id FROM public.colaboradores c WHERE c.email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))) OR
    EXISTS (
      SELECT 1 FROM public.historico_setores hs 
      WHERE hs.colaborador_id = pdis.colaborador_id AND hs.status = 'Ativo' 
      AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid()))
    )
  );

  -- Agendamentos Recorrentes
  DROP POLICY IF EXISTS "Allow authenticated users to read agendamentos_recorrentes" ON public.agendamentos_recorrentes;
  CREATE POLICY "Allow authenticated users to read agendamentos_recorrentes" ON public.agendamentos_recorrentes
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid()) = 'Admin') OR
    has_feature_permission(auth.uid(), 'avaliacoes') OR
    (colaborador_id IN (SELECT c.id FROM public.colaboradores c WHERE c.email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))) OR
    EXISTS (
      SELECT 1 FROM public.historico_setores hs 
      WHERE hs.colaborador_id = agendamentos_recorrentes.colaborador_id AND hs.status = 'Ativo' 
      AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid()))
    )
  );
END $$;
