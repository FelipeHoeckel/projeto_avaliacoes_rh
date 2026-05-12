CREATE TABLE IF NOT EXISTS public.proximas_avaliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
  ciclo_id UUID NOT NULL,
  gestor_responsavel_id UUID REFERENCES public.colaboradores(id) ON DELETE SET NULL,
  proxima_data_avaliacao DATE NOT NULL,
  data_limite DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_proximas_avaliacoes_colaborador ON public.proximas_avaliacoes(colaborador_id);
CREATE INDEX IF NOT EXISTS idx_proximas_avaliacoes_ciclo ON public.proximas_avaliacoes(ciclo_id);

-- RLS
ALTER TABLE public.proximas_avaliacoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated to manage proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated to manage proximas_avaliacoes" ON public.proximas_avaliacoes
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
