-- 06_telegram_direct.sql
-- Direct Telegram notifications from the database using pg_net
-- No Edge Function deployment needed!

-- Ensure pg_net is available
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Safely remove old cron job if it exists
DO $$
BEGIN
  PERFORM cron.unschedule('telegram-daily-reminder');
EXCEPTION WHEN OTHERS THEN
  -- Job didn't exist, that's fine
  NULL;
END;
$$;

-- Create a function that sends Telegram reminders directly
CREATE OR REPLACE FUNCTION public.send_telegram_reminders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rec RECORD;
  msg TEXT;
  bot_token TEXT := '8525026675:AAH7-twr1zNu9OearpYpD-GwUMnvsQJ9sCY';
  chat_id TEXT := '8724783666';
  api_url TEXT;
BEGIN
  -- Find all oil services where reminder_date <= today
  FOR rec IN
    SELECT
      s.id,
      s.reminder_date,
      s.present_km,
      s.next_service_km,
      s.daily_km,
      s.service_date,
      v.customer_name,
      v.car_number,
      v.phone,
      v.car_year,
      b.name AS brand_name,
      COALESCE(m.name, v.custom_model, 'Unknown') AS model_name
    FROM public.services s
    JOIN public.vehicles v ON s.vehicle_id = v.id
    LEFT JOIN public.brands b ON v.brand_id = b.id
    LEFT JOIN public.models m ON v.model_id = m.id
    WHERE s.service_type = 'oil'
      AND s.reminder_date IS NOT NULL
      AND s.reminder_date <= CURRENT_DATE
  LOOP
    msg := '🚗 *Periodic Maintenance reminder*' || chr(10) || chr(10)
        || '👤 Customer: ' || rec.customer_name || chr(10)
        || '📞 Phone: ' || COALESCE(rec.phone, 'N/A') || chr(10)
        || '🚙 Car: ' || COALESCE(rec.brand_name, '') || ' ' || rec.model_name || chr(10)
        || '🔢 Number: ' || rec.car_number || chr(10);

    IF rec.car_year IS NOT NULL THEN
      msg := msg || '📅 Year: ' || rec.car_year || chr(10);
    END IF;

    msg := msg || chr(10)
        || '📊 *Service Details*' || chr(10)
        || '  Present KM: ' || COALESCE(rec.present_km::text, 'N/A') || chr(10)
        || '  Next Service KM: ' || COALESCE(rec.next_service_km::text, 'N/A') || chr(10)
        || '  Daily KM: ' || COALESCE(rec.daily_km::text, 'N/A') || chr(10)
        || '  Last Service: ' || COALESCE(rec.service_date::text, 'N/A') || chr(10)
        || chr(10)
        || '⚠️ *Reminder Date: ' || rec.reminder_date::text || '*' || chr(10)
        || '🔴 Service is DUE!';

    api_url := 'https://api.telegram.org/bot' || bot_token || '/sendMessage';

    -- Send via pg_net
    PERFORM net.http_post(
      url := api_url,
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := json_build_object(
        'chat_id', chat_id,
        'text', msg,
        'parse_mode', 'Markdown'
      )::jsonb
    );

  END LOOP;
END;
$$;

-- Schedule the function to run daily at 09:00 AM UTC (2:30 PM IST)
SELECT cron.schedule(
  'telegram-daily-reminder-v2',
  '0 9 * * *',
  $$ SELECT public.send_telegram_reminders(); $$
);

-- Also run it RIGHT NOW for testing!
SELECT public.send_telegram_reminders();
