-- Remove triggers from avaliacoes and historico_setores
DROP TRIGGER IF EXISTS trigger_sync_proxima_avaliacao_insert_update_delete ON public.avaliacoes;
DROP TRIGGER IF EXISTS trg_update_proxima_avaliacao_insert ON public.avaliacoes;
DROP TRIGGER IF EXISTS trg_update_proxima_avaliacao_update ON public.avaliacoes;
DROP TRIGGER IF EXISTS trigger_update_proxima_avaliacao_insert_update ON public.historico_setores;

-- Remove functions
DROP FUNCTION IF EXISTS public.trigger_sync_proxima_avaliacao() CASCADE;
DROP FUNCTION IF EXISTS public.trigger_update_proxima_avaliacao() CASCADE;
DROP FUNCTION IF EXISTS public.trigger_update_proxima_avaliacao_webhook() CASCADE;
DROP FUNCTION IF EXISTS public.update_proximas_avaliacoes_data_atualizacao() CASCADE;
DROP FUNCTION IF EXISTS public.update_proximas_avaliacoes_updated_at() CASCADE;

-- Remove table
DROP TABLE IF EXISTS public.proximas_avaliacoes CASCADE;

-- Remove column from colaboradores
ALTER TABLE public.colaboradores DROP COLUMN IF EXISTS proxima_avaliacao;
