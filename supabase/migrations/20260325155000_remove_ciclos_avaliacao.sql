DO $$
BEGIN
    -- Drop triggers related to automatic evaluation creation based on old cycles
    DROP TRIGGER IF EXISTS on_colaborador_change_auto_eval ON public.colaboradores;
    DROP FUNCTION IF EXISTS public.trigger_auto_eval_webhook() CASCADE;

    DROP TRIGGER IF EXISTS on_historico_setores_change_eval ON public.historico_setores;
    DROP FUNCTION IF EXISTS public.trigger_calculate_next_evaluation_webhook() CASCADE;

    -- Modify avaliacoes
    ALTER TABLE public.avaliacoes DROP COLUMN IF EXISTS ciclo_id;
    ALTER TABLE public.avaliacoes ADD COLUMN IF NOT EXISTS regra_id UUID REFERENCES public.regras_ciclos(id) ON DELETE SET NULL;

    -- Modify agendamentos_recorrentes
    ALTER TABLE public.agendamentos_recorrentes DROP COLUMN IF EXISTS ciclo_id;

    -- Modify proximas_avaliacoes
    ALTER TABLE public.proximas_avaliacoes DROP COLUMN IF EXISTS ciclo_avaliacao_id;
    ALTER TABLE public.proximas_avaliacoes ADD COLUMN IF NOT EXISTS regra_id UUID REFERENCES public.regras_ciclos(id) ON DELETE CASCADE;

    -- Modify historico_setores
    ALTER TABLE public.historico_setores DROP COLUMN IF EXISTS ciclo_avaliacao_id;

    -- Modify regras_ciclos to hold dias
    ALTER TABLE public.regras_ciclos ADD COLUMN IF NOT EXISTS dias INTEGER NOT NULL DEFAULT 30;
    ALTER TABLE public.regras_ciclos DROP COLUMN IF EXISTS ciclos_ids;
    ALTER TABLE public.regras_ciclos DROP COLUMN IF EXISTS ordem_execucao;
    ALTER TABLE public.regras_ciclos DROP COLUMN IF EXISTS tipo_estrutura;

    -- Drop the ciclos_avaliacao table completely
    DROP TABLE IF EXISTS public.ciclos_avaliacao CASCADE;
END $$;
