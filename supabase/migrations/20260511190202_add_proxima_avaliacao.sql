DO $$
BEGIN
  -- Adiciona a coluna proxima_avaliacao se não existir
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'colaboradores' 
    AND column_name = 'proxima_avaliacao'
  ) THEN
    ALTER TABLE public.colaboradores ADD COLUMN proxima_avaliacao DATE;
  END IF;
END $$;

-- Criação do trigger webhook para avaliacoes
CREATE OR REPLACE FUNCTION public.trigger_update_proxima_avaliacao_webhook()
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
  ) || '/functions/v1/update-proxima-avaliacao';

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
    RAISE NOTICE 'Falha ao chamar o webhook update-proxima-avaliacao: %', SQLERRM;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Remove triggers antigos se existirem
DROP TRIGGER IF EXISTS trg_update_proxima_avaliacao_insert ON public.avaliacoes;
DROP TRIGGER IF EXISTS trg_update_proxima_avaliacao_update ON public.avaliacoes;

-- Trigger para INSERT
CREATE TRIGGER trg_update_proxima_avaliacao_insert
  AFTER INSERT ON public.avaliacoes
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_update_proxima_avaliacao_webhook();

-- Trigger para UPDATE
CREATE TRIGGER trg_update_proxima_avaliacao_update
  AFTER UPDATE OF status, data_vencimento ON public.avaliacoes
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status OR OLD.data_vencimento IS DISTINCT FROM NEW.data_vencimento)
  EXECUTE FUNCTION public.trigger_update_proxima_avaliacao_webhook();

-- Agendamento diário com pg_cron
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    -- Ignorar erro caso não exista o job
    BEGIN
      PERFORM cron.unschedule('daily_update_proxima_avaliacao');
    EXCEPTION WHEN OTHERS THEN
      -- job não existe, prosseguir
    END;

    PERFORM cron.schedule(
      'daily_update_proxima_avaliacao',
      '0 0 * * *',
      'SELECT net.http_post(
          url := coalesce(current_setting(''supabase.url'', true), current_setting(''app.settings.supabase_url'', true), ''http://localhost:54321'') || ''/functions/v1/update-proxima-avaliacao'',
          headers := jsonb_build_object(
            ''Content-Type'', ''application/json'',
            ''Authorization'', ''Bearer '' || coalesce(current_setting(''supabase.service_role_key'', true), current_setting(''app.settings.service_role_key'', true), ''anon'')
          ),
          body := ''{"cron": true}''::jsonb
        );'
    );
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Falha ao configurar cron job: %', SQLERRM;
END $$;
