-- robust Postgres function to handle the audit logging directly and synchronously
CREATE OR REPLACE FUNCTION public.fn_audit_logger()
RETURNS trigger AS $$
DECLARE
  v_user_id UUID;
  v_entity_id UUID;
  v_entity_name VARCHAR;
  v_old_data JSONB;
  v_new_data JSONB;
  v_changed_fields TEXT;
  v_old_value TEXT;
  v_new_value TEXT;
BEGIN
  v_user_id := auth.uid();
  
  IF TG_OP = 'DELETE' THEN
    v_entity_id := OLD.id;
    v_old_data := to_jsonb(OLD);
    v_new_data := NULL;
  ELSE
    v_entity_id := NEW.id;
    v_new_data := to_jsonb(NEW);
    IF TG_OP = 'UPDATE' THEN
      v_old_data := to_jsonb(OLD);
    ELSE
      v_old_data := NULL;
    END IF;
  END IF;

  -- Attempt to extract a meaningful entity_name
  IF v_new_data ? 'nome' THEN
    v_entity_name := v_new_data->>'nome';
  ELSIF v_new_data ? 'titulo' THEN
    v_entity_name := v_new_data->>'titulo';
  ELSIF v_old_data ? 'nome' THEN
    v_entity_name := v_old_data->>'nome';
  ELSIF v_old_data ? 'titulo' THEN
    v_entity_name := v_old_data->>'titulo';
  ELSE
    v_entity_name := TG_TABLE_NAME || ' ' || left(v_entity_id::text, 8);
  END IF;

  -- Determine changes
  IF TG_OP = 'UPDATE' THEN
    SELECT string_agg(key, ', ') INTO v_changed_fields
    FROM jsonb_each(v_new_data)
    WHERE v_new_data->key IS DISTINCT FROM v_old_data->key
      AND key NOT IN ('updated_at', 'created_at');
      
    IF v_changed_fields IS NULL THEN
      RETURN NEW; -- No meaningful changes
    END IF;
    
    v_old_value := v_old_data::text;
    v_new_value := v_new_data::text;
  ELSIF TG_OP = 'INSERT' THEN
    v_changed_fields := 'todos';
    v_old_value := NULL;
    v_new_value := v_new_data::text;
  ELSIF TG_OP = 'DELETE' THEN
    v_changed_fields := 'todos';
    v_old_value := v_old_data::text;
    v_new_value := NULL;
  END IF;

  INSERT INTO public.audit_log (
    user_id,
    entity_type,
    entity_id,
    entity_name,
    field_changed,
    old_value,
    new_value,
    action
  ) VALUES (
    v_user_id,
    TG_TABLE_NAME,
    v_entity_id,
    COALESCE(v_entity_name, 'Desconhecido'),
    COALESCE(v_changed_fields, ''),
    v_old_value,
    v_new_value,
    TG_OP
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach triggers to the specified tables
DROP TRIGGER IF EXISTS trg_audit_setores ON public.setores;
CREATE TRIGGER trg_audit_setores
AFTER INSERT OR UPDATE OR DELETE ON public.setores
FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();

DROP TRIGGER IF EXISTS trg_audit_descritivos_funcao ON public.descritivos_funcao;
CREATE TRIGGER trg_audit_descritivos_funcao
AFTER INSERT OR UPDATE OR DELETE ON public.descritivos_funcao
FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();

DROP TRIGGER IF EXISTS trg_audit_colaboradores ON public.colaboradores;
CREATE TRIGGER trg_audit_colaboradores
AFTER INSERT OR UPDATE OR DELETE ON public.colaboradores
FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();

DROP TRIGGER IF EXISTS trg_audit_historico_contratos ON public.historico_contratos;
CREATE TRIGGER trg_audit_historico_contratos
AFTER INSERT OR UPDATE OR DELETE ON public.historico_contratos
FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();

DROP TRIGGER IF EXISTS trg_audit_historico_cargos ON public.historico_cargos;
CREATE TRIGGER trg_audit_historico_cargos
AFTER INSERT OR UPDATE OR DELETE ON public.historico_cargos
FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();

DROP TRIGGER IF EXISTS trg_audit_historico_setores ON public.historico_setores;
CREATE TRIGGER trg_audit_historico_setores
AFTER INSERT OR UPDATE OR DELETE ON public.historico_setores
FOR EACH ROW EXECUTE FUNCTION public.fn_audit_logger();

-- Insert initial mock data to avoid empty states
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.audit_log LIMIT 1) THEN
    INSERT INTO public.audit_log (user_id, entity_type, entity_id, entity_name, field_changed, old_value, new_value, action, timestamp)
    VALUES 
      (NULL, 'setores', gen_random_uuid(), 'Tecnologia da Informação', 'todos', NULL, '{"nome": "Tecnologia da Informação"}', 'INSERT', NOW() - INTERVAL '1 day'),
      (NULL, 'descritivos_funcao', gen_random_uuid(), 'Analista Desenvolvedor', 'todos', NULL, '{"nome": "Analista Desenvolvedor"}', 'INSERT', NOW() - INTERVAL '5 hours'),
      (NULL, 'colaboradores', gen_random_uuid(), 'Exemplo de Colaborador', 'cargo_id, telefone', '{"cargo_id": null, "telefone": null}', '{"cargo_id": "abc", "telefone": "123456789"}', 'UPDATE', NOW() - INTERVAL '2 hours');
  END IF;
END $$;
