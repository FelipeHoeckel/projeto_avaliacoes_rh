-- Remove existing trigger that conflicts with the cron approach
DROP TRIGGER IF EXISTS trg_notify_pending_evaluation ON public.avaliacoes;
DROP FUNCTION IF EXISTS public.notify_pending_evaluation();

-- Attempt to schedule the new Edge Function using pg_cron
DO $BODY$
BEGIN
  PERFORM cron.unschedule('process-notifications-daily');
  
  PERFORM cron.schedule(
      'process-notifications-daily',
      '0 8 * * *',
      $CRON$
      SELECT net.http_post(
          url := 'https://xgefgbvtrdrbvulatetm.supabase.co/functions/v1/process-notifications',
          headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnZWZnYnZ0cmRyYnZ1bGF0ZXRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNzQxMDksImV4cCI6MjA4OTg1MDEwOX0.5MqIIBS00LFN08j-l9YbePNInXNYh-CDOrJLNgpKidc"}'::jsonb
      );
      $CRON$
  );
EXCEPTION WHEN OTHERS THEN
  -- Ignore if cron or net schema is not available
END;
$BODY$;
