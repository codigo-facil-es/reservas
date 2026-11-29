-- Peluquería Codi: los servicios y las reservas.
create table services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  duration_min int not null check (duration_min > 0),
  price_cents int not null check (price_cents >= 0),
  position int not null default 0
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  service_id uuid references services not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (char_length(phone) between 6 and 20),
  status text not null default 'confirmada' check (status in ('confirmada', 'cancelada')),
  reminder_sent boolean not null default false,
  created_at timestamptz not null default now(),
  -- Una sola silla: dos citas confirmadas nunca pueden solaparse, ni aunque lleguen en el mismo segundo.
  constraint sin_solapes exclude using gist (tstzrange(starts_at, ends_at) with &&) where (status = 'confirmada')
);

-- Seguridad: los servicios son públicos; las reservas tienen datos personales.
alter table services enable row level security;
alter table bookings enable row level security;

create policy "servicios públicos" on services for select using (true);

-- Cualquiera puede pedir cita, pero nadie de fuera puede leer las citas de los demás.
create policy "pedir cita" on bookings for insert to anon, authenticated with check (true);
-- La peluquería (el registro está desactivado: solo existe su cuenta) ve y gestiona todas.
create policy "la peluquería las ve" on bookings for select to authenticated using (true);
create policy "la peluquería las gestiona" on bookings for update to authenticated using (true);

-- Permisos de la API: Supabase ya no abre las tablas nuevas a la web; lo decimos nosotros.
-- Dos capas: estos permisos dicen qué tablas puede usar la web; las reglas de arriba, qué filas ve cada uno.
grant select on services to anon, authenticated;
grant select, insert on bookings to anon, authenticated;
grant update on bookings to authenticated;

-- Horas libres de un servicio en un día, sin enseñar quién ha reservado.
-- Martes a sábado, de 10 a 14 y de 16 a 20 (hora de Madrid), una cita cada 30 minutos.
create function free_slots(p_service uuid, p_day date)
returns setof timestamptz
language sql stable security definer set search_path = public
as $$
  select hora at time zone 'Europe/Madrid'
  from services s,
    (values (time '10:00', time '14:00'), (time '16:00', time '20:00')) as turno(abre, cierra),
    generate_series(p_day + turno.abre, p_day + turno.cierra - make_interval(mins => s.duration_min), interval '30 minutes') as hora
  where s.id = p_service
    and extract(isodow from p_day) between 2 and 6
    and hora at time zone 'Europe/Madrid' > now()
    and not exists (
      select 1 from bookings b
      where b.status = 'confirmada'
        and tstzrange(b.starts_at, b.ends_at) && tstzrange(
          hora at time zone 'Europe/Madrid',
          hora at time zone 'Europe/Madrid' + make_interval(mins => s.duration_min))
    )
  order by 1
$$;

-- Al pedir cita, la base de datos decide la hora de fin y comprueba que la hora está libre.
create function check_booking() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  new.status := 'confirmada';
  new.reminder_sent := false;
  new.ends_at := new.starts_at + make_interval(mins => (select duration_min from services where id = new.service_id));
  if new.starts_at not in (select free_slots(new.service_id, (new.starts_at at time zone 'Europe/Madrid')::date)) then
    raise exception 'Esa hora ya no está libre' using errcode = 'P0001';
  end if;
  return new;
end
$$;

create trigger check_booking before insert on bookings for each row execute function check_booking();

-- Tiempo real: el panel se entera al momento de cada cita nueva.
alter publication supabase_realtime add table bookings;
