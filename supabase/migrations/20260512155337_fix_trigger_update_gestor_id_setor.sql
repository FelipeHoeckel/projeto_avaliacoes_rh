CREATE OR REPLACE FUNCTION public.trigger_update_gestor_id_setor()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  webhook_url text;
  body_json jsonb;
  headers_json jsonb;
  request_id bigint;
BEGIN
  IF NEW.status = 'Ativo' THEN
    webhook_url := coalesce(
      current_setting('supabase.url', true),
      current_setting('app.settings.supabase_url', true),
      'http://localhost:54321'
    ) || '/functions/v1/update-gestor-id-setor';
    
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
      RAISE NOTICE 'Falha ao chamar o webhook update-gestor-id-setor: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$function$;
