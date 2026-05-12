-- Adicionar coluna data_limite que estava faltando na tabela avaliacoes e causando erro 42703
ALTER TABLE public.avaliacoes ADD COLUMN IF NOT EXISTS data_limite DATE;

-- Executar a limpeza das tabelas solicitadas
DO $$
BEGIN
  DELETE FROM public.avaliacoes;
  DELETE FROM public.historico_cargos;
  DELETE FROM public.historico_setores;
  DELETE FROM public.historico_contratos;
  DELETE FROM public.colaboradores;
END $$;
