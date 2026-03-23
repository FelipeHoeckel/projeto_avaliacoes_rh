DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = 'felipe.hoeckel@dicorpo.com.br') THEN
    UPDATE auth.users
    SET encrypted_password = crypt('Fe_12122003@', gen_salt('bf'))
    WHERE email = 'felipe.hoeckel@dicorpo.com.br';
  ELSE
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      gen_random_uuid(),
      '00000000-0000-0000-0000-000000000000',
      'felipe.hoeckel@dicorpo.com.br',
      crypt('Fe_12122003@', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}',
      '{"name": "Felipe Hoeckel"}',
      false, 'authenticated', 'authenticated',
      '',    -- confirmation_token
      '',    -- recovery_token
      '',    -- email_change_token_new
      '',    -- email_change
      '',    -- email_change_token_current
      NULL,  -- phone
      '',    -- phone_change
      '',    -- phone_change_token
      ''     -- reauthentication_token
    );
  END IF;
END $$;
