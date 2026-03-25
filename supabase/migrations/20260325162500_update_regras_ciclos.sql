DO $$
BEGIN
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'regras_ciclos' AND column_name = 'tipo_execucao') THEN
      ALTER TABLE public.regras_ciclos RENAME COLUMN tipo_execucao TO tipo_estrutura;
  END IF;

  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'regras_ciclos' AND column_name = 'ciclos_selecionados') THEN
      ALTER TABLE public.regras_ciclos RENAME COLUMN ciclos_selecionados TO ciclos_ids;
  END IF;

  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'regras_ciclos' AND column_name = 'created_at') THEN
      ALTER TABLE public.regras_ciclos RENAME COLUMN created_at TO data_criacao;
  END IF;

  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'regras_ciclos' AND column_name = 'updated_at') THEN
      ALTER TABLE public.regras_ciclos RENAME COLUMN updated_at TO data_atualizacao;
  END IF;
END $$;

ALTER TABLE public.regras_ciclos ADD COLUMN IF NOT EXISTS ordem_execucao JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE OR REPLACE FUNCTION public.update_regras_ciclos_data_atualizacao()
RETURNS trigger AS $$
BEGIN
   NEW.data_atualizacao = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_regras_ciclos_updated_at ON public.regras_ciclos;
DROP TRIGGER IF EXISTS trg_regras_ciclos_data_atualizacao ON public.regras_ciclos;
CREATE TRIGGER trg_regras_ciclos_data_atualizacao BEFORE UPDATE ON public.regras_ciclos FOR EACH ROW EXECUTE FUNCTION public.update_regras_ciclos_data_atualizacao();

CREATE INDEX IF NOT EXISTS idx_regras_ciclos_status ON public.regras_ciclos USING btree (status);
