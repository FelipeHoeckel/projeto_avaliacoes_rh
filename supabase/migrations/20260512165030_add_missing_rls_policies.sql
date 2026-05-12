-- Fix RLS for colaboradores
DROP POLICY IF EXISTS "authenticated_select_colaboradores" ON public.colaboradores;
CREATE POLICY "authenticated_select_colaboradores" ON public.colaboradores
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_insert_colaboradores" ON public.colaboradores;
CREATE POLICY "authenticated_insert_colaboradores" ON public.colaboradores
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_update_colaboradores" ON public.colaboradores;
CREATE POLICY "authenticated_update_colaboradores" ON public.colaboradores
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_delete_colaboradores" ON public.colaboradores;
CREATE POLICY "authenticated_delete_colaboradores" ON public.colaboradores
  FOR DELETE TO authenticated USING (true);

-- Fix RLS for historico_cargos
DROP POLICY IF EXISTS "authenticated_select_hc" ON public.historico_cargos;
CREATE POLICY "authenticated_select_hc" ON public.historico_cargos
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_insert_hc" ON public.historico_cargos;
CREATE POLICY "authenticated_insert_hc" ON public.historico_cargos
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_update_hc" ON public.historico_cargos;
CREATE POLICY "authenticated_update_hc" ON public.historico_cargos
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_delete_hc" ON public.historico_cargos;
CREATE POLICY "authenticated_delete_hc" ON public.historico_cargos
  FOR DELETE TO authenticated USING (true);

-- Fix RLS for historico_contratos
DROP POLICY IF EXISTS "authenticated_select_hcont" ON public.historico_contratos;
CREATE POLICY "authenticated_select_hcont" ON public.historico_contratos
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_insert_hcont" ON public.historico_contratos;
CREATE POLICY "authenticated_insert_hcont" ON public.historico_contratos
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_update_hcont" ON public.historico_contratos;
CREATE POLICY "authenticated_update_hcont" ON public.historico_contratos
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_delete_hcont" ON public.historico_contratos;
CREATE POLICY "authenticated_delete_hcont" ON public.historico_contratos
  FOR DELETE TO authenticated USING (true);

-- Fix RLS for historico_setores
DROP POLICY IF EXISTS "authenticated_select_hs" ON public.historico_setores;
CREATE POLICY "authenticated_select_hs" ON public.historico_setores
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_insert_hs" ON public.historico_setores;
CREATE POLICY "authenticated_insert_hs" ON public.historico_setores
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_update_hs" ON public.historico_setores;
CREATE POLICY "authenticated_update_hs" ON public.historico_setores
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_delete_hs" ON public.historico_setores;
CREATE POLICY "authenticated_delete_hs" ON public.historico_setores
  FOR DELETE TO authenticated USING (true);
