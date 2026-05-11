-- Add columns if they do not exist
ALTER TABLE public.historico_cargos 
  ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE,
  ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.historico_setores 
  ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE,
  ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false;

-- Convert existing array columns to JSONB
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'historico_cargos' AND column_name = 'ciclos_experiencia_ids' AND data_type = 'ARRAY') THEN
    ALTER TABLE public.historico_cargos ALTER COLUMN ciclos_experiencia_ids DROP DEFAULT;
    ALTER TABLE public.historico_cargos ALTER COLUMN ciclos_experiencia_ids TYPE JSONB USING to_jsonb(ciclos_experiencia_ids);
    ALTER TABLE public.historico_cargos ALTER COLUMN ciclos_experiencia_ids SET DEFAULT '[]'::jsonb;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'historico_setores' AND column_name = 'ciclos_experiencia_ids' AND data_type = 'ARRAY') THEN
    ALTER TABLE public.historico_setores ALTER COLUMN ciclos_experiencia_ids DROP DEFAULT;
    ALTER TABLE public.historico_setores ALTER COLUMN ciclos_experiencia_ids TYPE JSONB USING to_jsonb(ciclos_experiencia_ids);
    ALTER TABLE public.historico_setores ALTER COLUMN ciclos_experiencia_ids SET DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_historico_cargos_necessita_experiencia ON public.historico_cargos(necessita_experiencia);
CREATE INDEX IF NOT EXISTS idx_historico_cargos_proxima_recorrencia ON public.historico_cargos(proxima_recorrencia);

CREATE INDEX IF NOT EXISTS idx_historico_setores_necessita_experiencia ON public.historico_setores(necessita_experiencia);
CREATE INDEX IF NOT EXISTS idx_historico_setores_proxima_recorrencia ON public.historico_setores(proxima_recorrencia);
