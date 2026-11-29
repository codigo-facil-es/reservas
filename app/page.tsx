import Link from "next/link";
import { Suspense } from "react";
import FreeTimes from "@/components/FreeTimes";
import Loading from "@/components/Loading";
import { createClient } from "@/lib/supabase/server";
import { dayLabel, formatPrice, formatTime, isOpen, nextDays } from "@/lib/format";
import type { Service } from "@/lib/types";
import { book } from "./actions";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto max-w-md px-4 pb-16">
      <header className="py-8 text-center">
        <p className="text-sm uppercase tracking-widest text-teal-700">Pide tu cita</p>
        <h1 className="font-serif text-4xl text-stone-900">Peluquería Codi</h1>
        <p className="mt-1 text-sm text-stone-500">Martes a sábado · 10:00–14:00 y 16:00–20:00</p>
      </header>
      <Suspense fallback={<Loading />}>
        <Booking searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Booking({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  const get = (key: string) => (typeof params[key] === "string" ? params[key] : undefined);
  const [servicio, dia, hora] = [get("servicio"), get("dia"), get("hora")];

  const supabase = await createClient();
  const { data: services } = await supabase.from("services").select("*").order("position");
  const service = services?.find((s) => s.id === servicio);

  return (
    <div className="space-y-8">
      {get("error") && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800">Vaya, esa hora se acaba de ocupar. Elige otra, por favor.</p>
      )}

      <Step n={1} title="Elige el servicio">
        <ul className="space-y-2">
          {services?.map((s: Service) => (
            <li key={s.id}>
              <Link
                href={`/?servicio=${s.id}`}
                scroll={false}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 ${s.id === servicio ? "border-teal-600 bg-teal-50" : "border-stone-200 bg-white"}`}
              >
                <span>
                  <span className="font-semibold">{s.name}</span>
                  <span className="ml-2 text-sm text-stone-500">{s.duration_min} min</span>
                </span>
                <span className="font-semibold text-teal-800">{formatPrice(s.price_cents)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Step>

      {service && (
        <Step n={2} title="Elige el día">
          <div className="grid grid-cols-7 gap-2">
            {nextDays(14).map((day) => {
              const { weekday, day: number } = dayLabel(day);
              const label = (
                <>
                  <span className="block text-xs uppercase">{weekday}</span>
                  <span className="block text-lg font-semibold">{number}</span>
                </>
              );
              if (!isOpen(day)) {
                return (
                  <span key={day} className="rounded-xl py-2 text-center text-stone-300">
                    {label}
                  </span>
                );
              }
              return (
                <Link
                  key={day}
                  href={`/?servicio=${service.id}&dia=${day}`}
                  scroll={false}
                  className={`rounded-xl border py-2 text-center ${day === dia ? "border-teal-600 bg-teal-600 text-white" : "border-stone-200 bg-white"}`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </Step>
      )}

      {service && dia && (
        <Step n={3} title="Elige la hora">
          <Suspense fallback={<Loading />}>
            <FreeTimes service={service} day={dia} selected={hora} />
          </Suspense>
        </Step>
      )}

      {service && dia && hora && (
        <Step n={4} title="Tus datos">
          <form action={book} className="space-y-3">
            <input type="hidden" name="service_id" value={service.id} />
            <input type="hidden" name="starts_at" value={hora} />
            <input name="name" required minLength={2} maxLength={80} placeholder="Nombre" autoComplete="name" className="w-full rounded-xl border border-stone-300 px-4 py-3" />
            <input name="email" type="email" required placeholder="Email" autoComplete="email" className="w-full rounded-xl border border-stone-300 px-4 py-3" />
            <input name="phone" type="tel" required minLength={6} maxLength={20} placeholder="Teléfono" autoComplete="tel" className="w-full rounded-xl border border-stone-300 px-4 py-3" />
            <p className="text-xs text-stone-500">
              Solo usamos tus datos para gestionar tu cita y avisarte por email. Nadie más puede verlos.
            </p>
            <button className="w-full rounded-xl bg-teal-700 px-4 py-3 font-bold text-white hover:bg-teal-800">
              Confirmar cita · {service.name}, {formatTime(hora)}
            </button>
          </form>
        </Step>
      )}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-serif text-2xl text-stone-900">
        <span className="mr-2 text-teal-700">{n}.</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
