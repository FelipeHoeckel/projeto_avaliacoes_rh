DO $$
BEGIN
  -- 1. Create function to allow a user to read their evaluators
  CREATE OR REPLACE FUNCTION public.can_read_colaborador_as_evaluated(p_colab_id uuid, p_uid uuid)
  RETURNS boolean
  LANGUAGE plpgsql
  SECURITY DEFINER
  AS $func$
  DECLARE
    v_my_colab_id uuid;
  BEGIN
    SELECT c.id INTO v_my_colab_id 
    FROM public.colaboradores c
    JOIN public.usuarios u ON u.email = c.email
    WHERE u.id = p_uid
    LIMIT 1;

    IF v_my_colab_id IS NULL THEN
      RETURN false;
    END IF;

    -- Avaliador direto em alguma avaliação
    IF EXISTS (SELECT 1 FROM public.avaliacoes WHERE colaborador_id = v_my_colab_id AND gestor_id = p_colab_id) THEN
      RETURN true;
    END IF;

    -- Avaliador direto em algum PDI
    IF EXISTS (SELECT 1 FROM public.pdis WHERE colaborador_id = v_my_colab_id AND gestor_id = p_colab_id) THEN
      RETURN true;
    END IF;

    -- Gestor do setor ativo do colaborador
    IF EXISTS (
      SELECT 1 
      FROM public.historico_setores hs
      JOIN public.setores s ON s.id = hs.setor_id
      WHERE hs.colaborador_id = v_my_colab_id AND hs.status = 'Ativo' AND s.gestor_id = p_colab_id
    ) THEN
      RETURN true;
    END IF;

    -- Gestor do setor pai do setor ativo do colaborador
    IF EXISTS (
      SELECT 1 
      FROM public.historico_setores hs
      JOIN public.setores s ON s.id = hs.setor_id
      JOIN public.setores sp ON sp.id = s.setor_pai_id
      WHERE hs.colaborador_id = v_my_colab_id AND hs.status = 'Ativo' AND sp.gestor_id = p_colab_id
    ) THEN
      RETURN true;
    END IF;

    RETURN false;
  END;
  $func$;

  -- 2. Drop existing policy
  DROP POLICY IF EXISTS "authenticated_select_colaboradores" ON public.colaboradores;

  -- 3. Recreate policy with new condition allowing the evaluated user to read their evaluator's basic data
  CREATE POLICY "authenticated_select_colaboradores" ON public.colaboradores
    FOR SELECT TO authenticated
    USING (
      (((get_user_role(auth.uid()))::text = 'Admin'::text) OR ((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'todos'::text) OR (((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'especificos'::text) AND (id IN ( SELECT (jsonb_array_elements_text(get_combined_specific_users(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying])))::uuid AS jsonb_array_elements_text))) OR ((email)::text = (( SELECT usuarios.email    FROM usuarios   WHERE (usuarios.id = auth.uid())))::text) OR (((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'equipe'::text) AND (EXISTS ( SELECT 1    FROM historico_setores hs   WHERE ((hs.colaborador_id = colaboradores.id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors)))))) OR can_read_colaborador_as_evaluator(id, auth.uid()) OR can_read_colaborador_as_evaluated(id, auth.uid()))
    );

END $$;
