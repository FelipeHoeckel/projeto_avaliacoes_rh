DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'dimensoes_avaliacao' 
        AND column_name = 'tipo_dimensao'
    ) THEN
        ALTER TABLE public.dimensoes_avaliacao ADD COLUMN tipo_dimensao VARCHAR NOT NULL DEFAULT 'Performance';
    END IF;
END $$;
