CREATE TABLE IF NOT EXISTS public.configuracoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chave VARCHAR NOT NULL UNIQUE,
  valor JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.configuracoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins select configuracoes" ON public.configuracoes;
CREATE POLICY "Admins select configuracoes" ON public.configuracoes
  FOR SELECT TO authenticated USING (public.get_user_role(auth.uid()) = 'Admin');

DROP POLICY IF EXISTS "Admins insert configuracoes" ON public.configuracoes;
CREATE POLICY "Admins insert configuracoes" ON public.configuracoes
  FOR INSERT TO authenticated WITH CHECK (public.get_user_role(auth.uid()) = 'Admin');

DROP POLICY IF EXISTS "Admins update configuracoes" ON public.configuracoes;
CREATE POLICY "Admins update configuracoes" ON public.configuracoes
  FOR UPDATE TO authenticated USING (public.get_user_role(auth.uid()) = 'Admin');

DROP POLICY IF EXISTS "Admins delete configuracoes" ON public.configuracoes;
CREATE POLICY "Admins delete configuracoes" ON public.configuracoes
  FOR DELETE TO authenticated USING (public.get_user_role(auth.uid()) = 'Admin');
