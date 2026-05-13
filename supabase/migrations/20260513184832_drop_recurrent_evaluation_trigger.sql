-- Remove o gatilho que cria avaliações recorrentes imediatamente após a conclusão,
-- pois a recorrência deve ser gerenciada pelas Edge Functions (cron) e não de forma síncrona
DROP TRIGGER IF EXISTS trg_recurrent_evaluation ON public.avaliacoes;

-- Remove a função do gatilho
DROP FUNCTION IF EXISTS public.handle_recurrent_evaluation();

-- Limpeza de registros indevidos gerados pelo trigger antigo
-- Remove avaliações pendentes recorrentes que foram geradas indevidamente no exato momento da conclusão de outra
DO $$
BEGIN
  DELETE FROM public.avaliacoes a
  WHERE a.status = 'Pendente'
    AND a.ciclo_recorrente = true
    AND a.tipo_ciclo = 'Recorrente'
    AND EXISTS (
      -- Verifica se existe uma avaliação recém-concluída para o mesmo colaborador e ciclo
      -- que disparou o trigger (criando o novo registro quase no mesmo segundo)
      SELECT 1 FROM public.avaliacoes a2
      WHERE a2.colaborador_id = a.colaborador_id
        AND a2.ciclo = a.ciclo
        AND a2.status = 'Concluído'
        AND a2.data_ultima_edicao >= a.created_at - interval '1 minute'
    );
END $$;
