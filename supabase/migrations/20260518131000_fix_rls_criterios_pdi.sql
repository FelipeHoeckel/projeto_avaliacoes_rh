-- Fix RLS policies for criterios_avaliacao and dimensoes_avaliacao to ensure visibility on PDI screen

DROP POLICY IF EXISTS "rls_criterios_select" ON public.criterios_avaliacao;
CREATE POLICY "rls_criterios_select" ON public.criterios_avaliacao
  FOR SELECT TO authenticated
  USING (
    ((get_user_role(auth.uid()))::text = 'Admin'::text) OR 
    has_feature_permission(auth.uid(), 'criterios'::character varying) OR 
    has_feature_permission(auth.uid(), 'Configurações: Critérios'::character varying) OR 
    has_feature_permission(auth.uid(), 'configuracoes: criterios'::character varying) OR 
    has_feature_permission(auth.uid(), 'avaliacoes'::character varying) OR
    has_feature_permission(auth.uid(), 'pdi'::character varying)
  );

DROP POLICY IF EXISTS "rls_dimensoes_select" ON public.dimensoes_avaliacao;
CREATE POLICY "rls_dimensoes_select" ON public.dimensoes_avaliacao
  FOR SELECT TO authenticated
  USING (
    ((get_user_role(auth.uid()))::text = 'Admin'::text) OR 
    has_feature_permission(auth.uid(), 'dimensoes'::character varying) OR 
    has_feature_permission(auth.uid(), 'Configurações: Dimensões de avaliações'::character varying) OR 
    has_feature_permission(auth.uid(), 'configuracoes: dimensoes de avaliacoes'::character varying) OR 
    has_feature_permission(auth.uid(), 'criterios'::character varying) OR 
    has_feature_permission(auth.uid(), 'Configurações: Critérios'::character varying) OR 
    has_feature_permission(auth.uid(), 'configuracoes: criterios'::character varying) OR 
    has_feature_permission(auth.uid(), 'avaliacoes'::character varying) OR
    has_feature_permission(auth.uid(), 'pdi'::character varying)
  );
