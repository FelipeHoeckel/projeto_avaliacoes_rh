ALTER TABLE public.ciclos_avaliacao ADD COLUMN IF NOT EXISTS descricao TEXT;

-- Define um valor padrão para o tipo, permitindo envios sem esse campo
ALTER TABLE public.ciclos_avaliacao ALTER COLUMN tipo SET DEFAULT 'Normal';
