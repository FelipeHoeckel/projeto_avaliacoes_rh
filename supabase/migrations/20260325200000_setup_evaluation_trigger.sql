-- Enable pg_net extension to allow http requests from database triggers
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Add required columns to regras_ciclos to support structure and cycles logic
ALTER TABLE public.regras_ciclos ADD COLUMN IF NOT EXISTS tipo_estrutura VARCHAR DEFAULT 'Sequencial';
ALTER TABLE public.regras_ciclos ADD COLUMN IF NOT EXISTS ciclos_ids JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.regras_ciclos ADD COLUMN IF NOT EXISTS ordem_execucao JSONB DEFAULT '[]'::jsonb;

-- Ensure proximas_avaliacoes has the correct relationship to regra_id
ALTER TABLE public.proximas_avaliacoes ADD COLUMN IF NOT EXISTS regra_id UUID REFERENCES public.regras_ciclos(id) ON DELETE CASCADE;

-- Drop existing trigger before creating or replacing function to ensure safe update
DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;

-- Create function for the webhook that triggers the Edge Function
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
    'old_record', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE null END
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

-- Recreate trigger pointing to correct columns and function
CREATE TRIGGER on_historico_setores_change_eval
  AFTER INSERT OR UPDATE OF regra_ciclo_id, data_ingresso, status_ciclo ON public.historico_setores
  FOR EACH ROW
  WHEN (NEW.regra_ciclo_id IS NOT NULL)
  EXECUTE FUNCTION public.trigger_calculate_next_evaluation_webhook();
