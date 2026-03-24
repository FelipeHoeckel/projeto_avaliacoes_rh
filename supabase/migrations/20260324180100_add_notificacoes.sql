-- Create notificacoes table
CREATE TABLE IF NOT EXISTS public.notificacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
    titulo VARCHAR NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN NOT NULL DEFAULT false,
    tipo VARCHAR NOT NULL DEFAULT 'sistema',
    link VARCHAR,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notificacoes_colaborador ON public.notificacoes USING btree (colaborador_id);
CREATE INDEX IF NOT EXISTS idx_notificacoes_lida ON public.notificacoes USING btree (lida);

-- Enable RLS
ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for notificacoes
DROP POLICY IF EXISTS "Colaboradores veem suas notificacoes" ON public.notificacoes;
CREATE POLICY "Colaboradores veem suas notificacoes"
    ON public.notificacoes
    FOR SELECT TO authenticated
    USING (
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
        )
    );

DROP POLICY IF EXISTS "Colaboradores atualizam suas notificacoes" ON public.notificacoes;
CREATE POLICY "Colaboradores atualizam suas notificacoes"
    ON public.notificacoes
    FOR UPDATE TO authenticated
    USING (
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
        )
    )
    WITH CHECK (
        colaborador_id IN (
            SELECT id FROM public.colaboradores WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
        )
    );

-- Trigger Function: Notify Collaborator on Pending Evaluation
CREATE OR REPLACE FUNCTION public.notify_pending_evaluation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'Pendente' AND (TG_OP = 'INSERT' OR OLD.status != 'Pendente') THEN
        INSERT INTO public.notificacoes (colaborador_id, titulo, mensagem, tipo, link)
        VALUES (
            NEW.colaborador_id,
            'Avaliação Pendente',
            'Você possui uma nova avaliação de desempenho pendente. Por favor, acesse o painel para verificar.',
            'pendencia',
            '/avaliacoes'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_notify_pending_evaluation ON public.avaliacoes;
CREATE TRIGGER trg_notify_pending_evaluation
    AFTER INSERT OR UPDATE ON public.avaliacoes
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_pending_evaluation();

-- Function: Check deadlines and notify managers (7 days before)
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
        -- Prevent duplicate notifications for the same day/evaluation
        IF NOT EXISTS (
            SELECT 1 FROM public.notificacoes
            WHERE colaborador_id = av.gestor_id
              AND titulo = 'Avaliação Próxima do Vencimento'
              AND mensagem LIKE '%' || av.colab_nome || '%'
              AND created_at >= CURRENT_DATE
        ) THEN
            INSERT INTO public.notificacoes (colaborador_id, titulo, mensagem, tipo, link)
            VALUES (
                av.gestor_id,
                'Avaliação Próxima do Vencimento',
                'A avaliação do colaborador ' || av.colab_nome || ' vence em 7 dias (' || to_char(av.data_limite, 'DD/MM/YYYY') || ').',
                'aviso',
                '/avaliacoes'
            );
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;
