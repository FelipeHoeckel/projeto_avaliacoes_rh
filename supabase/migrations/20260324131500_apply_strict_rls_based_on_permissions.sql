-- Helper functions for RLS logic

CREATE OR REPLACE FUNCTION public.get_user_role(p_uid UUID)
RETURNS VARCHAR AS $$
DECLARE
    v_role VARCHAR;
BEGIN
    SELECT role INTO v_role FROM public.usuarios WHERE id = p_uid;
    RETURN v_role;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.has_feature_permission(p_uid UUID, p_feature VARCHAR)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.permissoes_usuario 
        WHERE usuario_id = p_uid 
          AND funcionalidade = p_feature 
          AND permissao = true 
          AND setor_id IS NULL
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_user_accessible_sectors(p_uid UUID)
RETURNS SETOF UUID AS $$
DECLARE
    v_user_email VARCHAR;
    v_colab_id UUID;
    v_colab_setor UUID;
BEGIN
    SELECT email INTO v_user_email FROM public.usuarios WHERE id = p_uid;
    SELECT id, setor_id INTO v_colab_id, v_colab_setor FROM public.colaboradores WHERE email = v_user_email;

    -- Sector the user belongs to
    IF v_colab_setor IS NOT NULL THEN
        RETURN NEXT v_colab_setor;
    END IF;

    -- Sectors the user manages
    IF v_colab_id IS NOT NULL THEN
        RETURN QUERY SELECT id FROM public.setores WHERE gestor_id = v_colab_id;
    END IF;

    -- Sectors granted explicitly
    RETURN QUERY SELECT setor_id FROM public.permissoes_usuario WHERE usuario_id = p_uid AND setor_id IS NOT NULL AND permissao = true;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ==========================================
-- Apply RLS to colaboradores
-- ==========================================
DROP POLICY IF EXISTS "Allow authenticated users to read colaboradores" ON public.colaboradores;
DROP POLICY IF EXISTS "Allow authenticated users to insert colaboradores" ON public.colaboradores;
DROP POLICY IF EXISTS "Allow authenticated users to update colaboradores" ON public.colaboradores;
DROP POLICY IF EXISTS "Allow authenticated users to delete colaboradores" ON public.colaboradores;

CREATE POLICY "rls_colaboradores_select" ON public.colaboradores FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
    OR (
        public.has_feature_permission(auth.uid(), 'colaboradores')
        AND setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
    )
);

CREATE POLICY "rls_colaboradores_insert" ON public.colaboradores FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin'
    OR (
        public.has_feature_permission(auth.uid(), 'colaboradores')
        AND setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
    )
);

CREATE POLICY "rls_colaboradores_update" ON public.colaboradores FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR (
        public.has_feature_permission(auth.uid(), 'colaboradores')
        AND setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
    )
);

CREATE POLICY "rls_colaboradores_delete" ON public.colaboradores FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR (
        public.has_feature_permission(auth.uid(), 'colaboradores')
        AND setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
    )
);

-- ==========================================
-- Apply RLS to setores
-- ==========================================
DROP POLICY IF EXISTS "Allow authenticated users to read setores" ON public.setores;
DROP POLICY IF EXISTS "Allow authenticated users to insert setores" ON public.setores;
DROP POLICY IF EXISTS "Allow authenticated users to update setores" ON public.setores;
DROP POLICY IF EXISTS "Allow authenticated users to delete setores" ON public.setores;

CREATE POLICY "rls_setores_select" ON public.setores FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR public.has_feature_permission(auth.uid(), 'setores')
    OR public.has_feature_permission(auth.uid(), 'colaboradores')
    OR id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
);

CREATE POLICY "rls_setores_insert" ON public.setores FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'setores')
);

CREATE POLICY "rls_setores_update" ON public.setores FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'setores')
);

CREATE POLICY "rls_setores_delete" ON public.setores FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'setores')
);

