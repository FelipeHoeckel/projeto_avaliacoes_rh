-- Criação da tabela setores
CREATE TABLE IF NOT EXISTS public.setores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR NOT NULL,
  setor_pai_id UUID REFERENCES public.setores(id) ON DELETE SET NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para a tabela setores
CREATE INDEX IF NOT EXISTS idx_setores_nome ON public.setores (nome);
CREATE INDEX IF NOT EXISTS idx_setores_ativo ON public.setores (ativo);

-- Criação da tabela descritivos_funcao
CREATE TABLE IF NOT EXISTS public.descritivos_funcao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR NOT NULL,
  cbo VARCHAR,
  tipo VARCHAR,
  ativo BOOLEAN NOT NULL DEFAULT true,
  eh_cargo_gestao BOOLEAN NOT NULL DEFAULT false,
  missao TEXT,
  atividades_especificas TEXT,
  atividades_gerais TEXT,
  competencia_tecnica TEXT,
  habilidades_aptidoes TEXT,
  autonomia TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para a tabela descritivos_funcao
CREATE INDEX IF NOT EXISTS idx_descritivos_funcao_nome ON public.descritivos_funcao (nome);
CREATE INDEX IF NOT EXISTS idx_descritivos_funcao_ativo ON public.descritivos_funcao (ativo);

-- Habilitar RLS nas tabelas
ALTER TABLE public.setores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.descritivos_funcao ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança para setores
DROP POLICY IF EXISTS "Allow authenticated users to read setores" ON public.setores;
CREATE POLICY "Allow authenticated users to read setores" ON public.setores
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert setores" ON public.setores;
CREATE POLICY "Allow authenticated users to insert setores" ON public.setores
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update setores" ON public.setores;
CREATE POLICY "Allow authenticated users to update setores" ON public.setores
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete setores" ON public.setores;
CREATE POLICY "Allow authenticated users to delete setores" ON public.setores
  FOR DELETE TO authenticated USING (true);

-- Políticas de segurança para descritivos_funcao
DROP POLICY IF EXISTS "Allow authenticated users to read descritivos_funcao" ON public.descritivos_funcao;
CREATE POLICY "Allow authenticated users to read descritivos_funcao" ON public.descritivos_funcao
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert descritivos_funcao" ON public.descritivos_funcao;
CREATE POLICY "Allow authenticated users to insert descritivos_funcao" ON public.descritivos_funcao
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update descritivos_funcao" ON public.descritivos_funcao;
CREATE POLICY "Allow authenticated users to update descritivos_funcao" ON public.descritivos_funcao
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete descritivos_funcao" ON public.descritivos_funcao;
CREATE POLICY "Allow authenticated users to delete descritivos_funcao" ON public.descritivos_funcao
  FOR DELETE TO authenticated USING (true);
