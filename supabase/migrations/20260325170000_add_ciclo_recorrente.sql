-- Adiciona a coluna ciclo_recorrente na tabela avaliacoes
ALTER TABLE public.avaliacoes ADD COLUMN IF NOT EXISTS ciclo_recorrente BOOLEAN NOT NULL DEFAULT false;

-- Cria a função trigger para gerar uma nova avaliação baseada na recorrência configurada
CREATE OR REPLACE FUNCTION public.handle_recurrent_evaluation()
RETURNS TRIGGER AS $$
DECLARE
  v_dias INT;
BEGIN
  -- Dispara apenas quando o status transiciona para 'Concluído' em um ciclo recorrente
  IF NEW.status = 'Concluído' AND OLD.status != 'Concluído' AND NEW.ciclo_recorrente = true THEN
    -- Recupera a duração em dias do ciclo original
    SELECT dias INTO v_dias FROM public.ciclos_avaliacao WHERE id = NEW.ciclo_id;
    
    IF v_dias IS NOT NULL THEN
      -- Insere uma nova avaliação pendente para perpetuar o ciclo
      INSERT INTO public.avaliacoes (
        colaborador_id,
        gestor_id,
        ciclo,
        ciclo_id,
        data_limite,
        status,
        ciclo_recorrente,
        created_at
      ) VALUES (
        NEW.colaborador_id,
        NEW.gestor_id,
        NEW.ciclo,
        NEW.ciclo_id,
        CURRENT_DATE + v_dias,
        'Pendente',
        true,
        NOW()
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Remove a trigger se ela existir e recria
DROP TRIGGER IF EXISTS trg_recurrent_evaluation ON public.avaliacoes;
CREATE TRIGGER trg_recurrent_evaluation
AFTER UPDATE ON public.avaliacoes
FOR EACH ROW
EXECUTE FUNCTION public.handle_recurrent_evaluation();
