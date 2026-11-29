import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Supabase con la llave secreta: se salta la seguridad (RLS). Solo para tareas del servidor, nunca en el navegador. */
export const createAdminClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