-- ==========================================
-- Apply RLS to descritivos_funcao
-- ==========================================
DROP POLICY IF EXISTS "Allow authenticated users to read descritivos_funcao" ON public.descritivos_funcao;
DROP POLICY IF EXISTS "Allow authenticated users to insert descritivos_funcao" ON public.descritivos_funcao;
DROP POLICY IF EXISTS "Allow authenticated users to update descritivos_funcao" ON public.descritivos_funcao;
DROP POLICY IF EXISTS "Allow authenticated users to delete descritivos_funcao" ON public.descritivos_funcao;

CREATE POLICY "rls_descritivos_select" ON public.descritivos_funcao FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR public.has_feature_permission(auth.uid(), 'descritivos')
    OR public.has_feature_permission(auth.uid(), 'colaboradores')
);

CREATE POLICY "rls_descritivos_insert" ON public.descritivos_funcao FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'descritivos')
);

CREATE POLICY "rls_descritivos_update" ON public.descritivos_funcao FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'descritivos')
);

CREATE POLICY "rls_descritivos_delete" ON public.descritivos_funcao FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'descritivos')
);

-- ==========================================
-- Apply RLS to dimensoes_avaliacao
-- ==========================================
DROP POLICY IF EXISTS "Allow authenticated users to read dimensoes_avaliacao" ON public.dimensoes_avaliacao;
DROP POLICY IF EXISTS "Allow authenticated users to insert dimensoes_avaliacao" ON public.dimensoes_avaliacao;
DROP POLICY IF EXISTS "Allow authenticated users to update dimensoes_avaliacao" ON public.dimensoes_avaliacao;
DROP POLICY IF EXISTS "Allow authenticated users to delete dimensoes_avaliacao" ON public.dimensoes_avaliacao;

CREATE POLICY "rls_dimensoes_select" ON public.dimensoes_avaliacao FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR public.has_feature_permission(auth.uid(), 'dimensoes')
    OR public.has_feature_permission(auth.uid(), 'criterios')
    OR public.has_feature_permission(auth.uid(), 'avaliacoes')
);

CREATE POLICY "rls_dimensoes_insert" ON public.dimensoes_avaliacao FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'dimensoes')
);

CREATE POLICY "rls_dimensoes_update" ON public.dimensoes_avaliacao FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'dimensoes')
);

CREATE POLICY "rls_dimensoes_delete" ON public.dimensoes_avaliacao FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'dimensoes')
);

-- ==========================================
-- Apply RLS to criterios_avaliacao
-- ==========================================
DROP POLICY IF EXISTS "Allow authenticated users to read criterios_avaliacao" ON public.criterios_avaliacao;
DROP POLICY IF EXISTS "Allow authenticated users to insert criterios_avaliacao" ON public.criterios_avaliacao;
DROP POLICY IF EXISTS "Allow authenticated users to update criterios_avaliacao" ON public.criterios_avaliacao;
DROP POLICY IF EXISTS "Allow authenticated users to delete criterios_avaliacao" ON public.criterios_avaliacao;

CREATE POLICY "rls_criterios_select" ON public.criterios_avaliacao FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR public.has_feature_permission(auth.uid(), 'criterios')
    OR public.has_feature_permission(auth.uid(), 'avaliacoes')
);

CREATE POLICY "rls_criterios_insert" ON public.criterios_avaliacao FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'criterios')
);

CREATE POLICY "rls_criterios_update" ON public.criterios_avaliacao FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'criterios')
);

CREATE POLICY "rls_criterios_delete" ON public.criterios_avaliacao FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR public.has_feature_permission(auth.uid(), 'criterios')
);

-- ==========================================
-- Apply RLS to criterios_avaliacao_colaborador (avaliacoes)
-- ==========================================
DROP POLICY IF EXISTS "Allow authenticated users to read criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;
DROP POLICY IF EXISTS "Allow authenticated users to insert criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;
DROP POLICY IF EXISTS "Allow authenticated users to update criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;
DROP POLICY IF EXISTS "Allow authenticated users to delete criterios_avaliacao_colaborador" ON public.criterios_avaliacao_colaborador;

