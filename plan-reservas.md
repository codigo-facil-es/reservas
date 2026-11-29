# Sistema de reservas online para peluquería

Una aplicación web sencilla que permite a los clientes de una peluquería reservar servicio, día y hora desde el móvil, recibir email de confirmación y recordatorio, y a la dueña gestionar las citas en tiempo real mediante un panel. El MVP está pensado para ser construido con Claude Code y desplegado rápidamente.

## Problema
Los clientes de la peluquería de barrio no pueden reservar citas de forma cómoda y la dueña no dispone de una herramienta simple para ver y gestionar esas reservas, lo que genera llamadas perdidas y desorganización.

## Para quién
Clientes de la peluquería (usuarios móviles) y la dueña (administradora sin conocimientos técnicos).

## Propuesta de valor
Reserva en segundos desde el móvil, recibe confirmación y recordatorio por email y controla todas las citas al instante desde un panel sencillo.

## MVP
**Imprescindible**
- Formulario web para seleccionar servicio, día y hora disponible
- Validación de disponibilidad y creación de reserva en la base de datos
- Email de confirmación enviado al cliente tras crear la reserva
- Email de recordatorio enviado 24 h antes de la cita
- Panel de gestión para la dueña que muestra reservas nuevas en tiempo real

**Para después**
- Gestión de servicios (añadir, editar, eliminar)
- Cancelación/modificación de reservas por parte del cliente
- Integración de pagos online
- Histórico de citas y estadísticas
- Notificaciones push al móvil

## Stack recomendado
- **Interfaz:** Next.js (React) con Tailwind CSS — Permite crear una SPA responsiva rápidamente y se integra nativamente con Vercel para despliegue sin servidor.
- **Backend:** API Routes de Next.js en Vercel (Node.js) — Facilita crear endpoints REST simples sin infraestructura extra y se ejecuta en el mismo entorno de despliegue.
- **Base de datos:** Supabase (PostgreSQL) — Ofrece una base de datos gestionada, API RESTful y autenticación integrada, ideal para MVP y con buen soporte de email mediante funciones.
- **Autenticación:** Supabase Auth (email/password + magic link) — Gestiona usuarios y dueña de forma segura sin necesidad de montar un servidor propio.
- **Despliegue:** Vercel — Despliegue continuo de Next.js con previsualizaciones, CDN global y fácil conexión a Supabase.

## Modelo de datos
- **users:** id (uuid), email (string), name (string), role (enum: client, owner)
- **services:** id (uuid), name (string), duration_minutes (int), price_cents (int)
- **bookings:** id (uuid), user_id (uuid), service_id (uuid), date (date), time (time), status (enum: pending, confirmed, cancelled)

## Plan paso a paso
### 1. Crear proyecto Next.js y configurar Tailwind
**Objetivo:** Tener la base del frontend lista para desarrollar UI

**Prompt para el agente:**
```
Inicia un nuevo proyecto con `npx create-next-app@latest peluqueria-reservas` y añade Tailwind CSS siguiendo la guía oficial. Asegúrate de que `npm run dev` muestra una página de inicio vacía con estilos Tailwind activos. Explica brevemente la estructura de carpetas creada.
```

**Cómo comprobarlo:** Abre http://localhost:3000 y verifica que la página muestra texto con la fuente y colores de Tailwind (p.ej. clase `text-center`).

### 2. Configurar Supabase y conectar al proyecto
**Objetivo:** Tener base de datos y auth disponibles

