-- Ensure the permissoes_usuario table exists
CREATE TABLE IF NOT EXISTS public.permissoes_usuario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    setor_id UUID REFERENCES public.setores(id) ON DELETE CASCADE,
    funcionalidade VARCHAR NOT NULL,
    permissao BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure we can easily upsert global permissions (where setor_id is null)
CREATE UNIQUE INDEX IF NOT EXISTS idx_permissoes_usuario_global 
ON public.permissoes_usuario (usuario_id, funcionalidade) 
WHERE setor_id IS NULL;

-- Enable RLS
ALTER TABLE public.permissoes_usuario ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Ver proprias permissoes ou ser admin" ON public.permissoes_usuario;
DROP POLICY IF EXISTS "Admins inserem" ON public.permissoes_usuario;
DROP POLICY IF EXISTS "Admins atualizam" ON public.permissoes_usuario;
DROP POLICY IF EXISTS "Admins deletam" ON public.permissoes_usuario;

-- Create policies
-- Users can see their own permissions, Admins can see all
CREATE POLICY "Ver proprias permissoes ou ser admin" ON public.permissoes_usuario
    FOR SELECT TO authenticated
    USING (
        usuario_id = auth.uid() OR
        EXISTS (SELECT 1 FROM public.usuarios WHERE id = auth.uid() AND role = 'Admin')
    );

-- Only Admins can insert
CREATE POLICY "Admins inserem" ON public.permissoes_usuario
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.usuarios WHERE id = auth.uid() AND role = 'Admin'));

-- Only Admins can update
CREATE POLICY "Admins atualizam" ON public.permissoes_usuario
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.usuarios WHERE id = auth.uid() AND role = 'Admin'))
    WITH CHECK (EXISTS (SELECT 1 FROM public.usuarios WHERE id = auth.uid() AND role = 'Admin'));

-- Only Admins can delete
CREATE POLICY "Admins deletam" ON public.permissoes_usuario
    FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.usuarios WHERE id = auth.uid() AND role = 'Admin'));

-- Trigger for audit logging
DROP TRIGGER IF EXISTS trg_audit_permissoes_usuario ON public.permissoes_usuario;
CREATE TRIGGER trg_audit_permissoes_usuario
    AFTER INSERT OR DELETE OR UPDATE ON public.permissoes_usuario
    FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();

-- Helper function to upsert permissions cleanly
CREATE OR REPLACE FUNCTION public.upsert_permissao(
    p_usuario_id UUID,
    p_funcionalidade VARCHAR,
    p_permissao BOOLEAN
) RETURNS void
LANGUAGE plpgsql
AS $function$
DECLARE
    v_id UUID;
BEGIN
    SELECT id INTO v_id FROM public.permissoes_usuario
    WHERE usuario_id = p_usuario_id AND funcionalidade = p_funcionalidade AND setor_id IS NULL;

    IF v_id IS NOT NULL THEN
        UPDATE public.permissoes_usuario
        SET permissao = p_permissao
        WHERE id = v_id;
    ELSE
        INSERT INTO public.permissoes_usuario (usuario_id, funcionalidade, permissao)
        VALUES (p_usuario_id, p_funcionalidade, p_permissao);
    END IF;
END;
$function$;

-- Reload schema cache for PostgREST to fix "Could not find the table in the schema cache" (PGRST205)
NOTIFY pgrst, 'reload schema';
