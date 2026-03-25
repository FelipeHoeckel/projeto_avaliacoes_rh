-- Adiciona a coluna regra_ciclo_id na tabela historico_setores para vincular regras ao histórico do colaborador
ALTER TABLE public.historico_setores ADD COLUMN IF NOT EXISTS regra_ciclo_id UUID REFERENCES public.regras_ciclos(id) ON DELETE SET NULL;

-- Cria índice para otimizar consultas pela regra
CREATE INDEX IF NOT EXISTS idx_historico_setores_regra_ciclo ON public.historico_setores USING btree (regra_ciclo_id);
