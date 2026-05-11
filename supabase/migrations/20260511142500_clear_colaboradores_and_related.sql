DO $$
BEGIN
  -- 1. Limpar tabela de ciclos de avaliação (ciclos de teste)
  DELETE FROM public.ciclos_avaliacao;

  -- 2. Limpar dados relacionados explicitamente para garantir que tudo fique zerado
  DELETE FROM public.historico_contratos;
  DELETE FROM public.historico_setores;
  DELETE FROM public.historico_cargos;
  
  DELETE FROM public.notas_avaliacao;
  DELETE FROM public.respostas_avaliacao;
  DELETE FROM public.avaliacoes;

  DELETE FROM public.pdis;
  DELETE FROM public.agendamentos_recorrentes;
  DELETE FROM public.proximas_avaliacoes;
  DELETE FROM public.criterios_avaliacao_colaborador;
  DELETE FROM public.notificacoes;

  -- 3. Limpar a tabela principal de colaboradores
  DELETE FROM public.colaboradores;
END $$;
