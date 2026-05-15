ALTER TABLE public.permissoes_grupo ADD COLUMN IF NOT EXISTS editar BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.permissoes_usuario ADD COLUMN IF NOT EXISTS editar BOOLEAN NOT NULL DEFAULT false;

DROP FUNCTION IF EXISTS public.upsert_permissao_grupo(uuid, character varying, boolean, character varying, jsonb);
CREATE OR REPLACE FUNCTION public.upsert_permissao_grupo(
    p_grupo_id uuid,
    p_funcionalidade character varying,
    p_permissao boolean,
    p_nivel_acesso character varying DEFAULT NULL::character varying,
    p_usuarios_especificos jsonb DEFAULT '[]'::jsonb,
    p_editar boolean DEFAULT false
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
            usuarios_especificos = p_usuarios_especificos,
            editar = p_editar
        WHERE id = v_id;
    ELSE
        INSERT INTO public.permissoes_grupo (grupo_id, funcionalidade, permissao, nivel_acesso, usuarios_especificos, editar)
        VALUES (p_grupo_id, p_funcionalidade, p_permissao, p_nivel_acesso, p_usuarios_especificos, p_editar);
    END IF;
END;
$function$;

DROP FUNCTION IF EXISTS public.upsert_permissao_avancada(uuid, character varying, boolean, character varying, jsonb);
CREATE OR REPLACE FUNCTION public.upsert_permissao_avancada(
    p_usuario_id uuid,
    p_funcionalidade character varying,
    p_permissao boolean,
    p_nivel_acesso character varying DEFAULT NULL::character varying,
    p_usuarios_especificos jsonb DEFAULT '[]'::jsonb,
    p_editar boolean DEFAULT false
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
            usuarios_especificos = p_usuarios_especificos,
            editar = p_editar
        WHERE id = v_id;
    ELSE
        INSERT INTO public.permissoes_usuario (usuario_id, funcionalidade, permissao, nivel_acesso, usuarios_especificos, editar)
        VALUES (p_usuario_id, p_funcionalidade, p_permissao, p_nivel_acesso, p_usuarios_especificos, p_editar);
    END IF;
END;
$function$;
