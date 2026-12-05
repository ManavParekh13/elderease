-- The hackathon prototype created public.users without accounts (no auth link) and without RLS,
-- so anyone holding the public anon key could read and change every row. This keeps that data
-- (it is not deleted) but moves it out of the API's reach before the new schema is created.
-- On a fresh project there is no such table and this does nothing.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'users' and column_name = 'emergency1_phone'
  ) then
    alter table public.users rename to users_legacy_hackathon;
  end if;

  if to_regclass('public.users_legacy_hackathon') is not null then
    alter table public.users_legacy_hackathon enable row level security;
    revoke all on table public.users_legacy_hackathon from anon, authenticated;
    comment on table public.users_legacy_hackathon is
      'Hackathon prototype data (no accounts). Locked: RLS on, no policies, no API grants. Safe to drop.';
  end if;
end $$;
