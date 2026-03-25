-- Adiciona novas colunas
ALTER TABLE public.historico_setores
ADD COLUMN IF NOT EXISTS ciclo_avaliacao_id UUID REFERENCES public.ciclos_avaliacao(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS status_ciclo VARCHAR NOT NULL DEFAULT 'Ativo';

-- Cria o índice em status_ciclo
CREATE INDEX IF NOT EXISTS idx_historico_setores_status_ciclo ON public.historico_setores (status_ciclo);

-- Cria a função e o trigger para inativar o ciclo anterior
CREATE OR REPLACE FUNCTION public.inativar_ciclo_anterior_setor()
RETURNS trigger AS $$
BEGIN
    -- Marca os registros anteriores do mesmo colaborador como 'Inativo'
    UPDATE public.historico_setores
    SET status_ciclo = 'Inativo'
    WHERE colaborador_id = NEW.colaborador_id
      AND id != NEW.id
      AND status_ciclo = 'Ativo';
      
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_inativar_ciclo_anterior_setor ON public.historico_setores;
CREATE TRIGGER trg_inativar_ciclo_anterior_setor
AFTER INSERT ON public.historico_setores
FOR EACH ROW EXECUTE FUNCTION public.inativar_ciclo_anterior_setor();
