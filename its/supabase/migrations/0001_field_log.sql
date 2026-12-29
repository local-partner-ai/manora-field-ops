-- ITS Field Log. Every table is readable only by people listed in public.members.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('director','site')),
  created_at timestamptz not null default now()
);

-- Invites are only ever touched by the join function (service role).
create table public.invites (
  email text primary key check (email = lower(email)),
  name text not null,
  role text not null check (role in ('director','site')),
  code_hash text not null,
  attempts int not null default 0,
  expires_at timestamptz not null default now() + interval '14 days',
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create function private.my_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from public.members where user_id = (select auth.uid()) $$;
revoke all on function private.my_role() from public;
grant execute on function private.my_role() to authenticated;

create table public.projects (
  id uuid primary key,
  ref text not null default '',
  client text not null default '',
  craft text not null default 'Vessel',
  vessel text not null default '',
  voyage text not null default '',
  imo text not null default '',
  prev_port text not null default '',
  port text not null default '',
  terminal text not null default '',
  berth text not null default '',
  docked_at text not null default '',
  side_to text not null default '',
  agent text not null default '',
  linehandlers text not null default '',
  operation text not null default 'Discharge',
  closed boolean not null default false
);
create table public.cargo_lines (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  bl text not null default '',
  cargo text not null default '',
  unit text not null default 'pieces',
  planned int not null default 0 check (planned >= 0),
  hold text not null default '',
  sort int not null default 0
);
-- A shift id is project:date:number, so two phones starting the same shift offline meet on one row.
create table public.shifts (
  id text primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  day date not null,
  no int not null check (no between 1 and 9),
  name text not null default '',
  start_time text not null default '',
  end_time text not null default '',
  st_hours numeric check (st_hours >= 0),
  ot_hours numeric check (ot_hours >= 0)
);
create table public.log_entries (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  shift_id text not null references public.shifts(id) on delete cascade,
  start_time text not null,
  end_time text not null default '',
  hatch text not null default '',
  body text not null,
  source text not null default 'typed'
);
-- One row per count, so two people counting at once add up instead of overwriting each other.
create table public.counts (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  shift_id text not null references public.shifts(id) on delete cascade,
  line_id uuid not null references public.cargo_lines(id) on delete cascade,
  qty int not null,
  hatch text not null default '',
  counted_at text not null default ''
);
create table public.photos (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  shift_id text not null references public.shifts(id) on delete cascade,
  entry_id uuid references public.log_entries(id) on delete set null,
  caption text not null default '',
  taken_at text not null default ''
);
create table public.reports (
  id text primary key references public.shifts(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft','submitted','approved')),
  remarks text not null default '',
  line_notes jsonb not null default '{}',
  prepared_by text not null default '',
  prepared_at timestamptz,
  submitted_at timestamptz,
  approved_by text not null default '',
  approved_at timestamptz,
  returned_note text not null default '',
  snapshot jsonb
);

create function private.stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := coalesce((select auth.uid()), new.updated_by);
  if tg_op = 'INSERT' then
    new.created_by := coalesce((select auth.uid()), new.created_by);
  else
    new.created_by := old.created_by;
    new.id := old.id;
    new.project_id := old.project_id;
  end if;
  return new;
end $$;
create function private.stamp_project() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := coalesce((select auth.uid()), new.updated_by);
  if tg_op = 'INSERT' then new.created_by := coalesce((select auth.uid()), new.created_by);
  else new.created_by := old.created_by; new.id := old.id; end if;
  return new;
end $$;

-- A site user can draft and submit. Only a director can approve, reopen or change an approved report.
create function private.guard_report() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or (select private.my_role()) = 'director' then return new; end if;
  if tg_op = 'UPDATE' and old.status = 'approved' then
    raise exception 'This report is approved. Only a director can change it.' using errcode = '42501';
  end if;
  if new.status = 'approved' or new.snapshot is not null or new.approved_by <> '' or new.approved_at is not null then
    raise exception 'Only a director can approve a report.' using errcode = '42501';
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['projects','cargo_lines','shifts','log_entries','counts','photos','reports'] loop
    execute format('alter table public.%I add column created_by uuid, add column updated_by uuid, add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now(), add column deleted boolean not null default false', t);
    execute format('create trigger stamp before insert or update on public.%I for each row execute function private.%s()', t, case when t='projects' then 'stamp_project' else 'stamp' end);
    execute format('create index on public.%I (updated_at)', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "members read" on public.%I for select to authenticated using ((select private.my_role()) is not null)', t);
    if t in ('projects','cargo_lines') then
      execute format('create policy "director adds" on public.%I for insert to authenticated with check ((select private.my_role()) = ''director'')', t);
      execute format('create policy "director edits" on public.%I for update to authenticated using ((select private.my_role()) = ''director'') with check ((select private.my_role()) = ''director'')', t);
    else
      execute format('create policy "members add" on public.%I for insert to authenticated with check ((select private.my_role()) is not null)', t);
      execute format('create policy "members edit" on public.%I for update to authenticated using ((select private.my_role()) is not null) with check ((select private.my_role()) is not null)', t);
    end if;
    if t <> 'projects' then execute format('create index on public.%I (project_id)', t); end if;
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
  end loop;
end $$;
create trigger guard before insert or update on public.reports for each row execute function private.guard_report();
create index on public.log_entries (shift_id);
create index on public.counts (shift_id);
create index on public.counts (line_id);
create index on public.photos (shift_id);
create index on public.photos (entry_id);

alter table public.members enable row level security;
alter table public.invites enable row level security;
revoke all on public.members, public.invites from anon, authenticated;
grant select on public.members to authenticated;
create policy "members read" on public.members for select to authenticated using ((select private.my_role()) is not null);

-- The join function runs as the service role.
grant select, insert, update on public.members, public.invites to service_role;
grant select on public.projects, public.cargo_lines, public.shifts, public.log_entries, public.counts, public.photos, public.reports to service_role;
