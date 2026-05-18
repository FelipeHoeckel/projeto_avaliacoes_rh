CREATE OR REPLACE FUNCTION public.can_read_colaborador_as_evaluator(p_colab_id uuid, p_uid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  v_gestor_id uuid;
BEGIN
  -- Identifica o colaborador vinculado ao usuario logado ignorando RLS
  SELECT c.id INTO v_gestor_id 
  FROM public.colaboradores c
  JOIN public.usuarios u ON u.email = c.email
  WHERE u.id = p_uid
  LIMIT 1;

  IF v_gestor_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verifica se ele e o avaliador daquele colaborador
  IF EXISTS (SELECT 1 FROM public.avaliacoes WHERE colaborador_id = p_colab_id AND gestor_id = v_gestor_id) THEN
    RETURN true;
  END IF;

  -- Verifica se ele e o gestor do pdi daquele colaborador
  IF EXISTS (SELECT 1 FROM public.pdis WHERE colaborador_id = p_colab_id AND gestor_id = v_gestor_id) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$function$;

DROP POLICY IF EXISTS "authenticated_select_colaboradores" ON public.colaboradores;

CREATE POLICY "authenticated_select_colaboradores" ON public.colaboradores
  FOR SELECT TO authenticated
  USING (
    (((get_user_role(auth.uid()))::text = 'Admin'::text) 
    OR ((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying]))::text = 'todos'::text) 
    OR (((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying]))::text = 'especificos'::text) AND (id IN ( SELECT (jsonb_array_elements_text(get_combined_specific_users(auth.uid(), ARRAY['colaboradores'::character varying])))::uuid AS jsonb_array_elements_text))) 
    OR ((email)::text = (( SELECT usuarios.email FROM usuarios WHERE (usuarios.id = auth.uid())))::text) 
    OR (((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying]))::text = 'equipe'::text) AND (EXISTS ( SELECT 1 FROM historico_setores hs WHERE ((hs.colaborador_id = colaboradores.id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors))))))
    OR public.can_read_colaborador_as_evaluator(id, auth.uid())
    )
  );
