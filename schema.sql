-- Pegar todo esto en Supabase > SQL Editor > New query > Run

create extension if not exists pgcrypto;

create table if not exists public.consultorios (
  id uuid primary key default gen_random_uuid(),
  ext_id text unique,                 -- 'osm:node/123' o 'g:ChIJ...' si vino importado
  nombre text not null default 'Consultorio sin nombre',
  direccion text,
  localidad text,
  lat double precision not null,
  lng double precision not null,
  telefono text,
  email text,
  web text,
  estado text not null default 'pendiente',
  odontologos int,
  secretarias int,
  sillones int,
  especialidades text,
  gestion text,                       -- papel / excel / app / no sabe
  app_actual text,
  conocido text,
  decisor text,
  horario text,
  proxima_accion text,
  proxima_fecha date,
  asignado_a text,
  notas text,
  ultima_visita timestamptz,
  ultima_visita_por text,
  creado_por text,
  actualizado_por text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.visitas (
  id uuid primary key default gen_random_uuid(),
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  usuario text,
  resultado text,
  nota text,
  fecha timestamptz not null default now()
);
create index if not exists visitas_consultorio_idx on public.visitas(consultorio_id);

create or replace function public.tocar_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists consultorios_updated on public.consultorios;
create trigger consultorios_updated before update on public.consultorios
  for each row execute function public.tocar_updated_at();

-- Seguridad: solo usuarios con sesión iniciada pueden leer y escribir
alter table public.consultorios enable row level security;
alter table public.visitas enable row level security;

drop policy if exists "equipo consultorios" on public.consultorios;
create policy "equipo consultorios" on public.consultorios
  for all to authenticated using (true) with check (true);

drop policy if exists "equipo visitas" on public.visitas;
create policy "equipo visitas" on public.visitas
  for all to authenticated using (true) with check (true);

-- Tiempo real: lo que cambia uno lo ve el otro al instante
alter publication supabase_realtime add table public.consultorios;
alter publication supabase_realtime add table public.visitas;
