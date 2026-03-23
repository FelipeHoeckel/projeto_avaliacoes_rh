-- Populate default dimensions for criteria if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.dimensoes_avaliacao) THEN
    INSERT INTO public.dimensoes_avaliacao (nome, descricao) VALUES
      ('Comportamental', 'Avaliação de atitudes e comportamentos'),
      ('Técnica', 'Avaliação de habilidades técnicas específicas'),
      ('Liderança', 'Avaliação de competências de gestão e liderança'),
      ('Visão Estratégica', 'Avaliação da capacidade de planejamento e visão de futuro');
  END IF;
END $$;
