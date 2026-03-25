-- Rename column if it was created with old schema name
DO $$
BEGIN
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='proximas_avaliacoes' AND column_name='ciclo_avaliacao_id') THEN
      ALTER TABLE public.proximas_avaliacoes RENAME COLUMN ciclo_avaliacao_id TO regra_id;
  END IF;
END $$;

-- Drop dependent policies/triggers before modifying table
DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;

-- Recreate trigger pointing to correct columns
CREATE TRIGGER on_historico_setores_change_eval
  AFTER INSERT OR UPDATE OF regra_ciclo_id, data_ingresso, status_ciclo ON public.historico_setores
  FOR EACH ROW EXECUTE FUNCTION public.trigger_calculate_next_evaluation_webhook();

