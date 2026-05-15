DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public) 
  VALUES ('avatars', 'avatars', true) 
  ON CONFLICT (id) DO NOTHING;
END $$;

DROP POLICY IF EXISTS "Avatars are publicly accessible." ON storage.objects;
CREATE POLICY "Avatars are publicly accessible." ON storage.objects FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Anyone can upload an avatar." ON storage.objects;
CREATE POLICY "Anyone can upload an avatar." ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Anyone can update an avatar." ON storage.objects;
CREATE POLICY "Anyone can update an avatar." ON storage.objects FOR UPDATE TO authenticated WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Anyone can delete an avatar." ON storage.objects;
CREATE POLICY "Anyone can delete an avatar." ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'avatars');

CREATE OR REPLACE FUNCTION public.sync_avatar_to_usuarios()
RETURNS trigger AS $$
BEGIN
  IF NEW.email IS NULL THEN
    RETURN NEW;
  END IF;
  
  IF TG_OP = 'INSERT' THEN
    IF NEW.avatar_url IS NOT NULL THEN
      UPDATE public.usuarios
      SET avatar_url = NEW.avatar_url
      WHERE email = NEW.email;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.avatar_url IS DISTINCT FROM OLD.avatar_url THEN
      UPDATE public.usuarios
      SET avatar_url = NEW.avatar_url
      WHERE email = NEW.email;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_sync_avatar_to_usuarios ON public.colaboradores;
CREATE TRIGGER trg_sync_avatar_to_usuarios
  AFTER INSERT OR UPDATE ON public.colaboradores
  FOR EACH ROW EXECUTE FUNCTION public.sync_avatar_to_usuarios();


CREATE OR REPLACE FUNCTION public.sync_avatar_to_colaboradores()
RETURNS trigger AS $$
BEGIN
  IF NEW.email IS NULL THEN
    RETURN NEW;
  END IF;
  
  IF TG_OP = 'INSERT' THEN
    IF NEW.avatar_url IS NOT NULL THEN
      UPDATE public.colaboradores
      SET avatar_url = NEW.avatar_url
      WHERE email = NEW.email;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.avatar_url IS DISTINCT FROM OLD.avatar_url THEN
      UPDATE public.colaboradores
      SET avatar_url = NEW.avatar_url
      WHERE email = NEW.email;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_sync_avatar_to_colaboradores ON public.usuarios;
CREATE TRIGGER trg_sync_avatar_to_colaboradores
  AFTER INSERT OR UPDATE ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION public.sync_avatar_to_colaboradores();
