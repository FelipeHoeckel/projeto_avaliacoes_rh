ALTER TABLE public.historico_cargos ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids UUID[] DEFAULT '{}';
ALTER TABLE public.historico_setores ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids UUID[] DEFAULT '{}';
