DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'pdis') THEN
    CREATE TABLE public.pdis (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
      gestor_id UUID REFERENCES public.colaboradores(id) ON DELETE SET NULL,
      objetivo VARCHAR NOT NULL,
      descricao TEXT,
      status VARCHAR NOT NULL DEFAULT 'Em andamento',
      progresso INT NOT NULL DEFAULT 0,
      data_limite DATE NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE public.pdis ENABLE ROW LEVEL SECURITY;

    CREATE POLICY "rls_pdis_select" ON public.pdis FOR SELECT TO authenticated USING (true);
    CREATE POLICY "rls_pdis_insert" ON public.pdis FOR INSERT TO authenticated WITH CHECK (true);
    CREATE POLICY "rls_pdis_update" ON public.pdis FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
    CREATE POLICY "rls_pdis_delete" ON public.pdis FOR DELETE TO authenticated USING (true);
  END IF;
END $$;
