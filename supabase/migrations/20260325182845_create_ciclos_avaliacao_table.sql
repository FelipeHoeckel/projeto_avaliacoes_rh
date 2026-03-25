-- Criação da tabela ciclos_avaliacao
CREATE TABLE IF NOT EXISTS public.ciclos_avaliacao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR NOT NULL,
    tipo VARCHAR NOT NULL,
    dias INTEGER NOT NULL,
    descricao TEXT,
    status VARCHAR NOT NULL DEFAULT 'Ativo',
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Criação de índices para otimização de consultas
CREATE INDEX IF NOT EXISTS idx_ciclos_avaliacao_status ON public.ciclos_avaliacao USING btree (status);
CREATE INDEX IF NOT EXISTS idx_ciclos_avaliacao_tipo ON public.ciclos_avaliacao USING btree (tipo);

-- Função e Trigger para atualizar o campo data_atualizacao automaticamente
CREATE OR REPLACE FUNCTION public.update_ciclos_avaliacao_data_atualizacao()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_atualizacao = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ciclos_avaliacao_data_atualizacao ON public.ciclos_avaliacao;
CREATE TRIGGER trg_ciclos_avaliacao_data_atualizacao
    BEFORE UPDATE ON public.ciclos_avaliacao
    FOR EACH ROW
    EXECUTE FUNCTION public.update_ciclos_avaliacao_data_atualizacao();

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.ciclos_avaliacao ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Allow authenticated users to read ciclos_avaliacao" ON public.ciclos_avaliacao;
CREATE POLICY "Allow authenticated users to read ciclos_avaliacao" ON public.ciclos_avaliacao
    FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert ciclos_avaliacao" ON public.ciclos_avaliacao;
CREATE POLICY "Allow authenticated users to insert ciclos_avaliacao" ON public.ciclos_avaliacao
    FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update ciclos_avaliacao" ON public.ciclos_avaliacao;
CREATE POLICY "Allow authenticated users to update ciclos_avaliacao" ON public.ciclos_avaliacao
    FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete ciclos_avaliacao" ON public.ciclos_avaliacao;
CREATE POLICY "Allow authenticated users to delete ciclos_avaliacao" ON public.ciclos_avaliacao
    FOR DELETE TO authenticated USING (true);
