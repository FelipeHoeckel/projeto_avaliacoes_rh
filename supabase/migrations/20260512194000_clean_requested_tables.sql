-- Adicionar coluna data_limite que estava faltando na tabela avaliacoes e causando erro 42703
ALTER TABLE public.avaliacoes ADD COLUMN IF NOT EXISTS data_limite DATE;

-- Adicionar coluna proxima_avaliacao que estava faltando na tabela colaboradores e causando erro 42703 no trigger
ALTER TABLE public.colaboradores ADD COLUMN IF NOT EXISTS proxima_avaliacao DATE;

-- Executar a limpeza das tabelas solicitadas
DO $$
BEGIN
  DELETE FROM public.avaliacoes;
  DELETE FROM public.historico_cargos;
  DELETE FROM public.historico_setores;
  DELETE FROM public.historico_contratos;
  DELETE FROM public.colaboradores;
END $$;
