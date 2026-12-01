-- =============================================================
-- SPECIAL CAR — Endurecimiento de seguridad (ejecutar UNA vez)
-- Supabase → SQL Editor → New query → pegar todo → Run
--
-- PROBLEMA QUE CORRIGE:
--   Las políticas originales permitían escribir a CUALQUIER usuario
--   "authenticated". Si el registro público está activo en Supabase
--   (lo está por defecto), cualquiera podía crearse una cuenta con la
--   anon key (que es pública en js/supabase.js) y editar o borrar
--   todo el inventario y las fotos.
--
-- SOLUCIÓN: solo los correos de la tabla public.admins pueden escribir.
-- =============================================================

-- 1. Columnas que usa el panel admin y que faltaban en supabase_setup.sql
alter table public.vehicles add column if not exists sold      boolean default false;
alter table public.vehicles add column if not exists video_url text;
alter table public.vehicles add column if not exists docs      jsonb;
alter table public.vehicles add column if not exists sellers   jsonb default '[]'::jsonb;
alter table public.vehicles add column if not exists testimony jsonb;

-- 2. Lista de administradores (la fuente de verdad, no js/supabase.js)
create table if not exists public.admins (
  email      text primary key,
  label      text,
  created_at timestamptz default now()
);
alter table public.admins enable row level security;
-- Sin políticas: nadie puede leer ni modificar esta tabla desde el navegador.

insert into public.admins (email, label) values
  ('adminusados@specialcar.com.co',        'Admin'),
  ('ceo@specialcar.com.co',                'Gerencia'),
  ('directortransporte@specialcar.com.co', 'SuperAdmin')
on conflict (email) do nothing;

-- 3. Función que dice si el usuario actual es admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 4. Reemplazar políticas de escritura de vehicles
drop policy if exists "Escritura solo admins"  on public.vehicles;
drop policy if exists "Actualizar solo admins" on public.vehicles;
drop policy if exists "Eliminar solo admins"   on public.vehicles;

create policy "Insertar solo admins" on public.vehicles
  for insert to authenticated with check (public.is_admin());
create policy "Actualizar solo admins" on public.vehicles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Eliminar solo admins" on public.vehicles
  for delete to authenticated using (public.is_admin());
-- ("Lectura pública" se mantiene: el catálogo sigue visible para todos)

-- 5. Reemplazar políticas del bucket de fotos/videos
drop policy if exists "Subir fotos solo admins"    on storage.objects;
drop policy if exists "Eliminar fotos solo admins" on storage.objects;

create policy "Subir fotos solo admins" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vehicle-images' and public.is_admin());
create policy "Actualizar fotos solo admins" on storage.objects
  for update to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin());
create policy "Eliminar fotos solo admins" on storage.objects
  for delete to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin());

-- 6. Para agregar un admin nuevo:
--    a) Authentication → Users → Add user (correo + contraseña)
--    b) insert into public.admins (email, label) values ('nuevo@specialcar.com.co', 'Nombre');

-- 7. Comprobación (debe listar los 3 correos):
select * from public.admins;
