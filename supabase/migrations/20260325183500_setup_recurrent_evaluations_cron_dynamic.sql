DO $$
BEGIN
  -- Unschedule just in case it exists to avoid duplicates
  PERFORM cron.unschedule('process-recurrent-evaluations-daily');
  
  -- Schedule it to run every day at 1:30 AM UTC
  PERFORM cron.schedule(
      'process-recurrent-evaluations-daily',
      '30 1 * * *',
      $CRON$
      SELECT net.http_post(
          url := coalesce(
            current_setting('supabase.url', true),
            current_setting('app.settings.supabase_url', true),
            'http://localhost:54321'
          ) || '/functions/v1/process-recurrent-evaluations',
          headers := jsonb_build_object(
              'Content-Type', 'application/json',
              'Authorization', 'Bearer ' || coalesce(
                current_setting('supabase.service_role_key', true),
                current_setting('app.settings.service_role_key', true),
                'anon'
              )
          )
      );
      $CRON$
  );
EXCEPTION WHEN OTHERS THEN
  -- Ignore if cron or net schema is not available in the current environment
END;
$$;
