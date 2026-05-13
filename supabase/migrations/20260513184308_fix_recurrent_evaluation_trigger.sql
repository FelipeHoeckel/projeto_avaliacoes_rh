CREATE OR REPLACE FUNCTION public.handle_recurrent_evaluation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  v_dias INT;
BEGIN
  -- Dispara apenas quando o status transiciona para 'Concluído' em um ciclo recorrente
  IF NEW.status = 'Concluído' AND OLD.status != 'Concluído' AND NEW.ciclo_recorrente = true THEN
    -- Recupera a duração em dias do ciclo original
    SELECT dias INTO v_dias FROM public.ciclos_avaliacao WHERE nome = NEW.ciclo LIMIT 1;
    
    IF v_dias IS NOT NULL THEN
      -- Insere uma nova avaliação pendente para perpetuar o ciclo
      INSERT INTO public.avaliacoes (
        colaborador_id,
        gestor_id,
        ciclo,
        data_limite,
        data_vencimento,
        status,
        ciclo_recorrente,
        tipo_ciclo,
        created_at
      ) VALUES (
        NEW.colaborador_id,
        NEW.gestor_id,
        NEW.ciclo,
        CURRENT_DATE + v_dias,
        CURRENT_DATE + v_dias,
        'Pendente',
        true,
        NEW.tipo_ciclo,
        NOW()
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$function$
