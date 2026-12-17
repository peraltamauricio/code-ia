-- CODE +IA — esquema de Supabase (Auth real + progreso + proyectos)
-- Ejecutar completo en: Supabase → SQL Editor → New query → Run

-- ---------------------------------------------------------------
-- 1) Tabla de perfiles (uno por usuario de Supabase Auth)
-- ---------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text unique not null,
  name text not null,
  role text not null default 'student' check (role in ('student','admin')),
  progress boolean[] not null default array_fill(false, array[11]),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

-- Cualquier usuario logueado puede leer todos los perfiles
-- (nicknames y progreso no son datos sensibles acá; el admin
-- necesita ver la lista completa para el panel de seguimiento).
create policy "profiles_select_authenticated"
  on profiles for select
  to authenticated
  using (true);

-- Solo un admin puede actualizar perfiles (tildar progreso de otros).
create policy "profiles_update_admin_only"
  on profiles for update
  to authenticated
  using (exists (select 1 from profiles me where me.id = auth.uid() and me.role = 'admin'))
  with check (exists (select 1 from profiles me where me.id = auth.uid() and me.role = 'admin'));

-- No hay policy de INSERT para authenticated/anon a propósito:
-- las cuentas se crean únicamente desde /api/create-student, que usa
-- la service role key (server-side) y por lo tanto se salta RLS.

-- ---------------------------------------------------------------
-- 2) Storage: bucket público "projects" para los proyectos HTML/CSS/JS
-- ---------------------------------------------------------------
-- Creá el bucket desde el dashboard (Storage → New bucket → "projects" → Public)
-- o corré esto:
insert into storage.buckets (id, name, public)
values ('projects', 'projects', true)
on conflict (id) do nothing;

-- Cada estudiante solo puede subir/editar/borrar dentro de su propia
-- carpeta, nombrada con su auth.uid(). La lectura es pública (bucket
-- público) para que los links "ver proyecto" funcionen sin login.
create policy "projects_insert_own_folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'projects'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "projects_update_own_folder"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'projects'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "projects_delete_own_folder"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'projects'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Para que cada alumno pueda LISTAR y re-subir (upsert) archivos de su propia carpeta.
-- (Sin esta policy, la lista "mis proyectos" sale vacía y subir un archivo con el mismo nombre falla.)
drop policy if exists "projects_select_own_folder" on storage.objects;
create policy "projects_select_own_folder"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'projects'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- CODE +IA — permite que los talleristas (role = 'admin') suban, pisen y borren
-- proyectos en la carpeta de cualquier alumno. Correr una sola vez en
-- Supabase → SQL Editor → New query → Run.
drop policy if exists "projects_admin_all" on storage.objects;
create policy "projects_admin_all"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'projects'
    and exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'admin')
  )
  with check (
    bucket_id = 'projects'
    and exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'admin')
  );

-- ---------------------------------------------------------------
-- 3) Primeros dos admins (Mauri y Siro) — paso manual, una sola vez
-- ---------------------------------------------------------------
-- Supabase Auth no permite crear usuarios por SQL plano de forma segura,
-- así que el primer alta de un admin se hace a mano:
--
-- 1. Supabase Dashboard → Authentication → Users → Add user
--    - email: mauri@codeia.com   password: la que quieras
--    - email: siro@codeia.com    password: la que quieras
--    (el "email" es interno, nadie lo usa: el login real es por nickname)
--
-- 2. Copiá el UUID que les asignó Supabase a cada uno y corré:
--
-- insert into profiles (id, nickname, name, role) values
--   ('PEGAR-UUID-DE-MAURI', 'mauri', 'Mauri', 'admin'),
--   ('PEGAR-UUID-DE-SIRO',  'siro',  'Siro',  'admin');
--
-- Una vez que existe al menos un admin, el resto de los estudiantes
-- se crean directamente desde el panel del taller (/portal), sin
-- volver a tocar SQL.

-- ---------------------------------------------------------------
-- 4) Ranking del quiz (/jugar) — correr una sola vez
-- ---------------------------------------------------------------
create table if not exists quiz_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null,
  score int not null check (score between 0 and 4000),
  hits int not null default 0,
  total int not null default 10,
  cat text not null default 'todo',
  created_at timestamptz not null default now()
);

alter table quiz_scores enable row level security;

-- El ranking lo puede ver cualquiera (solo nicknames y puntos).
create policy "quiz_scores_select_all"
  on quiz_scores for select
  to anon, authenticated
  using (true);

-- Cada alumno solo puede guardar partidas a su nombre.
create policy "quiz_scores_insert_own"
  on quiz_scores for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and nickname = (select p.nickname from profiles p where p.id = auth.uid())
  );

-- Los admins pueden borrar partidas (por ejemplo, para reiniciar el ranking).
create policy "quiz_scores_delete_admin"
  on quiz_scores for delete
  to authenticated
  using (exists (select 1 from profiles me where me.id = auth.uid() and me.role = 'admin'));
