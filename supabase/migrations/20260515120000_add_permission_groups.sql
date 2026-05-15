DO $$
BEGIN
  CREATE TABLE IF NOT EXISTS public.grupos_permissao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR NOT NULL,
    descricao TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS public.permissoes_grupo (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grupo_id UUID NOT NULL REFERENCES public.grupos_permissao(id) ON DELETE CASCADE,
    funcionalidade VARCHAR NOT NULL,
    permissao BOOLEAN NOT NULL DEFAULT false,
    nivel_acesso VARCHAR,
    usuarios_especificos JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(grupo_id, funcionalidade)
  );

  ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS grupo_id UUID REFERENCES public.grupos_permissao(id) ON DELETE SET NULL;

  ALTER TABLE public.permissoes_usuario ADD COLUMN IF NOT EXISTS nivel_acesso VARCHAR;
  ALTER TABLE public.permissoes_usuario ADD COLUMN IF NOT EXISTS usuarios_especificos JSONB DEFAULT '[]'::jsonb;
END $$;

ALTER TABLE public.grupos_permissao ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own group" ON public.grupos_permissao;
CREATE POLICY "Users read own group" ON public.grupos_permissao
  FOR SELECT TO authenticated USING (
    id IN (SELECT grupo_id FROM public.usuarios WHERE id = auth.uid()) 
    OR get_user_role(auth.uid()) = 'Admin'
  );
DROP POLICY IF EXISTS "Admins manage grupos" ON public.grupos_permissao;
CREATE POLICY "Admins manage grupos" ON public.grupos_permissao
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) = 'Admin');

ALTER TABLE public.permissoes_grupo ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own group perms" ON public.permissoes_grupo;
CREATE POLICY "Users read own group perms" ON public.permissoes_grupo
  FOR SELECT TO authenticated USING (
    grupo_id IN (SELECT grupo_id FROM public.usuarios WHERE id = auth.uid())
    OR get_user_role(auth.uid()) = 'Admin'
  );
DROP POLICY IF EXISTS "Admins manage permissoes_grupo" ON public.permissoes_grupo;
CREATE POLICY "Admins manage permissoes_grupo" ON public.permissoes_grupo
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) = 'Admin');

CREATE OR REPLACE FUNCTION public.get_feature_access_level(p_uid uuid, p_feature character varying)
RETURNS varchar
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $function$
DECLARE
    v_user_perm record;
    v_group_perm record;
BEGIN
    SELECT permissao, nivel_acesso INTO v_user_perm FROM public.permissoes_usuario 
    WHERE usuario_id = p_uid AND funcionalidade = p_feature AND setor_id IS NULL;
    
    IF v_user_perm IS NOT NULL THEN
        IF v_user_perm.permissao = true THEN
            RETURN COALESCE(v_user_perm.nivel_acesso, 'equipe');
        ELSE
            RETURN 'nenhum';
        END IF;
    END IF;

    SELECT pg.permissao, pg.nivel_acesso INTO v_group_perm 
    FROM public.permissoes_grupo pg
    JOIN public.usuarios u ON u.grupo_id = pg.grupo_id
    WHERE u.id = p_uid AND pg.funcionalidade = p_feature;

    IF v_group_perm IS NOT NULL THEN
        IF v_group_perm.permissao = true THEN
            RETURN COALESCE(v_group_perm.nivel_acesso, 'equipe');
        ELSE
            RETURN 'nenhum';
        END IF;
    END IF;

    RETURN 'equipe'; 
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_feature_specific_users(p_uid uuid, p_feature character varying)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $function$
DECLARE
    v_user_perm record;
    v_group_perm record;
