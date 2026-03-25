-- Create proximas_avaliacoes table
CREATE TABLE IF NOT EXISTS public.proximas_avaliacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    proxima_data DATE NOT NULL,
    ciclo_id UUID NOT NULL REFERENCES public.ciclos_avaliacao(id) ON DELETE CASCADE,
    status VARCHAR NOT NULL DEFAULT 'Pendente',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_proximas_avaliacoes_colaborador ON public.proximas_avaliacoes USING btree (colaborador_id);
CREATE INDEX IF NOT EXISTS idx_proximas_avaliacoes_status ON public.proximas_avaliacoes USING btree (status);

-- Enable RLS
ALTER TABLE public.proximas_avaliacoes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Allow authenticated users to read proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to read proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to insert proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to update proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to delete proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR DELETE TO authenticated USING (true);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_proximas_avaliacoes_updated_at()
RETURNS trigger AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_proximas_avaliacoes_updated_at ON public.proximas_avaliacoes;
CREATE TRIGGER trg_proximas_avaliacoes_updated_at
  BEFORE UPDATE ON public.proximas_avaliacoes
  FOR EACH ROW EXECUTE FUNCTION public.update_proximas_avaliacoes_updated_at();

-- Webhook trigger for historico_setores
CREATE OR REPLACE FUNCTION public.trigger_calculate_next_evaluation_webhook()
RETURNS trigger AS $$
DECLARE
  request_id bigint;
  payload jsonb;
BEGIN
  payload := json_build_object(
    'type', TG_OP,
    'table', TG_TABLE_NAME,
    'schema', TG_TABLE_SCHEMA,
    'record', row_to_json(NEW),
    'old_record', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE null END
  );

  SELECT net.http_post(
    url := 'https://xgefgbvtrdrbvulatetm.supabase.co/functions/v1/calculate-next-evaluation',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnZWZnYnZ0cmRyYnZ1bGF0ZXRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNzQxMDksImV4cCI6MjA4OTg1MDEwOX0.5MqIIBS00LFN08j-l9YbePNInXNYh-CDOrJLNgpKidc"}'::jsonb,
    body := payload
  ) INTO request_id;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;
CREATE TRIGGER on_historico_setores_change_eval
  AFTER INSERT OR UPDATE OF ciclo_avaliacao_id, data_ingresso, status_ciclo ON public.historico_setores
  FOR EACH ROW EXECUTE FUNCTION public.trigger_calculate_next_evaluation_webhook();
