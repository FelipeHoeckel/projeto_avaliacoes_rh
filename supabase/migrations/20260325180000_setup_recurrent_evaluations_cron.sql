-- Attempt to schedule the new Edge Function for processing recurrent evaluations using pg_cron
DO $BODY$
BEGIN
  -- Unschedule just in case it exists to avoid duplicates
  PERFORM cron.unschedule('process-recurrent-evaluations-daily');
  
  -- Schedule it to run every day at 1:30 AM UTC
  PERFORM cron.schedule(
      'process-recurrent-evaluations-daily',
      '30 1 * * *',
      $CRON$
      SELECT net.http_post(
          url := 'https://xgefgbvtrdrbvulatetm.supabase.co/functions/v1/process-recurrent-evaluations',
          headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnZWZnYnZ0cmRyYnZ1bGF0ZXRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNzQxMDksImV4cCI6MjA4OTg1MDEwOX0.5MqIIBS00LFN08j-l9YbePNInXNYh-CDOrJLNgpKidc"}'::jsonb
      );
      $CRON$
  );
EXCEPTION WHEN OTHERS THEN
  -- Ignore if cron or net schema is not available in the current environment
END;
$BODY$;
