DO $$
DECLARE
  v_admin_id uuid;
BEGIN
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'felipe.hoeckel@dicorpo.com.br';
  
  IF v_admin_id IS NOT NULL THEN
    UPDATE auth.users SET encrypted_password = crypt('Fe_12122003@', gen_salt('bf')) WHERE id = v_admin_id;
  ELSE
    v_admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_admin_id,
      '00000000-0000-0000-0000-000000000000',
      'felipe.hoeckel@dicorpo.com.br',
      crypt('Fe_12122003@', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}',
      '{"name": "Administrador"}',
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
  END IF;

  INSERT INTO public.usuarios (id, nome, email, role, status)
  VALUES (v_admin_id, 'Administrador', 'felipe.hoeckel@dicorpo.com.br', 'Admin', true)
  ON CONFLICT (id) DO UPDATE SET role = 'Admin', status = true;
END $$;
