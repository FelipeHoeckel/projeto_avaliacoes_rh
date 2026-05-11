-- Habilitar a extensão pg_net caso não exista para realizar requisições HTTP
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Adicionar a coluna proxima_recorrencia às tabelas de histórico
ALTER TABLE public.historico_setores ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE;
ALTER TABLE public.historico_cargos ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE;

-- Criar a função de gatilho para o webhook
CREATE OR REPLACE FUNCTION public.trigger_create_recurrent_evaluations_webhook()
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
  -- Dispara apenas quando o status for 'Ativo' e se for uma inserção ou se dados relevantes (status, data_ingresso) sofrerem alteração.
  -- Isso evita loops infinitos quando a própria Edge Function atualiza a coluna `proxima_recorrencia`.
  IF NEW.status = 'Ativo' THEN
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND (OLD.status <> 'Ativo' OR OLD.data_ingresso IS DISTINCT FROM NEW.data_ingresso)) THEN
      
      webhook_url := coalesce(
        current_setting('supabase.url', true),
        current_setting('app.settings.supabase_url', true),
        'http://localhost:54321'
      ) || '/functions/v1/create-recurrent-evaluations';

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
        RAISE NOTICE 'Falha ao chamar o webhook create-recurrent-evaluations: %', SQLERRM;
      END;
      
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Recriar os gatilhos nas respectivas tabelas
DROP TRIGGER IF EXISTS trg_create_recurrent_evals_setores ON public.historico_setores;
CREATE TRIGGER trg_create_recurrent_evals_setores
  AFTER INSERT OR UPDATE ON public.historico_setores
  FOR EACH ROW EXECUTE FUNCTION public.trigger_create_recurrent_evaluations_webhook();

DROP TRIGGER IF EXISTS trg_create_recurrent_evals_cargos ON public.historico_cargos;
CREATE TRIGGER trg_create_recurrent_evals_cargos
  AFTER INSERT OR UPDATE ON public.historico_cargos
  FOR EACH ROW EXECUTE FUNCTION public.trigger_create_recurrent_evaluations_webhook();
