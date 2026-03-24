-- Fix RLS policies for notificacoes to use public.usuarios instead of auth.users
-- to prevent HTTP 403 (permission denied for table users)

DROP POLICY IF EXISTS "Colaboradores veem suas notificacoes" ON public.notificacoes;
CREATE POLICY "Colaboradores veem suas notificacoes"
    ON public.notificacoes
    FOR SELECT TO authenticated
    USING (
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
    );

DROP POLICY IF EXISTS "Colaboradores atualizam suas notificacoes" ON public.notificacoes;
CREATE POLICY "Colaboradores atualizam suas notificacoes"
    ON public.notificacoes
    FOR UPDATE TO authenticated
    USING (
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
    )
    WITH CHECK (
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
    );
