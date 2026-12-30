-- A director can take a person's access away and give it back. Their name stays on what they logged.
-- Additive: existing rows keep working.
alter table public.members add column removed_at timestamptz;
create or replace function private.my_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from public.members where user_id = (select auth.uid()) and removed_at is null $$;
