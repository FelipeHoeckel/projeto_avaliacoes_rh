-- Create table if it doesn't exist (with the correct schema from the start)
CREATE TABLE IF NOT EXISTS public.proximas_avaliacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    proxima_data_avaliacao DATE NOT NULL,
    ciclo_avaliacao_id UUID NOT NULL REFERENCES public.ciclos_avaliacao(id) ON DELETE CASCADE,
    status VARCHAR NOT NULL DEFAULT 'Pendente',
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Rename columns if the table already existed with the old schema names (from previous migration)
DO $$ 
BEGIN
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='proximas_avaliacoes' AND column_name='proxima_data') THEN
      ALTER TABLE public.proximas_avaliacoes RENAME COLUMN proxima_data TO proxima_data_avaliacao;
  END IF;
  
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='proximas_avaliacoes' AND column_name='ciclo_id') THEN
      ALTER TABLE public.proximas_avaliacoes RENAME COLUMN ciclo_id TO ciclo_avaliacao_id;
  END IF;
  
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='proximas_avaliacoes' AND column_name='created_at') THEN
      ALTER TABLE public.proximas_avaliacoes RENAME COLUMN created_at TO data_criacao;
  END IF;
  
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='proximas_avaliacoes' AND column_name='updated_at') THEN
      ALTER TABLE public.proximas_avaliacoes RENAME COLUMN updated_at TO data_atualizacao;
  END IF;
END $$;

-- Ensure indexes exist
CREATE INDEX IF NOT EXISTS idx_proximas_avaliacoes_colaborador ON public.proximas_avaliacoes USING btree (colaborador_id);
CREATE INDEX IF NOT EXISTS idx_proximas_avaliacoes_status ON public.proximas_avaliacoes USING btree (status);

-- Enable RLS
ALTER TABLE public.proximas_avaliacoes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Allow authenticated users to read proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to read proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to insert proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to update proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete proximas_avaliacoes" ON public.proximas_avaliacoes;
CREATE POLICY "Allow authenticated users to delete proximas_avaliacoes" ON public.proximas_avaliacoes 
  FOR DELETE TO authenticated USING (true);

-- Trigger for data_atualizacao
CREATE OR REPLACE FUNCTION public.update_proximas_avaliacoes_data_atualizacao()
RETURNS trigger AS $$
BEGIN
   NEW.data_atualizacao = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Clean up old trigger if it existed
DROP TRIGGER IF EXISTS trg_proximas_avaliacoes_updated_at ON public.proximas_avaliacoes;
DROP TRIGGER IF EXISTS trg_proximas_avaliacoes_data_atualizacao ON public.proximas_avaliacoes;

CREATE TRIGGER trg_proximas_avaliacoes_data_atualizacao
  BEFORE UPDATE ON public.proximas_avaliacoes
  FOR EACH ROW EXECUTE FUNCTION public.update_proximas_avaliacoes_data_atualizacao();

-- Add Check Constraint for status
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'chk_proximas_avaliacoes_status' AND table_name = 'proximas_avaliacoes'
    ) THEN
        ALTER TABLE public.proximas_avaliacoes
        ADD CONSTRAINT chk_proximas_avaliacoes_status CHECK (status IN ('Pendente', 'Concluído', 'Cancelado'));
    END IF;
END $$;
