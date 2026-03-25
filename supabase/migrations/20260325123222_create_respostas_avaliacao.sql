-- Criação da tabela respostas_avaliacao
CREATE TABLE IF NOT EXISTS public.respostas_avaliacao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    avaliacao_id UUID NOT NULL REFERENCES public.avaliacoes(id) ON DELETE CASCADE,
    criterio_id UUID NOT NULL REFERENCES public.criterios_avaliacao(id) ON DELETE CASCADE,
    nota INTEGER CHECK (nota >= 0 AND nota <= 10),
    observacao TEXT,
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(avaliacao_id, criterio_id)
);

CREATE INDEX IF NOT EXISTS idx_respostas_avaliacao_avaliacao ON public.respostas_avaliacao USING btree (avaliacao_id);
CREATE INDEX IF NOT EXISTS idx_respostas_avaliacao_criterio ON public.respostas_avaliacao USING btree (criterio_id);

-- Trigger para atualizar data_atualizacao
CREATE OR REPLACE FUNCTION public.update_respostas_avaliacao_atualizacao()
RETURNS trigger AS $$
BEGIN
    NEW.data_atualizacao = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_respostas_avaliacao_atualizacao ON public.respostas_avaliacao;
CREATE TRIGGER trg_respostas_avaliacao_atualizacao
BEFORE UPDATE ON public.respostas_avaliacao
FOR EACH ROW EXECUTE FUNCTION public.update_respostas_avaliacao_atualizacao();

-- Habilitar RLS
ALTER TABLE public.respostas_avaliacao ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Allow authenticated users to read respostas_avaliacao" ON public.respostas_avaliacao;
CREATE POLICY "Allow authenticated users to read respostas_avaliacao" ON public.respostas_avaliacao FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert respostas_avaliacao" ON public.respostas_avaliacao;
CREATE POLICY "Allow authenticated users to insert respostas_avaliacao" ON public.respostas_avaliacao FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update respostas_avaliacao" ON public.respostas_avaliacao;
CREATE POLICY "Allow authenticated users to update respostas_avaliacao" ON public.respostas_avaliacao FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete respostas_avaliacao" ON public.respostas_avaliacao;
CREATE POLICY "Allow authenticated users to delete respostas_avaliacao" ON public.respostas_avaliacao FOR DELETE TO authenticated USING (true);

-- Migração de dados de notas_avaliacao se existirem
INSERT INTO public.respostas_avaliacao (id, avaliacao_id, criterio_id, nota, observacao, data_criacao, data_atualizacao)
SELECT id, avaliacao_id, criterio_id, nota, observacao, created_at, created_at
FROM public.notas_avaliacao
ON CONFLICT (avaliacao_id, criterio_id) DO NOTHING;
