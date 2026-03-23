-- Adicionando novas colunas à tabela dimensoes_avaliacao para suportar Tipo, Peso e Status
ALTER TABLE public.dimensoes_avaliacao
  ADD COLUMN IF NOT EXISTS tipo VARCHAR NOT NULL DEFAULT 'Funcionário',
  ADD COLUMN IF NOT EXISTS peso INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT true;

-- Adicionando trigger de auditoria para rastrear alterações nesta tabela
DROP TRIGGER IF EXISTS trg_audit_dimensoes_avaliacao ON public.dimensoes_avaliacao;
CREATE TRIGGER trg_audit_dimensoes_avaliacao
  AFTER INSERT OR DELETE OR UPDATE ON public.dimensoes_avaliacao
  FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();
