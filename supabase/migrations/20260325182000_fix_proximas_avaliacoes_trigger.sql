-- Rename column if it was created with old schema name
DO $$
BEGIN
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='proximas_avaliacoes' AND column_name='ciclo_avaliacao_id') THEN
      ALTER TABLE public.proximas_avaliacoes RENAME COLUMN ciclo_avaliacao_id TO regra_id;
  END IF;
END $$;

-- Create the trigger function BEFORE the trigger
CREATE OR REPLACE FUNCTION public.trigger_calculate_next_evaluation_webhook()
RETURNS trigger AS $$
DECLARE
  webhook_url text;
  body_json jsonb;
  headers_json jsonb;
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
    'old_record', row_to_json(OLD)
  );

  BEGIN
    EXECUTE 'SELECT net.http_post(url := $1, body := $2, headers := $3)'
    USING webhook_url, body_json, headers_json;
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Failed to call webhook: %', SQLERRM;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop dependent policies/triggers before modifying table
DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;

-- Recreate trigger pointing to correct columns
CREATE TRIGGER on_historico_setores_change_eval
  AFTER INSERT OR UPDATE OF regra_ciclo_id, data_ingresso, status_ciclo ON public.historico_setores
  FOR EACH ROW EXECUTE FUNCTION public.trigger_calculate_next_evaluation_webhook();
