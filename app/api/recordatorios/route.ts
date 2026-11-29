import { sendEmail } from "@/lib/email";
import { madridDay } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";

/** Vercel Cron llama aquí cada mañana: un email a cada cliente con cita mañana. */
export async function GET(request: Request) {
  // Solo Vercel conoce el secreto: cualquier otra visita se queda fuera.
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("No autorizado", { status: 401 });
  }

  const now = Date.now();
  const tomorrow = madridDay(new Date(now + 86_400_000));
  const supabase = createAdminClient();
  const { data: services } = await supabase.from("services").select("id, name");
  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, service_id, name, email, starts_at")
    .eq("status", "confirmada")
    .eq("reminder_sent", false)
    .gte("starts_at", new Date(now).toISOString())
    .lt("starts_at", new Date(now + 2 * 86_400_000).toISOString());

  const due = (bookings ?? []).filter((b) => madridDay(b.starts_at) === tomorrow);
  for (const b of due) {
    await sendEmail("recordatorio", { ...b, service: services?.find((s) => s.id === b.service_id)?.name ?? "Tu cita" });
    await supabase.from("bookings").update({ reminder_sent: true }).eq("id", b.id);
  }
  return Response.json({ recordatorios: due.length });
}
