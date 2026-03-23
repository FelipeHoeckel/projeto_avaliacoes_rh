-- Adiciona os campos de cargo e setor diretamente na tabela de colaboradores
ALTER TABLE public.colaboradores
ADD COLUMN IF NOT EXISTS cargo_id UUID REFERENCES public.descritivos_funcao(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS setor_id UUID REFERENCES public.setores(id) ON DELETE SET NULL;
