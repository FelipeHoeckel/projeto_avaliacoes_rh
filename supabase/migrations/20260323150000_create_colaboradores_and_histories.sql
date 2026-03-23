-- Criação da tabela colaboradores
CREATE TABLE IF NOT EXISTS public.colaboradores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR NOT NULL,
  cpf VARCHAR UNIQUE,
  email VARCHAR,
  telefone VARCHAR,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Criação da tabela historico_contratos
CREATE TABLE IF NOT EXISTS public.historico_contratos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colaborador_id UUID REFERENCES public.colaboradores(id) ON DELETE CASCADE NOT NULL,
  data_contratacao DATE NOT NULL,
  data_desligamento DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Criação da tabela historico_cargos
CREATE TABLE IF NOT EXISTS public.historico_cargos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colaborador_id UUID REFERENCES public.colaboradores(id) ON DELETE CASCADE NOT NULL,
  descritivo_funcao_id UUID REFERENCES public.descritivos_funcao(id) ON DELETE RESTRICT NOT NULL,
  data_ingresso DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Criação da tabela historico_setores
CREATE TABLE IF NOT EXISTS public.historico_setores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colaborador_id UUID REFERENCES public.colaboradores(id) ON DELETE CASCADE NOT NULL,
  setor_id UUID REFERENCES public.setores(id) ON DELETE RESTRICT NOT NULL,
  data_ingresso DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_historico_contratos_colaborador ON public.historico_contratos (colaborador_id);
CREATE INDEX IF NOT EXISTS idx_historico_cargos_colaborador ON public.historico_cargos (colaborador_id);
CREATE INDEX IF NOT EXISTS idx_historico_setores_colaborador ON public.historico_setores (colaborador_id);

-- Habilitar RLS nas tabelas
ALTER TABLE public.colaboradores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_contratos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_cargos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_setores ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança para colaboradores
DROP POLICY IF EXISTS "Allow authenticated users to read colaboradores" ON public.colaboradores;
CREATE POLICY "Allow authenticated users to read colaboradores" ON public.colaboradores
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert colaboradores" ON public.colaboradores;
CREATE POLICY "Allow authenticated users to insert colaboradores" ON public.colaboradores
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update colaboradores" ON public.colaboradores;
CREATE POLICY "Allow authenticated users to update colaboradores" ON public.colaboradores
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete colaboradores" ON public.colaboradores;
CREATE POLICY "Allow authenticated users to delete colaboradores" ON public.colaboradores
  FOR DELETE TO authenticated USING (true);

-- Políticas de segurança para historico_contratos
DROP POLICY IF EXISTS "Allow authenticated users to read historico_contratos" ON public.historico_contratos;
CREATE POLICY "Allow authenticated users to read historico_contratos" ON public.historico_contratos
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert historico_contratos" ON public.historico_contratos;
CREATE POLICY "Allow authenticated users to insert historico_contratos" ON public.historico_contratos
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update historico_contratos" ON public.historico_contratos;
CREATE POLICY "Allow authenticated users to update historico_contratos" ON public.historico_contratos
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete historico_contratos" ON public.historico_contratos;
CREATE POLICY "Allow authenticated users to delete historico_contratos" ON public.historico_contratos
  FOR DELETE TO authenticated USING (true);

-- Políticas de segurança para historico_cargos
DROP POLICY IF EXISTS "Allow authenticated users to read historico_cargos" ON public.historico_cargos;
CREATE POLICY "Allow authenticated users to read historico_cargos" ON public.historico_cargos
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert historico_cargos" ON public.historico_cargos;
CREATE POLICY "Allow authenticated users to insert historico_cargos" ON public.historico_cargos
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update historico_cargos" ON public.historico_cargos;
CREATE POLICY "Allow authenticated users to update historico_cargos" ON public.historico_cargos
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete historico_cargos" ON public.historico_cargos;
CREATE POLICY "Allow authenticated users to delete historico_cargos" ON public.historico_cargos
  FOR DELETE TO authenticated USING (true);

-- Políticas de segurança para historico_setores
DROP POLICY IF EXISTS "Allow authenticated users to read historico_setores" ON public.historico_setores;
CREATE POLICY "Allow authenticated users to read historico_setores" ON public.historico_setores
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert historico_setores" ON public.historico_setores;
CREATE POLICY "Allow authenticated users to insert historico_setores" ON public.historico_setores
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update historico_setores" ON public.historico_setores;
CREATE POLICY "Allow authenticated users to update historico_setores" ON public.historico_setores
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete historico_setores" ON public.historico_setores;
CREATE POLICY "Allow authenticated users to delete historico_setores" ON public.historico_setores
  FOR DELETE TO authenticated USING (true);
