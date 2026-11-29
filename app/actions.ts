"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { madridDay } from "@/lib/format";
import { sendEmail } from "@/lib/email";

/** Guarda la cita. La base de datos comprueba que la hora sigue libre (y que nadie la ha cogido a la vez). */
export async function book(formData: FormData) {
  const field = (key: string) => String(formData.get(key) ?? "").trim();
  const booking = {
    service_id: field("service_id"),
    starts_at: field("starts_at"),
    name: field("name"),
    email: field("email").toLowerCase(),
    phone: field("phone"),
  };

  const supabase = await createClient();
  const { error } = await supabase.from("bookings").insert(booking);
  if (error) redirect(`/?servicio=${booking.service_id}&dia=${madridDay(booking.starts_at)}&error=ocupada`);

  // La cita ya está guardada: ahora, el email de confirmación.
  const { data: service } = await supabase.from("services").select("name").eq("id", booking.service_id).single();
  await sendEmail("confirmación", { ...booking, service: service?.name ?? "Tu cita" });

  redirect(`/reserva-confirmada?servicio=${booking.service_id}&hora=${encodeURIComponent(booking.starts_at)}`);
}
