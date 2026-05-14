-- Add avatar_url to usuarios and colaboradores
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.colaboradores ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Insert the storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true) 
ON CONFLICT (id) DO NOTHING;

-- Policies for avatars bucket
DROP POLICY IF EXISTS "Avatar images are publicly accessible." ON storage.objects;
CREATE POLICY "Avatar images are publicly accessible."
  ON storage.objects FOR SELECT
  USING ( bucket_id = 'avatars' );

DROP POLICY IF EXISTS "Users can upload avatar" ON storage.objects;
CREATE POLICY "Users can upload avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK ( bucket_id = 'avatars' );

DROP POLICY IF EXISTS "Users can update avatar" ON storage.objects;
CREATE POLICY "Users can update avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING ( bucket_id = 'avatars' );

DROP POLICY IF EXISTS "Users can delete avatar" ON storage.objects;
CREATE POLICY "Users can delete avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING ( bucket_id = 'avatars' );
