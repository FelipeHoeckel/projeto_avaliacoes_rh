DO $$
DECLARE
    av RECORD;
    v_gestor_id UUID;
    v_colab_setor UUID;
    v_setor_pai UUID;
    v_eh_gestor BOOLEAN;
BEGIN
    FOR av IN SELECT id, colaborador_id FROM public.avaliacoes WHERE gestor_id IS NULL LOOP
        v_gestor_id := NULL;
        
        -- get colab info
        SELECT eh_gestor INTO v_eh_gestor FROM public.colaboradores WHERE id = av.colaborador_id;
        
        -- get colab active sector
        SELECT setor_id INTO v_colab_setor FROM public.historico_setores 
        WHERE colaborador_id = av.colaborador_id AND status = 'Ativo' 
        ORDER BY created_at DESC LIMIT 1;
        
        IF v_colab_setor IS NOT NULL THEN
            IF v_eh_gestor THEN
                -- if colab is gestor, get parent sector's gestor
                SELECT setor_pai_id INTO v_setor_pai FROM public.setores WHERE id = v_colab_setor;
                IF v_setor_pai IS NOT NULL THEN
                    SELECT gestor_id INTO v_gestor_id FROM public.setores WHERE id = v_setor_pai;
                END IF;
            ELSE
                -- if colab is not gestor, get sector's gestor
                SELECT gestor_id INTO v_gestor_id FROM public.setores WHERE id = v_colab_setor;
            END IF;
        END IF;

        IF v_gestor_id IS NOT NULL AND v_gestor_id != av.colaborador_id THEN
            UPDATE public.avaliacoes SET gestor_id = v_gestor_id WHERE id = av.id;
        END IF;
    END LOOP;
END $$;