BEGIN
    SELECT permissao, usuarios_especificos INTO v_user_perm FROM public.permissoes_usuario 
    WHERE usuario_id = p_uid AND funcionalidade = p_feature AND setor_id IS NULL;
    
    IF v_user_perm IS NOT NULL AND v_user_perm.permissao = true THEN
        RETURN COALESCE(v_user_perm.usuarios_especificos, '[]'::jsonb);
    END IF;

    SELECT pg.permissao, pg.usuarios_especificos INTO v_group_perm 
    FROM public.permissoes_grupo pg
    JOIN public.usuarios u ON u.grupo_id = pg.grupo_id
    WHERE u.id = p_uid AND pg.funcionalidade = p_feature;

    IF v_group_perm IS NOT NULL AND v_group_perm.permissao = true THEN
        RETURN COALESCE(v_group_perm.usuarios_especificos, '[]'::jsonb);
    END IF;

    RETURN '[]'::jsonb;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_max_access_level(p_uid uuid, p_features varchar[])
RETURNS varchar
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $function$
DECLARE
    f varchar;
    lvl varchar;
    has_todos boolean := false;
    has_equipe boolean := false;
    has_especificos boolean := false;
    has_proprio boolean := false;
BEGIN
    FOREACH f IN ARRAY p_features
    LOOP
        lvl := public.get_feature_access_level(p_uid, f);
        IF lvl = 'todos' THEN has_todos := true; END IF;
        IF lvl = 'equipe' THEN has_equipe := true; END IF;
        IF lvl = 'especificos' THEN has_especificos := true; END IF;
        IF lvl = 'proprio' THEN has_proprio := true; END IF;
    END LOOP;

    IF has_todos THEN RETURN 'todos'; END IF;
    IF has_equipe THEN RETURN 'equipe'; END IF;
    IF has_especificos THEN RETURN 'especificos'; END IF;
    IF has_proprio THEN RETURN 'proprio'; END IF;
    RETURN 'nenhum';
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_combined_specific_users(p_uid uuid, p_features varchar[])
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $function$
DECLARE
    f varchar;
    res jsonb := '[]'::jsonb;
    arr jsonb;
BEGIN
    FOREACH f IN ARRAY p_features
    LOOP
        arr := public.get_feature_specific_users(p_uid, f);
        res := res || arr;
    END LOOP;
    RETURN res;
END;
$function$;

CREATE OR REPLACE FUNCTION public.has_feature_permission(p_uid uuid, p_feature character varying)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $function$
DECLARE
    v_user_perm boolean;
BEGIN
    SELECT permissao INTO v_user_perm FROM public.permissoes_usuario 
    WHERE usuario_id = p_uid AND funcionalidade = p_feature AND setor_id IS NULL;
    
    IF v_user_perm IS NOT NULL THEN
        RETURN v_user_perm;
    END IF;

    RETURN EXISTS (
        SELECT 1 FROM public.permissoes_grupo pg
        JOIN public.usuarios u ON u.grupo_id = pg.grupo_id
        WHERE u.id = p_uid
          AND pg.funcionalidade = p_feature
          AND pg.permissao = true
    );
END;
$function$;

DROP POLICY IF EXISTS "Allow authenticated users to read avaliacoes" ON public.avaliacoes;
CREATE POLICY "Allow authenticated users to read avaliacoes" ON public.avaliacoes
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid()) = 'Admin') 
    OR 
    (get_max_access_level(auth.uid(), ARRAY['avaliacoes', 'pdc']) = 'todos')
    OR
    (get_max_access_level(auth.uid(), ARRAY['avaliacoes', 'pdc']) = 'especificos' AND colaborador_id IN (SELECT jsonb_array_elements_text(get_combined_specific_users(auth.uid(), ARRAY['avaliacoes', 'pdc']))::uuid))
    OR
    (colaborador_id IN (SELECT c.id FROM colaboradores c WHERE c.email = (SELECT email FROM usuarios WHERE id = auth.uid())))
    OR
    (get_max_access_level(auth.uid(), ARRAY['avaliacoes', 'pdc']) IN ('equipe') AND (
         gestor_id IN (SELECT c.id FROM colaboradores c WHERE c.email = (SELECT email FROM usuarios WHERE id = auth.uid()))
         OR 
         EXISTS (SELECT 1 FROM historico_setores hs WHERE hs.colaborador_id = avaliacoes.colaborador_id AND hs.status = 'Ativo' AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid())))
    ))
  );

