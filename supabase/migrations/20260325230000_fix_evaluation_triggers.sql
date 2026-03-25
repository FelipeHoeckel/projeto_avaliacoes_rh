-- Drop the existing trigger to recreate it with the precise WHEN condition
DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;

-- Recreate trigger with the correct condition: only fire when status_ciclo is 'Ativo' and regra_ciclo_id is present
CREATE TRIGGER on_historico_setores_change_eval
  AFTER INSERT OR UPDATE OF regra_ciclo_id, data_ingresso, status_ciclo ON public.historico_setores
  FOR EACH ROW
  WHEN (NEW.status_ciclo = 'Ativo' AND NEW.regra_ciclo_id IS NOT NULL)
  EXECUTE FUNCTION public.trigger_calculate_next_evaluation_webhook();
