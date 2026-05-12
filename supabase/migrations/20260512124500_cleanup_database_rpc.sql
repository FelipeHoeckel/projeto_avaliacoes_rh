CREATE OR REPLACE FUNCTION public.cleanup_test_database()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  v_avaliacoes_count INT;
  v_historico_cargos_count INT;
  v_historico_setores_count INT;
  v_historico_contratos_count INT;
  v_colaboradores_count INT;
  v_result JSONB;
BEGIN
  -- Validate if the user is an Admin
  IF public.get_user_role(auth.uid()) != 'Admin' THEN
    RAISE EXCEPTION 'Acesso negado. Apenas administradores podem limpar o banco de dados.';
  END IF;

  -- Delete from dependent tables first and get the counts
  WITH deleted AS (DELETE FROM public.avaliacoes RETURNING 1) SELECT count(*) INTO v_avaliacoes_count FROM deleted;
  WITH deleted AS (DELETE FROM public.historico_cargos RETURNING 1) SELECT count(*) INTO v_historico_cargos_count FROM deleted;
  WITH deleted AS (DELETE FROM public.historico_setores RETURNING 1) SELECT count(*) INTO v_historico_setores_count FROM deleted;
  WITH deleted AS (DELETE FROM public.historico_contratos RETURNING 1) SELECT count(*) INTO v_historico_contratos_count FROM deleted;
  
  -- Finally, delete the collaborators (this will trigger ON DELETE CASCADE for remaining relations)
  WITH deleted AS (DELETE FROM public.colaboradores RETURNING 1) SELECT count(*) INTO v_colaboradores_count FROM deleted;

  v_result := jsonb_build_object(
    'avaliacoes', v_avaliacoes_count,
    'historico_ciclos', 0,
    'historico_cargos', v_historico_cargos_count,
    'historico_setores', v_historico_setores_count,
    'historico_contratos', v_historico_contratos_count,
    'colaboradores', v_colaboradores_count
  );

  RETURN v_result;
EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Erro ao limpar tabelas: %', SQLERRM;
END;
$function$;
