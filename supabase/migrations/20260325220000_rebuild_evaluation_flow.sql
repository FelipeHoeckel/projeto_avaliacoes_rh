-- Ensure tables have the correct columns and relations
ALTER TABLE public.proximas_avaliacoes
  ADD COLUMN IF NOT EXISTS regra_id UUID REFERENCES public.regras_ciclos(id) ON DELETE CASCADE;

ALTER TABLE public.agendamentos_recorrentes
  ADD COLUMN IF NOT EXISTS regra_ciclo_id UUID REFERENCES public.regras_ciclos(id) ON DELETE CASCADE;

ALTER TABLE public.agendamentos_recorrentes
  ADD COLUMN IF NOT EXISTS ciclo_nome VARCHAR;

-- Drop dependent triggers before recreating functions if necessary
DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;

-- Recreate function
CREATE OR REPLACE FUNCTION public.trigger_calculate_next_evaluation_webhook()
RETURNS trigger AS $$
DECLARE
  webhook_url text;
  body_json jsonb;
  headers_json jsonb;
  request_id bigint;
BEGIN
  webhook_url := coalesce(
    current_setting('supabase.url', true),
    current_setting('app.settings.supabase_url', true),
    'http://localhost:54321'
  ) || '/functions/v1/calculate-next-evaluation';
  
  headers_json := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer ' || coalesce(
      current_setting('supabase.service_role_key', true),
      current_setting('app.settings.service_role_key', true),
      'anon'
    )
  );

  body_json := jsonb_build_object(
    'type', TG_OP,
    'table', TG_TABLE_NAME,
    'record', row_to_json(NEW),
    'old_record', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE null END
  );

  BEGIN
    SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Failed to call webhook: %', SQLERRM;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
CREATE TRIGGER on_historico_setores_change_eval
  AFTER INSERT OR UPDATE OF regra_ciclo_id, data_ingresso, status_ciclo ON public.historico_setores
  FOR EACH ROW
  WHEN (NEW.regra_ciclo_id IS NOT NULL)
  EXECUTE FUNCTION public.trigger_calculate_next_evaluation_webhook();
