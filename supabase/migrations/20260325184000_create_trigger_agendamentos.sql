-- Create the webhook trigger function for agendamentos
CREATE OR REPLACE FUNCTION public.trigger_create_recurrent_schedulings_webhook()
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
  ) || '/functions/v1/create-recurrent-schedulings';
  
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

-- Drop existing trigger if it exists to be idempotent
DROP TRIGGER IF EXISTS on_proximas_avaliacoes_insert ON public.proximas_avaliacoes;

-- Create the trigger on proximas_avaliacoes
CREATE TRIGGER on_proximas_avaliacoes_insert
  AFTER INSERT ON public.proximas_avaliacoes
  FOR EACH ROW EXECUTE FUNCTION public.trigger_create_recurrent_schedulings_webhook();
