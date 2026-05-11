-- Modifica a tabela historico_setores
ALTER TABLE public.historico_setores 
  ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids UUID[] DEFAULT '{}'::UUID[],
  ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE,
  ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false;

-- Cria índices para historico_setores
CREATE INDEX IF NOT EXISTS idx_historico_setores_necessita_experiencia ON public.historico_setores(necessita_experiencia);
CREATE INDEX IF NOT EXISTS idx_historico_setores_proxima_recorrencia ON public.historico_setores(proxima_recorrencia);

-- Modifica a tabela historico_cargos
ALTER TABLE public.historico_cargos 
  ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids UUID[] DEFAULT '{}'::UUID[],
  ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE,
  ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false;

-- Cria índices para historico_cargos
CREATE INDEX IF NOT EXISTS idx_historico_cargos_necessita_experiencia ON public.historico_cargos(necessita_experiencia);
CREATE INDEX IF NOT EXISTS idx_historico_cargos_proxima_recorrencia ON public.historico_cargos(proxima_recorrencia);
