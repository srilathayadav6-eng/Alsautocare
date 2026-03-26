import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const BOT_TOKEN = "8525026675:AAH7-twr1zNu9OearpYpD-GwUMnvsQJ9sCY";
const CHAT_ID = "8724783666";

serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseKey);

    const today = new Date().toISOString().split('T')[0];

    const { data: services, error } = await supabase
      .from("services")
      .select(`
        id,
        service_type,
        reminder_date,
        vehicle_id,
        vehicles (
          customer_name,
          car_number,
          brands (name),
          models (name)
        )
      `)
      .eq("service_type", "oil")
      .lte("reminder_date", today);

    if (error) throw error;

    let sentCount = 0;

    for (const service of services || []) {
      const v = service.vehicles;
      const text = `🚗 *Periodic Maintenance reminder*

Customer: ${v.customer_name}
Car: ${v.brands?.name} ${v.models?.name}
Number: ${v.car_number}

⚠️ *Service Due*`;

      const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: text,
          parse_mode: 'Markdown'
        })
      });

      if (response.ok) {
        sentCount++;
      }
    }

    return new Response(JSON.stringify({ success: true, sent: sentCount }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { "Content-Type": "application/json" },
      status: 400,
    });
  }
})
