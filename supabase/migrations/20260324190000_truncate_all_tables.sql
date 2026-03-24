-- Limpa todas as tabelas de negócio do sistema (mantendo a estrutura)
TRUNCATE TABLE 
  public.audit_log,
  public.notas_avaliacao,
  public.notificacoes,
  public.pdis,
  public.avaliacoes,
  public.historico_contratos,
  public.historico_cargos,
  public.historico_setores,
  public.criterios_avaliacao_colaborador,
  public.criterios_avaliacao,
  public.dimensoes_avaliacao,
  public.colaboradores,
  public.descritivos_funcao,
  public.setores,
  public.permissoes_usuario
CASCADE;

-- Remove todos os usuários do sistema, EXCETO o administrador principal
-- Isso garante que você não perca o acesso ao sistema
DELETE FROM auth.users WHERE email != 'felipe.hoeckel@dicorpo.com.br';
