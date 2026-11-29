// Todas las horas se enseñan en hora de Madrid, esté donde esté el servidor.
const TZ = "Europe/Madrid";
const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export const formatPrice = (cents: number) => euros.format(cents / 100);

/** "10:30" */
export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: TZ });

/** "miércoles, 2 de diciembre, 10:30" */
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: TZ });

/** El día en Madrid de un instante: "2026-12-02". */
export const madridDay = (date: Date | string) => new Date(date).toLocaleDateString("en-CA", { timeZone: TZ });

/** Hoy y los días siguientes, como "2026-12-02". */
export function nextDays(count: number) {
  const today = new Date(`${madridDay(new Date())}T12:00:00Z`);
  return Array.from({ length: count }, (_, i) => new Date(today.getTime() + i * 86_400_000).toISOString().slice(0, 10));
}

/** Abrimos de martes (2) a sábado (6). */
export const isOpen = (day: string) => [2, 3, 4, 5, 6].includes(new Date(`${day}T12:00:00Z`).getUTCDay());

/** { weekday: "mié", day: "2" } */
export function dayLabel(day: string) {
  const date = new Date(`${day}T12:00:00Z`);
  return {
    weekday: date.toLocaleDateString("es-ES", { weekday: "short", timeZone: "UTC" }),
    day: date.toLocaleDateString("es-ES", { day: "numeric", timeZone: "UTC" }),
  };
}
