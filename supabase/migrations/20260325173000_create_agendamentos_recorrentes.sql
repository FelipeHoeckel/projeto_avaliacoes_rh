CREATE TABLE IF NOT EXISTS public.agendamentos_recorrentes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    regra_ciclo_id UUID NOT NULL REFERENCES public.regras_ciclos(id) ON DELETE CASCADE,
    ciclo_id UUID NOT NULL REFERENCES public.ciclos_avaliacao(id) ON DELETE CASCADE,
    proxima_data_avaliacao DATE NOT NULL,
    frequencia_dias INTEGER NOT NULL,
    status VARCHAR NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Pausado', 'Finalizado')),
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for better performance
CREATE INDEX IF NOT EXISTS idx_agendamentos_recorrentes_colaborador ON public.agendamentos_recorrentes USING btree (colaborador_id);
CREATE INDEX IF NOT EXISTS idx_agendamentos_recorrentes_status ON public.agendamentos_recorrentes USING btree (status);
CREATE INDEX IF NOT EXISTS idx_agendamentos_recorrentes_proxima_data ON public.agendamentos_recorrentes USING btree (proxima_data_avaliacao);

-- Trigger to auto-update data_atualizacao
CREATE OR REPLACE FUNCTION public.update_agendamentos_recorrentes_atualizacao()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.data_atualizacao = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_agendamentos_recorrentes_atualizacao ON public.agendamentos_recorrentes;
CREATE TRIGGER trg_agendamentos_recorrentes_atualizacao
BEFORE UPDATE ON public.agendamentos_recorrentes
FOR EACH ROW
EXECUTE FUNCTION public.update_agendamentos_recorrentes_atualizacao();

-- Enable Row Level Security (RLS)
ALTER TABLE public.agendamentos_recorrentes ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to perform basic operations
DROP POLICY IF EXISTS "Allow authenticated users to read agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to read agendamentos_recorrentes" 
ON public.agendamentos_recorrentes FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to insert agendamentos_recorrentes" 
ON public.agendamentos_recorrentes FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to update agendamentos_recorrentes" 
ON public.agendamentos_recorrentes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete agendamentos_recorrentes" ON public.agendamentos_recorrentes;
CREATE POLICY "Allow authenticated users to delete agendamentos_recorrentes" 
ON public.agendamentos_recorrentes FOR DELETE TO authenticated USING (true);
