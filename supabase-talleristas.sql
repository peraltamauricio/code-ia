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
