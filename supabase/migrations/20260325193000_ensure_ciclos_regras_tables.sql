-- Setup and ensure ciclos_avaliacao and regras_ciclos tables with RLS

DO $$
BEGIN
    -- Ensure ciclos_avaliacao table exists with all properties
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

    -- Ensure regras_ciclos table exists with all properties
    CREATE TABLE IF NOT EXISTS public.regras_ciclos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nome VARCHAR NOT NULL,
        descricao TEXT,
        dias INTEGER NOT NULL DEFAULT 30,
        status VARCHAR NOT NULL DEFAULT 'Ativo',
        tipo_estrutura VARCHAR DEFAULT 'Sequencial',
        ciclos_ids JSONB DEFAULT '[]'::jsonb,
        ordem_execucao JSONB DEFAULT '[]'::jsonb,
        data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Ensure required indexes for performance
    CREATE INDEX IF NOT EXISTS idx_ciclos_avaliacao_status ON public.ciclos_avaliacao(status);
    CREATE INDEX IF NOT EXISTS idx_ciclos_avaliacao_tipo ON public.ciclos_avaliacao(tipo);
    CREATE INDEX IF NOT EXISTS idx_regras_ciclos_status ON public.regras_ciclos(status);
END $$;

-- Policies setup for ciclos_avaliacao
ALTER TABLE public.ciclos_avaliacao ENABLE ROW LEVEL SECURITY;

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

-- Policies setup for regras_ciclos
ALTER TABLE public.regras_ciclos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to read regras_ciclos" ON public.regras_ciclos;
CREATE POLICY "Allow authenticated users to read regras_ciclos" ON public.regras_ciclos 
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert regras_ciclos" ON public.regras_ciclos;
CREATE POLICY "Allow authenticated users to insert regras_ciclos" ON public.regras_ciclos 
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update regras_ciclos" ON public.regras_ciclos;
CREATE POLICY "Allow authenticated users to update regras_ciclos" ON public.regras_ciclos 
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete regras_ciclos" ON public.regras_ciclos;
CREATE POLICY "Allow authenticated users to delete regras_ciclos" ON public.regras_ciclos 
  FOR DELETE TO authenticated USING (true);
