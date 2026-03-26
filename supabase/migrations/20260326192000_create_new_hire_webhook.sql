-- Criação de um Webhook no banco de dados para disparar a Edge Function 'process-new-hire'

CREATE OR REPLACE FUNCTION public.trigger_process_new_hire_webhook()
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
  -- Apenas disparar ao inserir um registro com status 'Ativo'
  IF TG_OP = 'INSERT' AND NEW.status = 'Ativo' THEN
    webhook_url := coalesce(
      current_setting('supabase.url', true),
      current_setting('app.settings.supabase_url', true),
      'http://localhost:54321'
    ) || '/functions/v1/process-new-hire';
    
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
      'record', row_to_json(NEW)
    );

    BEGIN
      SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Failed to call process-new-hire webhook: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$$;

-- Removendo trigger caso já exista
DROP TRIGGER IF EXISTS on_historico_contratos_insert_process_hire ON public.historico_contratos;

-- Criação do trigger
CREATE TRIGGER on_historico_contratos_insert_process_hire
  AFTER INSERT ON public.historico_contratos
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_process_new_hire_webhook();
