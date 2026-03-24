-- Adiciona novas colunas solicitadas na tabela de notificações
DO $$ 
BEGIN
    -- avaliacao_id
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='notificacoes' AND column_name='avaliacao_id') THEN
        ALTER TABLE public.notificacoes ADD COLUMN avaliacao_id UUID REFERENCES public.avaliacoes(id) ON DELETE CASCADE;
    END IF;

    -- usuario_id (referência direta para colaboradores)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='notificacoes' AND column_name='usuario_id') THEN
        ALTER TABLE public.notificacoes ADD COLUMN usuario_id UUID REFERENCES public.colaboradores(id) ON DELETE CASCADE;
    END IF;

    -- lido
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='notificacoes' AND column_name='lido') THEN
        ALTER TABLE public.notificacoes ADD COLUMN lido BOOLEAN DEFAULT false;
    END IF;

    -- data_criacao
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='notificacoes' AND column_name='data_criacao') THEN
        ALTER TABLE public.notificacoes ADD COLUMN data_criacao TIMESTAMPTZ DEFAULT NOW();
    END IF;

    -- data_leitura
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='notificacoes' AND column_name='data_leitura') THEN
        ALTER TABLE public.notificacoes ADD COLUMN data_leitura TIMESTAMPTZ;
    END IF;
END $$;

-- Migra dados existentes para as novas colunas para manter a integridade
UPDATE public.notificacoes
SET 
    usuario_id = COALESCE(usuario_id, colaborador_id),
    lido = COALESCE(lido, lida),
    data_criacao = COALESCE(data_criacao, created_at)
WHERE usuario_id IS NULL;

-- Criação do índice otimizado para consultas de notificações não lidas
CREATE INDEX IF NOT EXISTS idx_notificacoes_usuario_id_lido ON public.notificacoes USING btree (usuario_id, lido);

-- Atualiza a função de trigger de avaliação pendente para popular também as novas colunas
CREATE OR REPLACE FUNCTION public.notify_pending_evaluation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'Pendente' AND (TG_OP = 'INSERT' OR OLD.status != 'Pendente') THEN
        INSERT INTO public.notificacoes (
            colaborador_id, titulo, mensagem, tipo, link,
            usuario_id, avaliacao_id, lido, data_criacao
        )
        VALUES (
            NEW.colaborador_id,
            'Avaliação Pendente',
            'Você possui uma nova avaliação de desempenho pendente. Por favor, acesse o painel para verificar.',
            'avaliacao_pendente',
            '/avaliacoes',
            NEW.colaborador_id,
            NEW.id,
            false,
            NOW()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Atualiza a função RPC que checa os vencimentos para usar a nova estrutura
CREATE OR REPLACE FUNCTION public.check_and_notify_deadlines()
RETURNS void AS $$
DECLARE
    av RECORD;
BEGIN
    FOR av IN
        SELECT a.id, a.gestor_id, a.data_limite, c.nome as colab_nome
        FROM public.avaliacoes a
        JOIN public.colaboradores c ON c.id = a.colaborador_id
        WHERE a.status = 'Pendente'
          AND a.gestor_id IS NOT NULL
          AND a.data_limite = CURRENT_DATE + INTERVAL '7 days'
    LOOP
        -- Previne notificações duplicadas checando também o usuario_id e avaliacao_id
        IF NOT EXISTS (
            SELECT 1 FROM public.notificacoes
            WHERE (usuario_id = av.gestor_id OR colaborador_id = av.gestor_id)
              AND tipo = 'avaliacao_vencimento'
              AND avaliacao_id = av.id
        ) THEN
            INSERT INTO public.notificacoes (
                colaborador_id, titulo, mensagem, tipo, link,
                usuario_id, avaliacao_id, lido, data_criacao
            )
            VALUES (
                av.gestor_id,
                'Avaliação Próxima do Vencimento',
                'A avaliação do colaborador ' || av.colab_nome || ' vence em 7 dias (' || to_char(av.data_limite, 'DD/MM/YYYY') || ').',
                'avaliacao_vencimento',
                '/avaliacoes',
                av.gestor_id,
                av.id,
                false,
                NOW()
            );
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Ajusta as políticas de RLS (Row Level Security) para incluir a nova coluna usuario_id
DROP POLICY IF EXISTS "Colaboradores veem suas notificacoes" ON public.notificacoes;
CREATE POLICY "Colaboradores veem suas notificacoes"
    ON public.notificacoes
    FOR SELECT TO authenticated
    USING (
        usuario_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
        OR
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
    );

DROP POLICY IF EXISTS "Colaboradores atualizam suas notificacoes" ON public.notificacoes;
CREATE POLICY "Colaboradores atualizam suas notificacoes"
    ON public.notificacoes
    FOR UPDATE TO authenticated
    USING (
        usuario_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
        OR
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
    )
    WITH CHECK (
        usuario_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
        OR
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM public.usuarios WHERE id = auth.uid())
        )
    );
