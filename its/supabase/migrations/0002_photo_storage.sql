insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg']);
create policy "members read photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (select private.my_role()) is not null);
create policy "members add photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (select private.my_role()) is not null);
