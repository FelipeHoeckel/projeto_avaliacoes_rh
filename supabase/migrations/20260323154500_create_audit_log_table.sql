CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  entity_type VARCHAR NOT NULL,
  entity_id UUID NOT NULL,
  entity_name VARCHAR NOT NULL,
  field_changed VARCHAR NOT NULL,
  old_value TEXT,
  new_value TEXT,
  action VARCHAR NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON public.audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity_type ON public.audit_log(entity_type);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity_id ON public.audit_log(entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_timestamp ON public.audit_log(timestamp);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to read audit_log" ON public.audit_log;
CREATE POLICY "Allow authenticated users to read audit_log" ON public.audit_log
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert audit_log" ON public.audit_log;
CREATE POLICY "Allow authenticated users to insert audit_log" ON public.audit_log
  FOR INSERT TO authenticated WITH CHECK (true);
