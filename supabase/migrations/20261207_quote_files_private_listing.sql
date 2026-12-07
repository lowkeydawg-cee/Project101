-- Customers' quote files: still downloadable by their (now random) link,
-- because the bucket is public, but nobody can list the folder any more.
-- A public bucket serves files by URL without any select policy; the select
-- policy only gave the public a way to list every uploaded file.
drop policy if exists "quote files are readable" on storage.objects;
drop policy if exists "admin lists quote files" on storage.objects;
create policy "admin lists quote files" on storage.objects for select
  to authenticated using (bucket_id = 'quote-files' and public.is_admin());

-- Remove the system test message left from 7 Dec 2026.
delete from public.inquiries where email = 'test@safehouse.rw' and name = 'Claude test';
