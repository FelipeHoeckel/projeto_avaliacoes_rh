-- 1. Create or update table proximas_avaliacoes
CREATE TABLE IF NOT EXISTS public.proximas_avaliacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    proxima_data_avaliacao DATE NOT NULL,
    regra_id UUID REFERENCES public.regras_ciclos(id) ON DELETE CASCADE,
    status VARCHAR NOT NULL DEFAULT 'Pendente',
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'proximas_avaliacoes' AND column_name = 'proxima_data') THEN
        ALTER TABLE public.proximas_avaliacoes RENAME COLUMN proxima_data TO proxima_data_avaliacao;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'proximas_avaliacoes' AND column_name = 'created_at') THEN
        ALTER TABLE public.proximas_avaliacoes RENAME COLUMN created_at TO data_criacao;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'proximas_avaliacoes' AND column_name = 'updated_at') THEN
        ALTER TABLE public.proximas_avaliacoes RENAME COLUMN updated_at TO data_atualizacao;
    END IF;
END $$;

-- RLS for proximas_avaliacoes
ALTER TABLE public.proximas_avaliacoes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to read proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to read proximas_avaliacoes" ON public.proximas_avaliacoes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow authenticated users to insert proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to insert proximas_avaliacoes" ON public.proximas_avaliacoes FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Allow authenticated users to update proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to update proximas_avaliacoes" ON public.proximas_avaliacoes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Allow authenticated users to delete proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to delete proximas_avaliacoes" ON public.proximas_avaliacoes FOR DELETE TO authenticated USING (true);


-- 2. Create or update table agendamentos_recorrentes
CREATE TABLE IF NOT EXISTS public.agendamentos_recorrentes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    regra_ciclo_id UUID NOT NULL REFERENCES public.regras_ciclos(id) ON DELETE CASCADE,
    proxima_data_avaliacao DATE NOT NULL,
    frequencia_dias INTEGER NOT NULL,
    status VARCHAR NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Pausado', 'Finalizado')),
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.agendamentos_recorrentes DROP COLUMN IF EXISTS ciclo_id;

-- RLS for agendamentos_recorrentes
ALTER TABLE public.agendamentos_recorrentes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to read agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to read agendamentos_recorrentes" ON public.agendamentos_recorrentes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow authenticated users to insert agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to insert agendamentos_recorrentes" ON public.agendamentos_recorrentes FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Allow authenticated users to update agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to update agendamentos_recorrentes" ON public.agendamentos_recorrentes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Allow authenticated users to delete agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to delete agendamentos_recorrentes" ON public.agendamentos_recorrentes FOR DELETE TO authenticated USING (true);

-- 3. Create Trigger on historico_setores
CREATE EXTENSION IF NOT EXISTS pg_net;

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

DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;
CREATE TRIGGER on_historico_setores_change_eval
  AFTER INSERT OR UPDATE OF regra_ciclo_id, data_ingresso, status_ciclo ON public.historico_setores
  FOR EACH ROW
  WHEN (NEW.regra_ciclo_id IS NOT NULL)
  EXECUTE FUNCTION public.trigger_calculate_next_evaluation_webhook();

-- 4. Clean up unused triggers
DROP TRIGGER IF EXISTS on_proximas_avaliacoes_insert ON public.proximas_avaliacoes;
DROP FUNCTION IF EXISTS public.trigger_create_recurrent_schedulings_webhook();
