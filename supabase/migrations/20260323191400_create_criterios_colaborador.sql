CREATE TABLE IF NOT EXISTS public.criterios_avaliacao_colaborador (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    dimensao_id UUID NOT NULL REFERENCES public.dimensoes_avaliacao(id) ON DELETE CASCADE,
    titulo VARCHAR NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_crit_aval_colab_colaborador ON public.criterios_avaliacao_colaborador USING btree (colaborador_id);

-- RLS Policies
ALTER TABLE public.criterios_avaliacao_colaborador ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to read criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;
CREATE POLICY "Allow authenticated users to read criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;
CREATE POLICY "Allow authenticated users to insert criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;
CREATE POLICY "Allow authenticated users to update criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;
CREATE POLICY "Allow authenticated users to delete criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador FOR DELETE TO authenticated USING (true);

-- Trigger for audit
DROP TRIGGER IF EXISTS trg_audit_criterios_avaliacao_colaborador ON public.criterios_avaliacao_colaborador;
CREATE TRIGGER trg_audit_criterios_avaliacao_colaborador
    AFTER INSERT OR DELETE OR UPDATE ON public.criterios_avaliacao_colaborador
    FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();
