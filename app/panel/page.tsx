import { Suspense } from "react";
import Loading from "@/components/Loading";
import LiveBookings from "@/components/LiveBookings";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export default function PanelPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-16">
      <header className="flex items-center justify-between py-8">
        <h1 className="font-serif text-3xl text-stone-900">Citas · Peluquería Codi</h1>
        <form action={signOut}>
          <button className="text-sm text-stone-500 hover:text-stone-900">Salir</button>
        </form>
      </header>
      <Suspense fallback={<Loading />}>
        <Bookings />
      </Suspense>
    </main>
  );
}

async function Bookings() {
  const supabase = await createClient();
  // Con sesión iniciada, la seguridad (RLS) deja ver las citas: las de hoy en adelante.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [{ data: services }, { data: bookings }] = await Promise.all([
    supabase.from("services").select("*"),
    supabase.from("bookings").select("*").eq("status", "confirmada").gte("starts_at", today.toISOString()).order("starts_at"),
  ]);
  return <LiveBookings services={services ?? []} initialBookings={bookings ?? []} />;
}
