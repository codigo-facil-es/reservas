import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatTime } from "@/lib/format";
import type { Service } from "@/lib/types";

/** Solo las horas libres: la base de datos nunca nos dice quién ha reservado. */
export default async function FreeTimes({ service, day, selected }: { service: Service; day: string; selected?: string }) {
  const supabase = await createClient();
  const { data: times } = await supabase.rpc("free_slots", { p_service: service.id, p_day: day });

  if (!times?.length) return <p className="text-stone-500">No quedan horas libres este día. Prueba con otro.</p>;
  return (
    <div className="grid grid-cols-4 gap-2">
      {times.map((time: string) => (
        <Link
          key={time}
          href={`/?servicio=${service.id}&dia=${day}&hora=${encodeURIComponent(time)}`}
          scroll={false}
          className={`rounded-xl border py-2 text-center font-semibold ${time === selected ? "border-teal-600 bg-teal-600 text-white" : "border-stone-200 bg-white"}`}
        >
          {formatTime(time)}
        </Link>
      ))}
    </div>
  );
}
