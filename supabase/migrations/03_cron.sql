-- 03_cron.sql — Daily Telegram Reminder Scheduler
-- Run this AFTER deploying the Edge Function via: supabase functions deploy telegram-reminder

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Schedule the edge function to run every day at 09:00 AM UTC (2:30 PM IST)
SELECT cron.schedule(
  'telegram-daily-reminder',
  '0 9 * * *',
  $$
    SELECT net.http_post(
        url:='https://gzgordpqpvdxrmjoslka.supabase.co/functions/v1/telegram-reminder',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd6Z29yZHBxcHZkeHJtam9zbGthIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNzA1NDIsImV4cCI6MjA4OTk0NjU0Mn0.3dH7FMcWjQBsqKP3EpHXIvTaXKRWYHprM_ygKl_U_C0"}'::jsonb
    ) as request_id;
  $$
);
