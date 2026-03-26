DO $DO$
BEGIN
  -- Check if pg_cron extension exists
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    
    -- Unschedule the job if it already exists to ensure idempotency
    BEGIN
      PERFORM cron.unschedule('trigger-evaluations-daily');
    EXCEPTION WHEN OTHERS THEN
      -- Ignore if the job doesn't exist
    END;
    
    -- Schedule the daily edge function invocation at 01:00 AM
    PERFORM cron.schedule(
      'trigger-evaluations-daily',
      '0 1 * * *', 
      $$
      SELECT net.http_post(
          url := 'https://xgefgbvtrdrbvulatetm.supabase.co/functions/v1/trigger-evaluations',
          headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnZWZnYnZ0cmRyYnZ1bGF0ZXRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNzQxMDksImV4cCI6MjA4OTg1MDEwOX0.5MqIIBS00LFN08j-l9YbePNInXNYh-CDOrJLNgpKidc"}'::jsonb
      );
      $$
    );
  END IF;
END;
$DO$;
