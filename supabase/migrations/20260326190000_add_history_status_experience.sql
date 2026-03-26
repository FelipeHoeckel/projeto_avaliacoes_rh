DO $$ 
BEGIN
  -- add columns for status and experience indicators
  ALTER TABLE public.historico_contratos ADD COLUMN IF NOT EXISTS status VARCHAR NOT NULL DEFAULT 'Ativo';
  
  ALTER TABLE public.historico_cargos ADD COLUMN IF NOT EXISTS status VARCHAR NOT NULL DEFAULT 'Ativo';
  ALTER TABLE public.historico_cargos ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false;
  
  ALTER TABLE public.historico_setores ADD COLUMN IF NOT EXISTS status VARCHAR NOT NULL DEFAULT 'Ativo';
  ALTER TABLE public.historico_setores ADD COLUMN IF NOT EXISTS necessita_experiencia BOOLEAN NOT NULL DEFAULT false;
END $$;

-- Backfill data to ensure only the latest entry is active per user
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN SELECT id FROM public.colaboradores LOOP
        -- For cargos
        UPDATE public.historico_cargos
        SET status = 'Inativo'
        WHERE colaborador_id = r.id AND id NOT IN (
            SELECT id FROM public.historico_cargos WHERE colaborador_id = r.id ORDER BY data_ingresso DESC LIMIT 1
        );
        -- For setores
        UPDATE public.historico_setores
        SET status = 'Inativo'
        WHERE colaborador_id = r.id AND id NOT IN (
            SELECT id FROM public.historico_setores WHERE colaborador_id = r.id ORDER BY data_ingresso DESC LIMIT 1
        );
        -- For contratos
        UPDATE public.historico_contratos
        SET status = 'Inativo'
        WHERE colaborador_id = r.id AND id NOT IN (
            SELECT id FROM public.historico_contratos WHERE colaborador_id = r.id ORDER BY data_contratacao DESC LIMIT 1
        );
    END LOOP;
END $$;
