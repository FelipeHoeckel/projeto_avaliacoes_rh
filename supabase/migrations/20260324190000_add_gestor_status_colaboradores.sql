-- Adicionar as colunas solicitadas para gestor direto e status na tabela colaboradores
ALTER TABLE public.colaboradores ADD COLUMN IF NOT EXISTS gestor_id UUID REFERENCES public.colaboradores(id) ON DELETE SET NULL;
ALTER TABLE public.colaboradores ADD COLUMN IF NOT EXISTS status VARCHAR NOT NULL DEFAULT 'Ativo';

-- Criar índice para otimização da busca por gestor_id na tabela colaboradores
CREATE INDEX IF NOT EXISTS idx_colaboradores_gestor_id ON public.colaboradores USING btree (gestor_id);