**Prompt para el agente:**
```
Crea un proyecto en Supabase (usa la consola web) con tabla `services` (nombre, duración, precio) y tabla `bookings` (user_id, service_id, date, time, status). Habilita Auth con email. Añade las credenciales a un archivo `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Instala el cliente `@supabase/supabase-js` y escribe una función `initSupabase()` que exporte la instancia. Explica cómo se conectan las tablas y la autenticación.
```

**Cómo comprobarlo:** En la consola del navegador, ejecuta `import { supabase } from '../lib/supabase'` y llama a `supabase.from('services').select()`; debe devolver un array vacío sin errores.

### 3. Implementar formulario de reserva
**Objetivo:** Permitir al cliente elegir servicio, día y hora disponible

**Prompt para el agente:**
```
Crea una página `/reserve` con un formulario que cargue los servicios desde Supabase, muestre un selector de fecha (solo fechas futuras) y, según la fecha elegida, muestre las horas libres (asume franjas de 30 min entre 9:00 y 18:00). Al enviar, verifica disponibilidad (no existe otra reserva con mismo service_id, date y time) y crea la fila en `bookings` con estado `pending`. Muestra un mensaje de éxito. Pide a Claude que explique cada paso y cómo probarlo manualmente.
```

**Cómo comprobarlo:** Rellena el formulario con datos válidos, envía y luego abre la consola Supabase > Table Editor > bookings; debe aparecer una fila con los datos introducidos.

### 4. Enviar email de confirmación tras crear reserva
**Objetivo:** Notificar al cliente que su cita está registrada

**Prompt para el agente:**
```
Utiliza Supabase Edge Functions (o Vercel Serverless) para crear una función `sendConfirmation` que reciba la reserva recién creada y envíe un email con `nodemailer` usando una cuenta Gmail de prueba. Llama a la función desde el endpoint que crea la reserva. Incluye en el email: nombre del cliente, servicio, fecha y hora. Pide que explique cómo probar el envío sin abrir el cliente de correo.
```

**Cómo comprobarlo:** Después de crear una reserva, revisa la bandeja de entrada del email usado en la prueba; debe contener el mensaje de confirmación con los datos correctos.

### 5. Programar email de recordatorio 24 h antes
**Objetivo:** Recordar la cita al cliente

**Prompt para el agente:**
```
Crea otra Edge Function `sendReminder` que se ejecute mediante Supabase Scheduler (cron) cada día a las 09:00. La función debe buscar reservas con `date = tomorrow` y `status = pending` y enviar un email de recordatorio similar al de confirmación. Explica cómo configurar el cron y cómo validar que se envía.
```

**Cómo comprobarlo:** Cambia temporalmente la fecha de una reserva a mañana, ejecuta manualmente la función desde la UI de Supabase y verifica que el email de recordatorio llega a la bandeja.

### 6. Construir panel de gestión para la dueña
**Objetivo:** Mostrar reservas en tiempo real

**Prompt para el agente:**
```
Crea una página `/admin` protegida (solo usuarios con role `owner`). Usa Supabase Realtime (subscriptions) para escuchar cambios en la tabla `bookings` y actualizar una tabla HTML que liste cliente, servicio, fecha y hora. Añade filtro por fecha. Explica cómo probar la actualización en tiempo real.
```

**Cómo comprobarlo:** Abre dos ventanas del navegador, una como cliente que crea una reserva y otra como dueña en `/admin`. Al crear la reserva, la tabla del admin debe actualizarse automáticamente sin refrescar.

### 7. Deploy a Vercel y configurar variables de entorno
**Objetivo:** Tener la app accesible públicamente

**Prompt para el agente:**
```
Conecta el repositorio a Vercel, asegura que las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` estén definidas en el dashboard de Vercel, y despliega. Pide a Claude que describa los pasos de verificación post‑deploy.
```

**Cómo comprobarlo:** Visita la URL asignada por Vercel, prueba el flujo completo (reserva, email, panel admin) y confirma que no aparecen errores 404 o CORS.

## Seguridad
- Usar Supabase Auth con email + password y habilitar Magic Link para evitar contraseñas débiles
- Almacenar solo los IDs de usuarios en la tabla bookings, nunca datos sensibles
- Validar en el backend que solo usuarios con role `owner` pueden acceder a `/admin`
- Escapar y sanitizar todos los inputs del formulario para prevenir inyección SQL (Supabase ya usa consultas parametrizadas)
- Configurar reglas RLS en Supabase: los clientes solo pueden leer/escribir sus propias reservas, el owner puede leer todas

