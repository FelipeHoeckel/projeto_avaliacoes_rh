-- Create regras_ciclos table for hybrid evaluation cycles
CREATE TABLE IF NOT EXISTS public.regras_ciclos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR NOT NULL,
    descricao TEXT,
    tipo_execucao VARCHAR NOT NULL, -- 'Sequencial' or 'Paralelo'
    status VARCHAR NOT NULL DEFAULT 'Ativo',
    ciclos_selecionados JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index on status and tipo_execucao
CREATE INDEX IF NOT EXISTS idx_regras_ciclos_status ON public.regras_ciclos USING btree (status);
CREATE INDEX IF NOT EXISTS idx_regras_ciclos_tipo ON public.regras_ciclos USING btree (tipo_execucao);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_regras_ciclos_updated_at()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_regras_ciclos_updated_at ON public.regras_ciclos;
CREATE TRIGGER trg_regras_ciclos_updated_at
BEFORE UPDATE ON public.regras_ciclos
FOR EACH ROW
EXECUTE FUNCTION update_regras_ciclos_updated_at();

-- Enable RLS
ALTER TABLE public.regras_ciclos ENABLE ROW LEVEL SECURITY;

-- RLS Policies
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
