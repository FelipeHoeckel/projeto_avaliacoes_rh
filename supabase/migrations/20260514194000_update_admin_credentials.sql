DO $$
DECLARE
  v_user_id uuid;
BEGIN
  -- 1. Tentar atualizar o usuário existente para o novo e-mail
  UPDATE auth.users 
  SET email = 'adm@dicorpo.com.br',
      encrypted_password = crypt('inovacao2026*', gen_salt('bf'))
  WHERE email = 'felipe.hoeckel@dicorpo.com.br' AND NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'adm@dicorpo.com.br');
  
  UPDATE public.usuarios 
  SET email = 'adm@dicorpo.com.br' 
  WHERE email = 'felipe.hoeckel@dicorpo.com.br' AND NOT EXISTS (SELECT 1 FROM public.usuarios WHERE email = 'adm@dicorpo.com.br');
  
  UPDATE public.colaboradores 
  SET email = 'adm@dicorpo.com.br' 
  WHERE email = 'felipe.hoeckel@dicorpo.com.br' AND NOT EXISTS (SELECT 1 FROM public.colaboradores WHERE email = 'adm@dicorpo.com.br');

  -- 2. Se o usuário 'adm@dicorpo.com.br' já existir ou acabou de ser atualizado, garantir senha e role Admin
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'adm@dicorpo.com.br';
  
  IF v_user_id IS NOT NULL THEN
    UPDATE auth.users 
    SET encrypted_password = crypt('inovacao2026*', gen_salt('bf'))
    WHERE id = v_user_id;
    
    UPDATE public.usuarios SET role = 'Admin', status = true WHERE id = v_user_id;
  ELSE
    -- 3. Se não existir de forma alguma, criar um novo
    v_user_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_user_id,
      '00000000-0000-0000-0000-000000000000',
      'adm@dicorpo.com.br',
      crypt('inovacao2026*', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}',
      '{"name": "Administrador"}',
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );

    INSERT INTO public.usuarios (id, email, nome, role, status)
    VALUES (v_user_id, 'adm@dicorpo.com.br', 'Administrador', 'Admin', true)
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, role = 'Admin', status = true;
    
    INSERT INTO public.colaboradores (id, nome, email, eh_gestor, status)
    VALUES (v_user_id, 'Administrador', 'adm@dicorpo.com.br', true, 'Ativo')
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
