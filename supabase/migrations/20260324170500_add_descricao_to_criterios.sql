-- Adiciona a coluna descricao à tabela criterios_avaliacao
ALTER TABLE public.criterios_avaliacao ADD COLUMN IF NOT EXISTS descricao TEXT;
