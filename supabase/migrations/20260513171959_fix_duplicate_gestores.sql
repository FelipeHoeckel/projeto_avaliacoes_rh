DO $$
DECLARE
    r RECORD;
    v_keep_id UUID;
BEGIN
    FOR r IN 
        SELECT hs.setor_id, count(hs.colaborador_id) as qtd
        FROM public.historico_setores hs
        JOIN public.colaboradores c ON hs.colaborador_id = c.id
        WHERE hs.status = 'Ativo' AND c.eh_gestor = true AND c.status = 'Ativo'
        GROUP BY hs.setor_id
        HAVING count(hs.colaborador_id) > 1
    LOOP
        -- Find the newest gestor for this sector
        SELECT hs.colaborador_id INTO v_keep_id
        FROM public.historico_setores hs
        JOIN public.colaboradores c ON hs.colaborador_id = c.id
        WHERE hs.setor_id = r.setor_id AND hs.status = 'Ativo' AND c.eh_gestor = true AND c.status = 'Ativo'
        ORDER BY hs.data_ingresso DESC, hs.created_at DESC
        LIMIT 1;

        -- Remove the gestor flag from the others
        UPDATE public.colaboradores
        SET eh_gestor = false
        WHERE id IN (
            SELECT hs.colaborador_id
            FROM public.historico_setores hs
            JOIN public.colaboradores c ON hs.colaborador_id = c.id
            WHERE hs.setor_id = r.setor_id AND hs.status = 'Ativo' AND c.eh_gestor = true AND c.status = 'Ativo'
              AND hs.colaborador_id != v_keep_id
        );
    END LOOP;
END $$;
