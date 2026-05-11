DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'setores' AND column_name = 'gestor_id'
  ) THEN
    ALTER TABLE public.setores ADD COLUMN gestor_id UUID;
  END IF;
END $$;

ALTER TABLE public.setores DROP CONSTRAINT IF EXISTS setores_gestor_id_fkey;

ALTER TABLE public.setores 
  ADD CONSTRAINT setores_gestor_id_fkey 
  FOREIGN KEY (gestor_id) REFERENCES public.colaboradores(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.trigger_assign_gestor_to_setor_webhook()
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
    ) || '/functions/v1/assign-gestor-to-setor';
    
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
      RAISE NOTICE 'Falha ao chamar o webhook assign-gestor-to-setor: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_assign_gestor_to_setor ON public.historico_setores;
CREATE TRIGGER trg_assign_gestor_to_setor
  AFTER INSERT OR UPDATE ON public.historico_setores
  FOR EACH ROW EXECUTE FUNCTION public.trigger_assign_gestor_to_setor_webhook();
