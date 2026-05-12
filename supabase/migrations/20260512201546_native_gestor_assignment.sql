-- Drop webhook triggers
DROP TRIGGER IF EXISTS trg_assign_gestor_to_setor ON public.historico_setores;
DROP TRIGGER IF EXISTS trigger_update_gestor_id_setor_insert_update ON public.colaboradores;

-- Native function to handle gestor assignment when historico_setores changes
CREATE OR REPLACE FUNCTION public.native_assign_gestor_to_setor()
RETURNS trigger AS $$
DECLARE
    v_eh_gestor boolean;
    v_status_colab character varying;
    v_old_eh_gestor boolean;
    v_old_status_colab character varying;
BEGIN
    -- Check if it's an active sector record
    IF NEW.status = 'Ativo' THEN
        -- Get the collaborator's role
        SELECT eh_gestor, status INTO v_eh_gestor, v_status_colab 
        FROM public.colaboradores 
        WHERE id = NEW.colaborador_id;
        
        IF v_eh_gestor = true AND v_status_colab = 'Ativo' THEN
            -- Set the gestor_id for the sector
            UPDATE public.setores SET gestor_id = NEW.colaborador_id WHERE id = NEW.setor_id;
        END IF;
    END IF;

    -- If UPDATE and the collaborator changed (very rare but possible)
    IF TG_OP = 'UPDATE' AND OLD.colaborador_id IS DISTINCT FROM NEW.colaborador_id THEN
        SELECT eh_gestor, status INTO v_old_eh_gestor, v_old_status_colab 
        FROM public.colaboradores 
        WHERE id = OLD.colaborador_id;

        IF v_old_eh_gestor = true AND v_old_status_colab = 'Ativo' THEN
            -- Remove if they were the gestor
            UPDATE public.setores SET gestor_id = NULL 
            WHERE id = OLD.setor_id AND gestor_id = OLD.colaborador_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_native_assign_gestor_to_setor
AFTER INSERT OR UPDATE ON public.historico_setores
FOR EACH ROW EXECUTE FUNCTION public.native_assign_gestor_to_setor();

-- Native function to handle gestor assignment when colaboradores changes
CREATE OR REPLACE FUNCTION public.native_update_gestor_id_setor()
RETURNS trigger AS $$
DECLARE
    v_setor_id uuid;
BEGIN
    -- If they lost the gestor role, remove them from sectors
    IF TG_OP = 'UPDATE' AND OLD.eh_gestor = true AND NEW.eh_gestor = false THEN
        UPDATE public.setores SET gestor_id = NULL WHERE gestor_id = NEW.id;
    END IF;

    -- If they gained the gestor role (or were just inserted as a gestor)
    IF NEW.eh_gestor = true AND NEW.status = 'Ativo' THEN
        -- Find their active sector
        SELECT setor_id INTO v_setor_id 
        FROM public.historico_setores 
        WHERE colaborador_id = NEW.id AND status = 'Ativo'
        ORDER BY created_at DESC LIMIT 1;
        
        IF v_setor_id IS NOT NULL THEN
            UPDATE public.setores SET gestor_id = NEW.id WHERE id = v_setor_id;
        END IF;
    END IF;

    -- If they were deactivated
    IF TG_OP = 'UPDATE' AND OLD.status = 'Ativo' AND NEW.status != 'Ativo' THEN
        UPDATE public.setores SET gestor_id = NULL WHERE gestor_id = NEW.id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_native_update_gestor_id_setor
AFTER INSERT OR UPDATE ON public.colaboradores
FOR EACH ROW EXECUTE FUNCTION public.native_update_gestor_id_setor();

-- Let's also do a backfill to ensure sectors have the correct gestor right away
DO $$
DECLARE
    r RECORD;
BEGIN
    -- Clear current gestors to be safe
    UPDATE public.setores SET gestor_id = NULL;
    
    -- Assign new gestors based on active historico_setores
    FOR r IN 
        SELECT hs.setor_id, hs.colaborador_id 
        FROM public.historico_setores hs
        JOIN public.colaboradores c ON hs.colaborador_id = c.id
        WHERE hs.status = 'Ativo' AND c.eh_gestor = true AND c.status = 'Ativo'
        ORDER BY hs.created_at ASC
    LOOP
        UPDATE public.setores SET gestor_id = r.colaborador_id WHERE id = r.setor_id;
    END LOOP;
END $$;
