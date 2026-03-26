-- Drop triggers that use columns we are about to drop
DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;
DROP TRIGGER IF EXISTS trg_regras_ciclos_data_atualizacao ON public.regras_ciclos;
DROP TRIGGER IF EXISTS trg_regras_ciclos_updated_at ON public.regras_ciclos;

-- Drop dependent foreign keys and columns
ALTER TABLE public.historico_setores DROP COLUMN IF EXISTS regra_ciclo_id;
ALTER TABLE public.historico_setores DROP COLUMN IF EXISTS status_ciclo;

ALTER TABLE public.avaliacoes DROP COLUMN IF EXISTS regra_id;
ALTER TABLE public.proximas_avaliacoes DROP COLUMN IF EXISTS regra_id;

ALTER TABLE public.agendamentos_recorrentes DROP COLUMN IF EXISTS regra_ciclo_id;

-- Finally drop the table
DROP TABLE IF EXISTS public.regras_ciclos CASCADE;
