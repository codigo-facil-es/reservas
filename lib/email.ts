import "server-only";
import { Resend } from "resend";
import { formatDateTime } from "@/lib/format";

// Sin dominio propio verificado, Resend envía desde onboarding@resend.dev y solo a tu propio email.
// Con tu dominio verificado en Resend, pon EMAIL_FROM (por ejemplo «Peluquería Codi <citas@tudominio.es>»).
const FROM = process.env.EMAIL_FROM ?? "Peluquería Codi <onboarding@resend.dev>";

type Appointment = { name: string; email: string; service: string; starts_at: string };

/** Lo que escribe el cliente nunca se mete tal cual en el HTML del email. */
const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendEmail(kind: "confirmación" | "recordatorio", cita: Appointment) {
  const when = formatDateTime(cita.starts_at);
  const subject = kind === "confirmación" ? `Cita confirmada: ${when}` : `Te esperamos mañana: ${when}`;
  const intro = kind === "confirmación" ? "tu cita está confirmada." : "te recordamos tu cita de mañana.";

  // La llave de Resend solo vive en el servidor (sin NEXT_PUBLIC_): el navegador nunca la ve.
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: FROM,
    to: cita.email,
    subject,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto; color: #1c1917">
        <h1 style="font-family: Georgia, serif; color: #0f766e">Peluquería Codi</h1>
        <p>Hola, ${escape(cita.name)}: ${intro}</p>
        <p style="font-size: 18px; background: #f0fdfa; padding: 16px; border-radius: 12px">
          <strong>${escape(cita.service)}</strong><br>${when}
        </p>
        <p>Si no puedes venir, llámanos al 910 000 000 y la cancelamos.</p>
      </div>`,
  });
  if (error) console.error(`No se pudo enviar el email de ${kind}:`, error.message);
}
