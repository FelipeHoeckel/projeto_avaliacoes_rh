DO $$ 
BEGIN
    -- Ensure ciclos_avaliacao table exists with all requested columns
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

    -- Create rastreamento_avaliacoes table
    CREATE TABLE IF NOT EXISTS public.rastreamento_avaliacoes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
        tipo_ciclo VARCHAR NOT NULL,
        data_referencia DATE NOT NULL,
        proxima_data_avaliacao DATE NOT NULL,
        status VARCHAR NOT NULL DEFAULT 'Pendente',
        data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Add the field regra_necessita_experiencia to historico_setores and historico_cargos (historico_funcoes)
    ALTER TABLE public.historico_setores ADD COLUMN IF NOT EXISTS regra_necessita_experiencia BOOLEAN NOT NULL DEFAULT false;
    ALTER TABLE public.historico_cargos ADD COLUMN IF NOT EXISTS regra_necessita_experiencia BOOLEAN NOT NULL DEFAULT false;

END $$;

-- Enable RLS on rastreamento_avaliacoes
ALTER TABLE public.rastreamento_avaliacoes ENABLE ROW LEVEL SECURITY;

-- Create policies for rastreamento_avaliacoes
DROP POLICY IF EXISTS "Allow authenticated users to read rastreamento_avaliacoes" ON public.rastreamento_avaliacoes;
CREATE POLICY "Allow authenticated users to read rastreamento_avaliacoes" ON public.rastreamento_avaliacoes
    FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert rastreamento_avaliacoes" ON public.rastreamento_avaliacoes;
CREATE POLICY "Allow authenticated users to insert rastreamento_avaliacoes" ON public.rastreamento_avaliacoes
    FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update rastreamento_avaliacoes" ON public.rastreamento_avaliacoes;
CREATE POLICY "Allow authenticated users to update rastreamento_avaliacoes" ON public.rastreamento_avaliacoes
    FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete rastreamento_avaliacoes" ON public.rastreamento_avaliacoes;
CREATE POLICY "Allow authenticated users to delete rastreamento_avaliacoes" ON public.rastreamento_avaliacoes
    FOR DELETE TO authenticated USING (true);

-- Create updated_at trigger for rastreamento_avaliacoes
CREATE OR REPLACE FUNCTION public.update_rastreamento_avaliacoes_atualizacao()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.data_atualizacao = NOW();
    RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_rastreamento_avaliacoes_atualizacao ON public.rastreamento_avaliacoes;
CREATE TRIGGER trg_rastreamento_avaliacoes_atualizacao
    BEFORE UPDATE ON public.rastreamento_avaliacoes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_rastreamento_avaliacoes_atualizacao();
