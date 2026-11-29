# Peluquería Codi · sistema de reservas online

El código del tutorial de [Código Fácil](https://www.codigofacil.es/aprender) **«Sistema de reservas inteligente»**:
los clientes eligen servicio, día y una hora libre desde el móvil y reciben un **email de confirmación**; el día antes,
un **recordatorio automático**. La peluquería ve las citas nuevas **en tiempo real** en un panel privado y puede
cancelarlas.

«Peluquería Codi» es un negocio inventado; todo lo demás es real.

Demo: <https://reservas-chi-five.vercel.app>

## Sigue el vídeo capítulo a capítulo

Cada capítulo tiene su etiqueta, con el código exactamente como queda al terminarlo:

| Etiqueta | Capítulo | Qué añade |
|---|---|---|
| [`cap-2`](../../tree/cap-2) | El proyecto y la base de datos | Servicios y citas, seguridad (RLS) para datos personales, horas libres sin solapes |
| [`cap-3`](../../tree/cap-3) | La página de reservas | Servicio → día → hora libre → tus datos, con Server Actions |
| [`cap-4`](../../tree/cap-4) | El email de confirmación | Resend, con la clave solo en el servidor |
| [`cap-5`](../../tree/cap-5) | El panel en tiempo real | Inicio de sesión, citas que aparecen solas con aviso y sonido, cancelar |
| [`cap-6`](../../tree/cap-6) | Recordatorios y publicar | Ruta protegida con un secreto y Vercel Cron |

```bash
git clone https://github.com/codigo-facil-es/reservas.git
cd reservas
git checkout cap-3   # o el capítulo que quieras
```

## Ponerlo en marcha

1. Crea un proyecto en [Supabase](https://supabase.com) y ejecuta en el editor SQL `supabase/schema.sql` y después
   `supabase/seed.sql` (los servicios de ejemplo).
2. En Authentication → Users crea la cuenta de la peluquería, y desactiva los registros nuevos
   (Authentication → Sign In / Providers → «Allow new users to sign up»): así solo ella puede entrar en el panel.
3. Crea una cuenta en [Resend](https://resend.com) y una clave con permiso solo para enviar.
4. Crea `.env.local` (tienes la lista en `.env.example`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
   SUPABASE_SECRET_KEY=sb_secret_…
   RESEND_API_KEY=re_…
   EMAIL_FROM="Tu negocio <citas@tudominio.es>"
   CRON_SECRET=<una cadena larga y aleatoria>
   ```
   Sin `EMAIL_FROM`, Resend envía desde `onboarding@resend.dev` y **solo a tu propio email** (perfecto para probar).
   Para enviar a cualquier cliente, verifica tu dominio en Resend (mejor un subdominio, para no tocar tu correo).
5. Instala y arranca:
   ```bash
   npm install
   npm run dev
   ```
   Las reservas están en <http://localhost:3000> y el panel en <http://localhost:3000/panel>.
6. Para publicarla, importa el repositorio en [Vercel](https://vercel.com/new) con esas variables. `vercel.json`
   programa el recordatorio cada día a las 8:00 (UTC).

## Cómo están protegidos los datos personales

- La clave publicable es pública a propósito: va dentro de la web.
- Dos capas en la base de datos (`supabase/schema.sql`): los **permisos** dicen qué tablas puede usar la web, y las
  **reglas por fila (RLS)** qué filas ve cada uno. Cualquiera puede **pedir** una cita, pero nadie de fuera puede
  **leer** las de los demás; solo la peluquería, con su sesión, las ve y las cancela.
- Las horas libres salen de una función (`free_slots`) que nunca dice quién ha reservado.
- Dos citas no pueden solaparse: lo impide la propia base de datos, aunque lleguen en el mismo segundo.
- La clave de Resend, la llave secreta de Supabase y `CRON_SECRET` solo existen en el servidor.

## Herramientas

Next.js 16 (App Router, TypeScript, Tailwind CSS) · Supabase (base de datos, inicio de sesión y tiempo real) ·
Resend · Vercel (y Vercel Cron). El plan inicial se hizo con [De idea a plan](https://www.codigofacil.es/crear)
(`plan-reservas.md`).