## Riesgos
- Los usuarios pueden reservar la misma franja: mitigado con verificación de disponibilidad antes de insertar
- Fallos en el envío de emails pueden dejar al cliente sin confirmación: mitigado con reintentos y logs en la función
- Dependencia de Supabase para auth y DB: mitigado con backups diarios y plan de contingencia

## Valida con personas reales
Contacta a 5 clientes habituales de la peluquería (p.ej. a través de WhatsApp o en la tienda) y pídeles que prueben el flujo completo en un entorno de pruebas: abrir la página, seleccionar servicio, día y hora, enviar la reserva y confirmar que reciben el email de confirmación. Recoge su feedback sobre usabilidad, claridad del formulario y velocidad. Ajusta el MVP antes de lanzar al público.

---

## CLAUDE.md

# CLAUDE.md

## Descripción del producto
Sistema web de reservas para una peluquería de barrio. Clientes reservan servicio, día y hora desde móvil, reciben email de confirmación y recordatorio. La dueña gestiona citas en tiempo real mediante un panel.

## Stack elegido
- **Interfaz:** Next.js (React) + Tailwind CSS
- **Backend:** API Routes de Next.js en Vercel
- **Base de datos & Auth:** Supabase (PostgreSQL + Supabase Auth)
- **Despliegue:** Vercel
- **Funciones serverless:** Supabase Edge Functions (para emails) o Vercel Serverless

## Convenciones de código
- Usa TypeScript en todo el proyecto (`.tsx` y `.ts`).
- Nombres de carpetas: `pages/`, `components/`, `lib/` (para Supabase client), `functions/` (Edge Functions).
- Cada componente debe exportar por defecto y estar tipado.
- Los prompts deben incluir siempre:
  1. Contexto breve del objetivo.
  2. Criterios de aceptación claros.
  3. Solicitud de explicación paso a paso.
- Los checks deben poder ejecutarse sin conocimientos de programación (mirar UI, revisar tabla Supabase, abrir email).

## Estructura de carpetas
```
/peluqueria-reservas
│
├─ /pages
│   ├─ index.tsx          # landing
│   ├─ reserve.tsx        # formulario cliente
│   ├─ admin.tsx          # panel dueña (protected)
│   └─ api/
│       └─ bookings.ts   # endpoint crear reserva
│
├─ /components
│   ├─ ServiceSelect.tsx
│   ├─ DatePicker.tsx
│   └─ TimeSlotPicker.tsx
│
├─ /lib
│   └─ supabase.ts        # initSupabase()
│
├─ /functions
│   ├─ sendConfirmation.ts
│   └─ sendReminder.ts
│
├─ .env.local              # variables de entorno locales
└─ package.json
```

## Comandos principales
- `npm run dev` – arranca el servidor local.
- `npm run build && npm start` – build y start en producción.
- `vercel` – despliegue a Vercel.
- `supabase functions deploy <name>` – despliegue de Edge Functions.

## Reglas de seguridad (para Claude)
1. Nunca almacenar contraseñas en texto plano.
2. Solo exponer endpoints que requieran autenticación cuando sea necesario.
3. Aplicar Row Level Security (RLS) en Supabase según el rol.
4. Sanitizar y validar todos los datos de entrada.
5. No usar paquetes no auditados o con vulnerabilidades conocidas.

## Qué NO hacer
- No crear lógica de negocio en el cliente que pueda ser manipulada (ej. cálculo de disponibilidad sin validar en servidor).
- No exponer claves secretas (`SUPABASE_SERVICE_ROLE_KEY`) al frontend.
- No enviar correos sin usar una cuenta de prueba verificada.
- No omitir pruebas manuales después de cada paso.


---
Generado con Código Fácil · https://codigofacil.es
