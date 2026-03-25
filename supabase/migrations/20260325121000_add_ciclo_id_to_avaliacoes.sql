DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'avaliacoes' AND column_name = 'ciclo_id') THEN
        ALTER TABLE public.avaliacoes ADD COLUMN ciclo_id uuid REFERENCES public.ciclos_avaliacao(id) ON DELETE SET NULL;
        
        UPDATE public.avaliacoes a
        SET ciclo_id = c.id
        FROM public.ciclos_avaliacao c
        WHERE a.ciclo = c.nome AND a.ciclo_id IS NULL;
        
        CREATE INDEX IF NOT EXISTS idx_avaliacoes_ciclo_id ON public.avaliacoes USING btree (ciclo_id);
    END IF;
END $$;
