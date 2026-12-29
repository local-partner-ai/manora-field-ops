-- Requests from the client call: cargo problems, job documents, report sections, internal notes, heavy lifts.
-- Additive: existing rows keep working.
alter table public.cargo_lines
  add column heavy boolean not null default false,
  add column weight_mt numeric;
alter table public.reports
  add column hidden jsonb,
  add column internal text not null default '';

create table public.exceptions (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  shift_id text not null references public.shifts(id) on delete cascade,
  line_id uuid not null references public.cargo_lines(id) on delete cascade,
  kind text not null default 'Damage' check (kind in ('Damage','Missing','Extra','Other')),
  qty integer not null default 1 check (qty between 1 and 999999),
  body text not null default ''
);
create table public.docs (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  mime text not null,
  size integer not null default 0
);
do $$
declare t text;
begin
  foreach t in array array['exceptions','docs'] loop
    execute format('alter table public.%I add column created_by uuid, add column updated_by uuid, add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now(), add column deleted boolean not null default false', t);
    execute format('create trigger stamp before insert or update on public.%I for each row execute function private.stamp()', t);
    execute format('create index on public.%I (updated_at)', t);
    execute format('create index on public.%I (project_id)', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "members read" on public.%I for select to authenticated using ((select private.my_role()) is not null)', t);
    execute format('create policy "members add" on public.%I for insert to authenticated with check ((select private.my_role()) is not null)', t);
    execute format('create policy "members edit" on public.%I for update to authenticated using ((select private.my_role()) is not null) with check ((select private.my_role()) is not null)', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format('grant select on public.%I to service_role', t);
  end loop;
end $$;
create index on public.exceptions (shift_id);
create index on public.exceptions (line_id);

-- Private bucket for packing lists, stow plans and the like. No web pages or scripts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('docs', 'docs', false, 26214400, array['application/pdf','image/jpeg','image/png','text/csv',
  'application/vnd.ms-excel','application/msword',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
create policy "members read docs" on storage.objects for select to authenticated
  using (bucket_id = 'docs' and (select private.my_role()) is not null);
create policy "members add docs" on storage.objects for insert to authenticated
  with check (bucket_id = 'docs' and (select private.my_role()) is not null);
