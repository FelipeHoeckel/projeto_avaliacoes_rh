DO $$
BEGIN
    -- Garantir que a coluna status existe (embora já deva existir no schema atual, reforçamos para a especificação)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'avaliacoes' AND column_name = 'status') THEN
        ALTER TABLE public.avaliacoes ADD COLUMN status VARCHAR NOT NULL DEFAULT 'Pendente';
    END IF;

    -- Adicionar a nova coluna data_ultima_edicao
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'avaliacoes' AND column_name = 'data_ultima_edicao') THEN
        ALTER TABLE public.avaliacoes ADD COLUMN data_ultima_edicao TIMESTAMPTZ;
    END IF;

    -- Criar índice para otimizar consultas por status
    CREATE INDEX IF NOT EXISTS idx_avaliacoes_status ON public.avaliacoes USING btree (status);
END $$;

-- Função e Trigger para atualizar automaticamente data_ultima_edicao ao modificar a avaliação
CREATE OR REPLACE FUNCTION public.update_avaliacoes_data_ultima_edicao()
RETURNS trigger AS $$
BEGIN
    NEW.data_ultima_edicao = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_avaliacoes_ultima_edicao ON public.avaliacoes;
CREATE TRIGGER trg_avaliacoes_ultima_edicao
    BEFORE UPDATE ON public.avaliacoes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_avaliacoes_data_ultima_edicao();
