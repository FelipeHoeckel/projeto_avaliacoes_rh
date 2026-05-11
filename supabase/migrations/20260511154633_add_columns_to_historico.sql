-- Adiciona campos na tabela historico_setores
ALTER TABLE public.historico_setores 
ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS atualiza_data_ciclo_recorrente BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE;

-- Adiciona campos na tabela historico_cargos
ALTER TABLE public.historico_cargos 
ADD COLUMN IF NOT EXISTS ciclos_experiencia_ids JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS atualiza_data_ciclo_recorrente BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS proxima_recorrencia DATE;

-- Criação de índices para otimizar consultas na tabela historico_setores
CREATE INDEX IF NOT EXISTS idx_historico_setores_necessita_experiencia ON public.historico_setores USING btree (necessita_experiencia);
CREATE INDEX IF NOT EXISTS idx_historico_setores_atualiza_data_ciclo_recorrente ON public.historico_setores USING btree (atualiza_data_ciclo_recorrente);
CREATE INDEX IF NOT EXISTS idx_historico_setores_proxima_recorrencia ON public.historico_setores USING btree (proxima_recorrencia);

-- Criação de índices para otimizar consultas na tabela historico_cargos
CREATE INDEX IF NOT EXISTS idx_historico_cargos_necessita_experiencia ON public.historico_cargos USING btree (necessita_experiencia);
CREATE INDEX IF NOT EXISTS idx_historico_cargos_atualiza_data_ciclo_recorrente ON public.historico_cargos USING btree (atualiza_data_ciclo_recorrente);
CREATE INDEX IF NOT EXISTS idx_historico_cargos_proxima_recorrencia ON public.historico_cargos USING btree (proxima_recorrencia);
