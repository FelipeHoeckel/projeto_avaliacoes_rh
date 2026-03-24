-- Create the usuarios table
CREATE TABLE IF NOT EXISTS public.usuarios (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    role VARCHAR NOT NULL DEFAULT 'Colaborador',
    status BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow authenticated users to read usuarios" ON public.usuarios;
DROP POLICY IF EXISTS "Allow authenticated to insert usuarios" ON public.usuarios;
DROP POLICY IF EXISTS "Allow authenticated to update usuarios" ON public.usuarios;
DROP POLICY IF EXISTS "Allow authenticated to delete usuarios" ON public.usuarios;

-- Create policies
CREATE POLICY "Allow authenticated users to read usuarios" ON public.usuarios
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated to insert usuarios" ON public.usuarios
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated to update usuarios" ON public.usuarios
    FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow authenticated to delete usuarios" ON public.usuarios
    FOR DELETE TO authenticated USING (true);

-- Seed an initial admin user
DO $$
DECLARE
  admin_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'felipe.hoeckel@dicorpo.com.br') THEN
    admin_id := gen_random_uuid();
    
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      admin_id,
      '00000000-0000-0000-0000-000000000000',
      'felipe.hoeckel@dicorpo.com.br',
      crypt('securepassword123', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}',
      '{"name": "Administrador"}',
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );

    INSERT INTO public.usuarios (id, nome, email, role, status)
    VALUES (admin_id, 'Administrador', 'felipe.hoeckel@dicorpo.com.br', 'Admin', true)
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
