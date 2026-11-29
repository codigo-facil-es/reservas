import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";

export default function Confirmed({ searchParams }: PageProps<"/reserva-confirmada">) {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <p className="text-5xl">✅</p>
      <h1 className="mt-4 font-serif text-4xl text-stone-900">Reserva confirmada</h1>
      <Suspense fallback={<Loading />}>
        <Details searchParams={searchParams} />
      </Suspense>
      <p className="mt-6 text-sm text-stone-500">Te hemos enviado un email con los detalles. Si no puedes venir, llámanos al 910 000 000.</p>
      <Link href="/" className="mt-8 inline-block font-semibold text-teal-700">
        Pedir otra cita
      </Link>
    </main>
  );
}

async function Details({ searchParams }: Pick<PageProps<"/reserva-confirmada">, "searchParams">) {
  const { servicio, hora } = await searchParams;
  const supabase = await createClient();
  const { data: service } = await supabase.from("services").select("name").eq("id", String(servicio)).single();
  if (!service || typeof hora !== "string") return null;
  return (
    <p className="mt-4 text-lg">
      <strong>{service.name}</strong>
      <br />
      {formatDateTime(hora)}
    </p>
  );
}