CREATE POLICY "rls_crit_colab_select" ON public.criterios_avaliacao_colaborador FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR colaborador_id IN (SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))
    OR (
        public.has_feature_permission(auth.uid(), 'avaliacoes')
        AND colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
        )
    )
);

CREATE POLICY "rls_crit_colab_insert" ON public.criterios_avaliacao_colaborador FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin'
    OR (
        public.has_feature_permission(auth.uid(), 'avaliacoes')
        AND colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
        )
    )
);

CREATE POLICY "rls_crit_colab_update" ON public.criterios_avaliacao_colaborador FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR (
        public.has_feature_permission(auth.uid(), 'avaliacoes')
        AND colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
        )
    )
);

CREATE POLICY "rls_crit_colab_delete" ON public.criterios_avaliacao_colaborador FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR (
        public.has_feature_permission(auth.uid(), 'avaliacoes')
        AND colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))
        )
    )
);

-- ==========================================
-- Apply RLS to historico_cargos, historico_contratos, historico_setores
-- ==========================================
DROP POLICY IF EXISTS "Allow authenticated users to read historico_cargos" ON public.historico_cargos;
DROP POLICY IF EXISTS "Allow authenticated users to insert historico_cargos" ON public.historico_cargos;
DROP POLICY IF EXISTS "Allow authenticated users to update historico_cargos" ON public.historico_cargos;
DROP POLICY IF EXISTS "Allow authenticated users to delete historico_cargos" ON public.historico_cargos;

CREATE POLICY "rls_hist_cargos_select" ON public.historico_cargos FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR colaborador_id IN (SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))
    OR (
        public.has_feature_permission(auth.uid(), 'colaboradores')
        AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid())))
    )
);
CREATE POLICY "rls_hist_cargos_insert" ON public.historico_cargos FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_cargos_update" ON public.historico_cargos FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_cargos_delete" ON public.historico_cargos FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);

-- Apply to historico_contratos
DROP POLICY IF EXISTS "Allow authenticated users to read historico_contratos" ON public.historico_contratos;
DROP POLICY IF EXISTS "Allow authenticated users to insert historico_contratos" ON public.historico_contratos;
DROP POLICY IF EXISTS "Allow authenticated users to update historico_contratos" ON public.historico_contratos;
DROP POLICY IF EXISTS "Allow authenticated users to delete historico_contratos" ON public.historico_contratos;

CREATE POLICY "rls_hist_contratos_select" ON public.historico_contratos FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR colaborador_id IN (SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))
    OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_contratos_insert" ON public.historico_contratos FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_contratos_update" ON public.historico_contratos FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_contratos_delete" ON public.historico_contratos FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);

-- Apply to historico_setores
DROP POLICY IF EXISTS "Allow authenticated users to read historico_setores" ON public.historico_setores;
DROP POLICY IF EXISTS "Allow authenticated users to insert historico_setores" ON public.historico_setores;
DROP POLICY IF EXISTS "Allow authenticated users to update historico_setores" ON public.historico_setores;
DROP POLICY IF EXISTS "Allow authenticated users to delete historico_setores" ON public.historico_setores;

CREATE POLICY "rls_hist_setores_select" ON public.historico_setores FOR SELECT TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin'
    OR colaborador_id IN (SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid()))
    OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_setores_insert" ON public.historico_setores FOR INSERT TO authenticated WITH CHECK (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_setores_update" ON public.historico_setores FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
CREATE POLICY "rls_hist_setores_delete" ON public.historico_setores FOR DELETE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'Admin' OR (public.has_feature_permission(auth.uid(), 'colaboradores') AND colaborador_id IN (SELECT id FROM public.colaboradores WHERE setor_id IN (SELECT public.get_user_accessible_sectors(auth.uid()))))
);
