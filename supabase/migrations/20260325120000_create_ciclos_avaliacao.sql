-- Create ciclos_avaliacao table
CREATE TABLE IF NOT EXISTS public.ciclos_avaliacao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR NOT NULL,
    tipo VARCHAR NOT NULL,
    dias INTEGER NOT NULL,
    status VARCHAR NOT NULL DEFAULT 'Ativo',
    descricao TEXT,
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index on status to optimize queries
CREATE INDEX IF NOT EXISTS idx_ciclos_avaliacao_status ON public.ciclos_avaliacao USING btree (status);

-- Trigger to update data_atualizacao
CREATE OR REPLACE FUNCTION update_ciclos_avaliacao_updated_at()
RETURNS TRIGGER AS $$
BEGIN
   NEW.data_atualizacao = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ciclos_avaliacao_updated_at ON public.ciclos_avaliacao;
CREATE TRIGGER trg_ciclos_avaliacao_updated_at
BEFORE UPDATE ON public.ciclos_avaliacao
FOR EACH ROW
EXECUTE FUNCTION update_ciclos_avaliacao_updated_at();

-- Insert initial seed data if table is empty
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.ciclos_avaliacao LIMIT 1) THEN
    INSERT INTO public.ciclos_avaliacao (nome, tipo, dias, status)
    VALUES
      ('Avaliação Semestral', 'Normal', 180, 'Ativo'),
      ('Feedback de Experiência (1º Mês)', 'Início de Experiência', 30, 'Ativo'),
      ('Avaliação Efetivação (3º Mês)', 'Fim de Experiência', 90, 'Ativo'),
      ('Avaliação Anual', 'Normal', 365, 'Inativo');
  END IF;
END $$;

-- Enable RLS
ALTER TABLE public.ciclos_avaliacao ENABLE ROW LEVEL SECURITY;

-- RLS Policies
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