DROP POLICY IF EXISTS "rls_pdis_select" ON public.pdis;
CREATE POLICY "rls_pdis_select" ON public.pdis
  FOR SELECT TO authenticated USING (
    (get_user_role(auth.uid()) = 'Admin') 
    OR 
    (get_feature_access_level(auth.uid(), 'pdi') = 'todos')
    OR
    (get_feature_access_level(auth.uid(), 'pdi') = 'especificos' AND colaborador_id IN (SELECT jsonb_array_elements_text(get_feature_specific_users(auth.uid(), 'pdi'))::uuid))
    OR
    (colaborador_id IN (SELECT c.id FROM colaboradores c WHERE c.email = (SELECT email FROM usuarios WHERE id = auth.uid())))
    OR
    (get_feature_access_level(auth.uid(), 'pdi') IN ('equipe') AND (
         gestor_id IN (SELECT c.id FROM colaboradores c WHERE c.email = (SELECT email FROM usuarios WHERE id = auth.uid()))
         OR 
         EXISTS (SELECT 1 FROM historico_setores hs WHERE hs.colaborador_id = pdis.colaborador_id AND hs.status = 'Ativo' AND hs.setor_id IN (SELECT get_user_accessible_sectors(auth.uid())))
    ))
  );
  
CREATE OR REPLACE FUNCTION public.upsert_permissao_avancada(
    p_usuario_id uuid, 
    p_funcionalidade character varying, 
    p_permissao boolean,
    p_nivel_acesso character varying DEFAULT NULL,
    p_usuarios_especificos jsonb DEFAULT '[]'::jsonb
)
RETURNS void
LANGUAGE plpgsql
AS $function$
DECLARE
    v_id UUID;
BEGIN
    SELECT id INTO v_id FROM public.permissoes_usuario
    WHERE usuario_id = p_usuario_id AND funcionalidade = p_funcionalidade AND setor_id IS NULL;

    IF v_id IS NOT NULL THEN
        UPDATE public.permissoes_usuario
        SET permissao = p_permissao,
            nivel_acesso = p_nivel_acesso,
            usuarios_especificos = p_usuarios_especificos
        WHERE id = v_id;
    ELSE
        INSERT INTO public.permissoes_usuario (usuario_id, funcionalidade, permissao, nivel_acesso, usuarios_especificos)
        VALUES (p_usuario_id, p_funcionalidade, p_permissao, p_nivel_acesso, p_usuarios_especificos);
    END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.upsert_permissao_grupo(
    p_grupo_id uuid, 
    p_funcionalidade character varying, 
    p_permissao boolean,
    p_nivel_acesso character varying DEFAULT NULL,
    p_usuarios_especificos jsonb DEFAULT '[]'::jsonb
)
RETURNS void
LANGUAGE plpgsql
AS $function$
DECLARE
    v_id UUID;
BEGIN
    SELECT id INTO v_id FROM public.permissoes_grupo
    WHERE grupo_id = p_grupo_id AND funcionalidade = p_funcionalidade;

    IF v_id IS NOT NULL THEN
        UPDATE public.permissoes_grupo
        SET permissao = p_permissao,
            nivel_acesso = p_nivel_acesso,
            usuarios_especificos = p_usuarios_especificos
        WHERE id = v_id;
    ELSE
        INSERT INTO public.permissoes_grupo (grupo_id, funcionalidade, permissao, nivel_acesso, usuarios_especificos)
        VALUES (p_grupo_id, p_funcionalidade, p_permissao, p_nivel_acesso, p_usuarios_especificos);
    END IF;
END;
$function$;
