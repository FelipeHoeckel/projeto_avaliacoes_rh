DO $$
BEGIN
  UPDATE public.ciclos_avaliacao
  SET tipo = 'Início Experiência'
  WHERE tipo = 'Experiência';
END $$;
