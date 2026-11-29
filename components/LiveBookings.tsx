"use client";

import { useEffect, useState } from "react";
import { cancelBooking } from "@/app/panel/actions";
import { createClient } from "@/lib/supabase/client";
import { formatTime, madridDay } from "@/lib/format";
import type { Booking, Service } from "@/lib/types";

type Props = { services: Service[]; initialBookings: Booking[] };

export default function LiveBookings({ services, initialBookings }: Props) {
  const [bookings, setBookings] = useState(initialBookings);
  const [toast, setToast] = useState<string | null>(null);
  const serviceName = (id: string) => services.find((s) => s.id === id)?.name ?? "";

  // Tiempo real: cada cita nueva aparece sola, con aviso y sonido.
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("citas")
      .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, (change) => {
        const booking = change.new as Booking;
        if (booking.status === "cancelada") {
          setBookings((list) => list.filter((b) => b.id !== booking.id));
          return;
        }
        setBookings((list) => [...list.filter((b) => b.id !== booking.id), booking]);
        if (change.eventType === "INSERT") {
          setToast(`Nueva cita: ${booking.name} · ${formatTime(booking.starts_at)}`);
          playPop();
        }
      });

    // Primero la sesión: el canal entra como la peluquería, y así la seguridad (RLS) le deja recibir las citas.
    let active = true;
    supabase.realtime.setAuth().then(() => active && channel.subscribe());
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Agrupadas por día (en hora de Madrid), de la más próxima a la más lejana.
  const days = new Map<string, Booking[]>();
  for (const booking of [...bookings].sort((a, b) => a.starts_at.localeCompare(b.starts_at))) {
    const day = madridDay(booking.starts_at);
    days.set(day, [...(days.get(day) ?? []), booking]);
  }

  return (
    <>
      {days.size === 0 && <p className="text-stone-500">No hay citas próximas.</p>}
      {[...days].map(([day, list]) => (
        <section key={day} className="mb-8">
          <h2 className="mb-3 border-b border-teal-200 pb-1 font-serif text-2xl text-teal-800 first-letter:uppercase">{dayTitle(day)}</h2>
          <ul className="space-y-2">
            {list.map((b) => (
              <li key={b.id} className="flex items-center gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3">
                <span className="text-xl font-bold tabular-nums">{formatTime(b.starts_at)}</span>
                <span className="flex-1">
                  <span className="block font-semibold">{b.name}</span>
                  <span className="block text-sm text-stone-500">
                    {serviceName(b.service_id)} · {b.phone}
                  </span>
                </span>
                <button
                  onClick={() => confirm(`¿Cancelar la cita de ${b.name}?`) && cancelBooking(b.id)}
                  className="text-sm text-red-700 hover:underline"
                >
                  Cancelar
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {toast && (
        <div className="fixed inset-x-4 bottom-6 mx-auto max-w-md rounded-xl bg-teal-700 px-5 py-4 font-semibold text-white shadow-lg">🔔 {toast}</div>
      )}
    </>
  );
}

/** "Hoy", "Mañana" o "miércoles, 2 de diciembre". */
function dayTitle(day: string) {
  const today = madridDay(new Date());
  const tomorrow = madridDay(new Date(Date.now() + 86_400_000));
  if (day === today) return "Hoy";
  if (day === tomorrow) return "Mañana";
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

/** Un «pop» corto hecho con el propio navegador, sin archivos de sonido. */
function playPop() {
  const audio = new AudioContext();
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.setValueAtTime(880, audio.currentTime);
  tone.frequency.exponentialRampToValueAtTime(440, audio.currentTime + 0.15);
  volume.gain.setValueAtTime(0.3, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.2);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.2);
}
