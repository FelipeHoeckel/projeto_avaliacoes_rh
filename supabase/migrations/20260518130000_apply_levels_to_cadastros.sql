-- COLABORADORES
DROP POLICY IF EXISTS "authenticated_select_colaboradores" ON public.colaboradores;
CREATE POLICY "authenticated_select_colaboradores" ON public.colaboradores
  FOR SELECT TO authenticated
  USING (
    (get_user_role(auth.uid())::text = 'Admin'::text)
    OR (get_max_access_level(auth.uid(), ARRAY['colaboradores']::character varying[])::text = 'todos'::text)
    OR (get_max_access_level(auth.uid(), ARRAY['colaboradores']::character varying[])::text = 'especificos'::text AND id IN (SELECT jsonb_array_elements_text(get_combined_specific_users(auth.uid(), ARRAY['colaboradores']::character varying[]))::uuid))
    OR (email::text = (SELECT usuarios.email FROM usuarios WHERE usuarios.id = auth.uid())::text)
    OR (get_max_access_level(auth.uid(), ARRAY['colaboradores']::character varying[])::text = 'equipe'::text AND EXISTS (
      SELECT 1 FROM historico_setores hs 
      WHERE hs.colaborador_id = colaboradores.id 
      AND hs.status = 'Ativo' 
      AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid()))
    ))
  );

-- SETORES
DROP POLICY IF EXISTS "rls_setores_select" ON public.setores;
CREATE POLICY "rls_setores_select" ON public.setores
  FOR SELECT TO authenticated
  USING (
    (get_user_role(auth.uid())::text = 'Admin'::text)
    OR (get_max_access_level(auth.uid(), ARRAY['setores']::character varying[])::text = 'todos'::text)
    OR (get_max_access_level(auth.uid(), ARRAY['setores']::character varying[])::text = 'equipe'::text AND id IN (SELECT get_user_accessible_sectors(auth.uid())))
    OR (get_max_access_level(auth.uid(), ARRAY['setores']::character varying[])::text = 'proprio'::text AND id IN (SELECT get_user_accessible_sectors(auth.uid())))
    OR has_feature_permission(auth.uid(), 'colaboradores'::character varying)
    OR has_feature_permission(auth.uid(), 'avaliacoes'::character varying)
    OR id IN (SELECT get_user_accessible_sectors(auth.uid()))
  );

-- DESCRITIVOS_FUNCAO
DROP POLICY IF EXISTS "rls_descritivos_select" ON public.descritivos_funcao;
CREATE POLICY "rls_descritivos_select" ON public.descritivos_funcao
  FOR SELECT TO authenticated
  USING (
    (get_user_role(auth.uid())::text = 'Admin'::text)
    OR (get_max_access_level(auth.uid(), ARRAY['descritivos']::character varying[])::text = 'todos'::text)
    OR (get_max_access_level(auth.uid(), ARRAY['descritivos']::character varying[])::text = 'equipe'::text AND id IN (
      SELECT hc.descritivo_funcao_id FROM historico_cargos hc
      JOIN historico_setores hs ON hs.colaborador_id = hc.colaborador_id
      WHERE hc.status = 'Ativo' AND hs.status = 'Ativo' AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid()))
    ))
    OR has_feature_permission(auth.uid(), 'colaboradores'::character varying)
  );
