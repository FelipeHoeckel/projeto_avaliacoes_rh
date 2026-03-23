DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = 'felipe.hoeckel@dicorpo.com.br') THEN
    UPDATE auth.users
    SET 
      raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || '{"is_admin": true, "role": "admin"}'::jsonb,
      is_super_admin = true
    WHERE email = 'felipe.hoeckel@dicorpo.com.br';
  END IF;
END $$;
