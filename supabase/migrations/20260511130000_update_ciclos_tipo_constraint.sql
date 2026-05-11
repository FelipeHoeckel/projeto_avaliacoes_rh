ALTER TABLE public.ciclos_avaliacao DROP CONSTRAINT IF EXISTS ciclos_avaliacao_tipo_check;
ALTER TABLE public.ciclos_avaliacao ADD CONSTRAINT ciclos_avaliacao_tipo_check CHECK (tipo IN ('Início Experiência', 'Fim de Experiência', 'Normal', 'Experiência', 'Recorrente'));
