-- Add last_evaluation_date to colaboradores
ALTER TABLE public.colaboradores ADD COLUMN IF NOT EXISTS last_evaluation_date DATE;

-- Create avaliacoes table
CREATE TABLE IF NOT EXISTS public.avaliacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    gestor_id UUID REFERENCES public.colaboradores(id) ON DELETE SET NULL,
    ciclo VARCHAR NOT NULL,
    data_limite DATE NOT NULL,
    status VARCHAR NOT NULL DEFAULT 'Pendente',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_avaliacoes_colaborador ON public.avaliacoes USING btree (colaborador_id);
CREATE INDEX IF NOT EXISTS idx_avaliacoes_gestor ON public.avaliacoes USING btree (gestor_id);

-- Create notas_avaliacao table
CREATE TABLE IF NOT EXISTS public.notas_avaliacao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    avaliacao_id UUID NOT NULL REFERENCES public.avaliacoes(id) ON DELETE CASCADE,
    criterio_id UUID NOT NULL,
    nota INT,
    observacao TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(avaliacao_id, criterio_id)
);

CREATE INDEX IF NOT EXISTS idx_notas_avaliacao_avaliacao ON public.notas_avaliacao USING btree (avaliacao_id);

-- Enable RLS
ALTER TABLE public.avaliacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notas_avaliacao ENABLE ROW LEVEL SECURITY;

-- RLS Policies for avaliacoes
DROP POLICY IF EXISTS "Allow authenticated users to read avaliacoes" ON public.avaliacoes;
CREATE POLICY "Allow authenticated users to read avaliacoes" ON public.avaliacoes FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert avaliacoes" ON public.avaliacoes;
CREATE POLICY "Allow authenticated users to insert avaliacoes" ON public.avaliacoes FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update avaliacoes" ON public.avaliacoes;
CREATE POLICY "Allow authenticated users to update avaliacoes" ON public.avaliacoes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete avaliacoes" ON public.avaliacoes;
CREATE POLICY "Allow authenticated users to delete avaliacoes" ON public.avaliacoes FOR DELETE TO authenticated USING (true);

-- RLS Policies for notas_avaliacao
DROP POLICY IF EXISTS "Allow authenticated users to read notas_avaliacao" ON public.notas_avaliacao;
CREATE POLICY "Allow authenticated users to read notas_avaliacao" ON public.notas_avaliacao FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert notas_avaliacao" ON public.notas_avaliacao;
CREATE POLICY "Allow authenticated users to insert notas_avaliacao" ON public.notas_avaliacao FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update notas_avaliacao" ON public.notas_avaliacao;
CREATE POLICY "Allow authenticated users to update notas_avaliacao" ON public.notas_avaliacao FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete notas_avaliacao" ON public.notas_avaliacao;
CREATE POLICY "Allow authenticated users to delete notas_avaliacao" ON public.notas_avaliacao FOR DELETE TO authenticated USING (true);

-- Trigger to call the Edge Function using pg_net
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.trigger_auto_eval_webhook()
RETURNS TRIGGER AS $$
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

  -- Call the edge function. 
  -- We use the anon key and project URL provided in the environment context.
  SELECT net.http_post(
    url := 'https://xgefgbvtrdrbvulatetm.supabase.co/functions/v1/auto-create-evaluation',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnZWZnYnZ0cmRyYnZ1bGF0ZXRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNzQxMDksImV4cCI6MjA4OTg1MDEwOX0.5MqIIBS00LFN08j-l9YbePNInXNYh-CDOrJLNgpKidc"}'::jsonb,
    body := payload
  ) INTO request_id;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Silently fail to not interrupt the main transaction if network request fails
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_colaborador_change_auto_eval ON public.colaboradores;
CREATE TRIGGER on_colaborador_change_auto_eval
  AFTER INSERT OR UPDATE OF setor_id
  ON public.colaboradores
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_auto_eval_webhook();

