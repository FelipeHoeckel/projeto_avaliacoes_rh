-- Limpa a tabela de avaliações (removerá notas, respostas e notificações vinculadas via CASCADE)
DELETE FROM public.avaliacoes;

-- Limpa a tabela de colaboradores (removerá históricos, agendamentos, pdis e próximas avaliações vinculadas via CASCADE)
-- O campo gestor_id na tabela setores será setado como NULL automaticamente, preservando os setores cadastrados.
DELETE FROM public.colaboradores;
