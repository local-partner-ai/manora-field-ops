-- Mates Receipt: what the bills of lading say against what was counted, for the ship to sign.
-- Additive: existing rows keep working.
alter table public.cargo_lines
  add column marks text not null default '',
  add column serial text not null default '',
  add column cbm numeric check (cbm >= 0);
alter table public.reports drop constraint reports_kind_check;
alter table public.reports
  add constraint reports_kind_check check (kind in ('DAR','VSR','MR')),
  add column receipt jsonb;
