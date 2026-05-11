DO $$
BEGIN
  ALTER TABLE public.historico_setores 
    ADD COLUMN IF NOT EXISTS atualiza_data_ciclo_recorrente BOOLEAN NOT NULL DEFAULT false;

  ALTER TABLE public.historico_cargos 
    ADD COLUMN IF NOT EXISTS atualiza_data_ciclo_recorrente BOOLEAN NOT NULL DEFAULT false;
END $$;

CREATE INDEX IF NOT EXISTS idx_historico_setores_atualiza_data_ciclo_recorrente 
  ON public.historico_setores USING btree (atualiza_data_ciclo_recorrente);

CREATE INDEX IF NOT EXISTS idx_historico_cargos_atualiza_data_ciclo_recorrente 
  ON public.historico_cargos USING btree (atualiza_data_ciclo_recorrente);
