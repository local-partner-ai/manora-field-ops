-- Everything the full app needs on top of the log: crew, objectives, surveys, sign-off and sending.
-- Additive: existing rows keep working.
alter table public.projects
  add column name text not null default '',
  add column contact text not null default '',
  add column contact_email text not null default '',
  add column start_date text not null default '',
  add column end_date text not null default '',
  add column vessel_info jsonb not null default '{}';
alter table public.shifts
  add column draft_fwd text not null default '',
  add column draft_aft text not null default '',
  add column gangs text not null default '';
alter table public.log_entries
  add column kind text not null default 'General',
  add column ev text not null default '',
  add column line_id uuid references public.cargo_lines(id) on delete set null;
alter table public.photos add column line_id uuid references public.cargo_lines(id) on delete set null;
-- a count made by a "landed" log entry goes away with that entry
alter table public.counts add column entry_id uuid references public.log_entries(id) on delete set null;

create table public.crew (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  role text not null default '',
  company text not null default ''
);
create table public.signins (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  shift_id text not null references public.shifts(id) on delete cascade,
  crew_id uuid not null references public.crew(id) on delete cascade,
  time_in timestamptz not null,
  time_out timestamptz,
  ack boolean not null default false
);
create table public.objectives (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  day date not null,
  body text not null,
  due text not null default '',
  done boolean not null default false
);
do $$
declare t text;
begin
  foreach t in array array['crew','signins','objectives'] loop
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
create index on public.signins (shift_id);
create index on public.signins (crew_id);
create index on public.log_entries (line_id);
create index on public.photos (line_id);
create index on public.counts (entry_id);

-- Reports: a daily log uses its shift's id; a vessel survey has its own id.
alter table public.reports drop constraint reports_id_fkey;
alter table public.reports drop constraint reports_status_check;
alter table public.reports
  add constraint reports_status_check check (status in ('draft','submitted','approved','sent')),
  add column kind text not null default 'DAR' check (kind in ('DAR','VSR')),
  add column day date,
  add column scope text,
  add column survey jsonb,
  add column signed jsonb,
  add column photo_ids jsonb,
  add column sent_to text not null default '',
  add column sent_at timestamptz;

create or replace function private.guard_report() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or (select private.my_role()) = 'director' then return new; end if;
  if tg_op = 'UPDATE' and old.status in ('approved','sent') then
    raise exception 'This report is approved. Only a director can change it.' using errcode = '42501';
  end if;
  if new.status in ('approved','sent') or new.snapshot is not null or new.approved_by <> '' or new.approved_at is not null
     or new.sent_to <> '' or new.sent_at is not null then
    raise exception 'Only a director can approve or send a report.' using errcode = '42501';
  end if;
  return new;
end $$;
