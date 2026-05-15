DO $$
BEGIN
  ALTER TABLE public.colaboradores ADD COLUMN IF NOT EXISTS grupo_id UUID REFERENCES public.grupos_permissao(id) ON DELETE SET NULL;
END $$;

CREATE OR REPLACE FUNCTION public.sync_grupo_id_to_usuarios()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.grupo_id IS NOT NULL AND NEW.email IS NOT NULL THEN
      UPDATE public.usuarios SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF (NEW.grupo_id IS DISTINCT FROM OLD.grupo_id OR NEW.email IS DISTINCT FROM OLD.email) AND NEW.email IS NOT NULL THEN
      UPDATE public.usuarios SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_sync_grupo_id_to_usuarios ON public.colaboradores;
CREATE TRIGGER trg_sync_grupo_id_to_usuarios
AFTER INSERT OR UPDATE OF grupo_id, email ON public.colaboradores
FOR EACH ROW EXECUTE FUNCTION public.sync_grupo_id_to_usuarios();

CREATE OR REPLACE FUNCTION public.sync_grupo_id_to_colaboradores()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.grupo_id IS NOT NULL AND NEW.email IS NOT NULL THEN
      UPDATE public.colaboradores SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF (NEW.grupo_id IS DISTINCT FROM OLD.grupo_id OR NEW.email IS DISTINCT FROM OLD.email) AND NEW.email IS NOT NULL THEN
      UPDATE public.colaboradores SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_sync_grupo_id_to_colaboradores ON public.usuarios;
CREATE TRIGGER trg_sync_grupo_id_to_colaboradores
AFTER INSERT OR UPDATE OF grupo_id, email ON public.usuarios
FOR EACH ROW EXECUTE FUNCTION public.sync_grupo_id_to_colaboradores();

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT email, grupo_id FROM public.usuarios WHERE grupo_id IS NOT NULL AND email IS NOT NULL
  LOOP
    UPDATE public.colaboradores SET grupo_id = r.grupo_id WHERE email = r.email AND grupo_id IS NULL;
  END LOOP;
  
  FOR r IN SELECT email, grupo_id FROM public.colaboradores WHERE grupo_id IS NOT NULL AND email IS NOT NULL
  LOOP
    UPDATE public.usuarios SET grupo_id = r.grupo_id WHERE email = r.email AND grupo_id IS NULL;
  END LOOP;
END $$;
