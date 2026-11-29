"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });
  if (error) redirect("/panel/entrar?error=1");
  redirect("/panel");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/panel/entrar");
}

/** Cancelar libera la hora: la regla «sin solapes» solo cuenta las citas confirmadas. */
export async function cancelBooking(id: string) {
  const supabase = await createClient();
  await supabase.from("bookings").update({ status: "cancelada" }).eq("id", id);
  revalidatePath("/panel");
}
