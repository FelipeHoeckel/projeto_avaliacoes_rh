DO $$
BEGIN

-- configuracoes
DROP POLICY IF EXISTS "Admins select configuracoes" ON public.configuracoes;
CREATE POLICY "Admins select configuracoes" ON public.configuracoes
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email')
  );

DROP POLICY IF EXISTS "Admins update configuracoes" ON public.configuracoes;
CREATE POLICY "Admins update configuracoes" ON public.configuracoes
  FOR UPDATE TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email')
  ) WITH CHECK (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email')
  );

DROP POLICY IF EXISTS "Admins insert configuracoes" ON public.configuracoes;
CREATE POLICY "Admins insert configuracoes" ON public.configuracoes
  FOR INSERT TO authenticated WITH CHECK (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email')
  );

-- permissoes_usuario
DROP POLICY IF EXISTS "Admins atualizam" ON public.permissoes_usuario;
CREATE POLICY "Admins atualizam" ON public.permissoes_usuario
  FOR UPDATE TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  ) WITH CHECK (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

DROP POLICY IF EXISTS "Admins deletam" ON public.permissoes_usuario;
CREATE POLICY "Admins deletam" ON public.permissoes_usuario
  FOR DELETE TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

DROP POLICY IF EXISTS "Admins inserem" ON public.permissoes_usuario;
CREATE POLICY "Admins inserem" ON public.permissoes_usuario
  FOR INSERT TO authenticated WITH CHECK (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

DROP POLICY IF EXISTS "Ver proprias permissoes ou ser admin" ON public.permissoes_usuario;
CREATE POLICY "Ver proprias permissoes ou ser admin" ON public.permissoes_usuario
  FOR SELECT TO authenticated USING (
    (usuario_id = auth.uid()) OR (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

-- permissoes_grupo
DROP POLICY IF EXISTS "Admins manage permissoes_grupo" ON public.permissoes_grupo;
CREATE POLICY "Admins manage permissoes_grupo" ON public.permissoes_grupo
  FOR ALL TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  ) WITH CHECK (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

DROP POLICY IF EXISTS "Users read own group perms" ON public.permissoes_grupo;
CREATE POLICY "Users read own group perms" ON public.permissoes_grupo
  FOR SELECT TO authenticated USING (
    (grupo_id IN (SELECT grupo_id FROM public.usuarios WHERE id = auth.uid())) OR (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

-- grupos_permissao
DROP POLICY IF EXISTS "Admins manage grupos" ON public.grupos_permissao;
CREATE POLICY "Admins manage grupos" ON public.grupos_permissao
  FOR ALL TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  ) WITH CHECK (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

DROP POLICY IF EXISTS "Users read own group" ON public.grupos_permissao;
CREATE POLICY "Users read own group" ON public.grupos_permissao
  FOR SELECT TO authenticated USING (
    (id IN (SELECT grupo_id FROM public.usuarios WHERE id = auth.uid())) OR (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes')
  );

-- audit_log
DROP POLICY IF EXISTS "Allow authenticated users to read audit_log" ON public.audit_log;
CREATE POLICY "Allow authenticated users to read audit_log" ON public.audit_log
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'auditoria')
  );

-- usuarios
DROP POLICY IF EXISTS "Allow authenticated to update usuarios" ON public.usuarios;
CREATE POLICY "Allow authenticated to update usuarios" ON public.usuarios
  FOR UPDATE TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'usuarios') OR (id = auth.uid())
  ) WITH CHECK (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'usuarios') OR (id = auth.uid())
  );

DROP POLICY IF EXISTS "Allow authenticated to delete usuarios" ON public.usuarios;
CREATE POLICY "Allow authenticated to delete usuarios" ON public.usuarios
  FOR DELETE TO authenticated USING (
    (get_user_role(auth.uid())::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'usuarios')
  );

END $$;
