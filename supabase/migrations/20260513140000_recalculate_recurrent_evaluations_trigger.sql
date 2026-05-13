-- Habilitar a extensão pg_net caso não exista para realizar requisições HTTP
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.trigger_recalculate_recurrent_evaluations_webhook()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  webhook_url text;
  body_json jsonb;
  headers_json jsonb;
  request_id bigint;
BEGIN
  IF NEW.tipo = 'Recorrente' AND NEW.dias IS DISTINCT FROM OLD.dias THEN
    webhook_url := coalesce(
      current_setting('supabase.url', true),
      current_setting('app.settings.supabase_url', true),
      'http://localhost:54321'
    ) || '/functions/v1/recalculate-recurrent-evaluations';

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
      'old_record', row_to_json(OLD)
    );

    BEGIN
      SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Falha ao chamar o webhook recalculate-recurrent-evaluations: %', SQLERRM;
    END;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_recalculate_recurrent_evals ON public.ciclos_avaliacao;
CREATE TRIGGER trg_recalculate_recurrent_evals
  AFTER UPDATE ON public.ciclos_avaliacao
  FOR EACH ROW EXECUTE FUNCTION public.trigger_recalculate_recurrent_evaluations_webhook();
