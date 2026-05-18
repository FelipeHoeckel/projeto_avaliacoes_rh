DO $$
BEGIN
  -- 1. Drop existing policy for colaboradores
  DROP POLICY IF EXISTS "authenticated_select_colaboradores" ON public.colaboradores;

  -- 2. Create updated policy including avaliacoes, pdi, pdc in access level checks
  CREATE POLICY "authenticated_select_colaboradores" ON public.colaboradores
  FOR SELECT TO authenticated
  USING (
    ((public.get_user_role(auth.uid()))::text = 'Admin'::text) OR 
    ((public.get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'todos'::text) OR 
    (((public.get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'especificos'::text) AND (id IN ( SELECT (jsonb_array_elements_text(public.get_combined_specific_users(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying])))::uuid AS jsonb_array_elements_text))) OR 
    ((email)::text = (( SELECT usuarios.email FROM public.usuarios WHERE (usuarios.id = auth.uid())))::text) OR 
    (((public.get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'equipe'::text) AND (EXISTS ( SELECT 1 FROM public.historico_setores hs WHERE ((hs.colaborador_id = colaboradores.id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT public.get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors)))))) OR 
    public.can_read_colaborador_as_evaluator(id, auth.uid())
  );

  -- 3. Update the read avaliacoes policy to ensure gestores can always see the evaluations they are assigned to
  DROP POLICY IF EXISTS "Allow authenticated users to read avaliacoes" ON public.avaliacoes;

  CREATE POLICY "Allow authenticated users to read avaliacoes" ON public.avaliacoes
  FOR SELECT TO authenticated
  USING (
    ((public.get_user_role(auth.uid()))::text = 'Admin'::text) 
    OR 
    (colaborador_id IN ( SELECT c.id FROM public.colaboradores c WHERE ((c.email)::text = (( SELECT usuarios.email FROM public.usuarios WHERE (usuarios.id = auth.uid())))::text))) 
    OR 
    (gestor_id IN ( SELECT c.id FROM public.colaboradores c WHERE ((c.email)::text = (( SELECT usuarios.email FROM public.usuarios WHERE (usuarios.id = auth.uid())))::text))) 
    OR 
    ((public.get_max_access_level(auth.uid(), (ARRAY['avaliacoes'::text, 'pdc'::text])::character varying[]))::text = 'todos'::text) 
    OR 
    (((public.get_max_access_level(auth.uid(), (ARRAY['avaliacoes'::text, 'pdc'::text])::character varying[]))::text = 'especificos'::text) AND (colaborador_id IN ( SELECT (jsonb_array_elements_text(public.get_combined_specific_users(auth.uid(), (ARRAY['avaliacoes'::text, 'pdc'::text])::character varying[])))::uuid AS jsonb_array_elements_text))) 
    OR 
    (((public.get_max_access_level(auth.uid(), (ARRAY['avaliacoes'::text, 'pdc'::text])::character varying[]))::text = 'equipe'::text) AND (EXISTS ( SELECT 1 FROM public.historico_setores hs WHERE ((hs.colaborador_id = avaliacoes.colaborador_id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT public.get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors))))))
  );

END $$;
