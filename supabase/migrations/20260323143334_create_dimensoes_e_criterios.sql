-- Criação da tabela dimensoes_avaliacao
CREATE TABLE IF NOT EXISTS public.dimensoes_avaliacao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR NOT NULL,
  descricao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice para a tabela dimensoes_avaliacao
CREATE INDEX IF NOT EXISTS idx_dimensoes_avaliacao_nome ON public.dimensoes_avaliacao (nome);

-- Criação da tabela criterios_avaliacao
CREATE TABLE IF NOT EXISTS public.criterios_avaliacao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo VARCHAR NOT NULL,
  dimensao_id UUID REFERENCES public.dimensoes_avaliacao(id) ON DELETE CASCADE,
  descritivo_funcao_id UUID REFERENCES public.descritivos_funcao(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice para a tabela criterios_avaliacao
CREATE INDEX IF NOT EXISTS idx_criterios_avaliacao_descritivo ON public.criterios_avaliacao (descritivo_funcao_id);

-- Habilitar RLS nas tabelas
ALTER TABLE public.dimensoes_avaliacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.criterios_avaliacao ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança para dimensoes_avaliacao
DROP POLICY IF EXISTS "Allow authenticated users to read dimensoes_avaliacao" ON public.dimensoes_avaliacao;
CREATE POLICY "Allow authenticated users to read dimensoes_avaliacao" ON public.dimensoes_avaliacao
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert dimensoes_avaliacao" ON public.dimensoes_avaliacao;
CREATE POLICY "Allow authenticated users to insert dimensoes_avaliacao" ON public.dimensoes_avaliacao
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update dimensoes_avaliacao" ON public.dimensoes_avaliacao;
CREATE POLICY "Allow authenticated users to update dimensoes_avaliacao" ON public.dimensoes_avaliacao
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete dimensoes_avaliacao" ON public.dimensoes_avaliacao;
CREATE POLICY "Allow authenticated users to delete dimensoes_avaliacao" ON public.dimensoes_avaliacao
  FOR DELETE TO authenticated USING (true);

-- Políticas de segurança para criterios_avaliacao
DROP POLICY IF EXISTS "Allow authenticated users to read criterios_avaliacao" ON public.criterios_avaliacao;
CREATE POLICY "Allow authenticated users to read criterios_avaliacao" ON public.criterios_avaliacao
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert criterios_avaliacao" ON public.criterios_avaliacao;
CREATE POLICY "Allow authenticated users to insert criterios_avaliacao" ON public.criterios_avaliacao
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update criterios_avaliacao" ON public.criterios_avaliacao;
CREATE POLICY "Allow authenticated users to update criterios_avaliacao" ON public.criterios_avaliacao
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete criterios_avaliacao" ON public.criterios_avaliacao;
CREATE POLICY "Allow authenticated users to delete criterios_avaliacao" ON public.criterios_avaliacao
  FOR DELETE TO authenticated USING (true);

