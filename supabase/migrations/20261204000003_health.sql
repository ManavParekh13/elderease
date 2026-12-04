-- Tiny public table for the daily uptime check. Contains no user data.
-- GET /rest/v1/health?select=status with the anon key returns [{"status":"ok"}].

create table if not exists public.health (
  id     smallint primary key check (id = 1),
  status text not null default 'ok'
);
insert into public.health (id, status) values (1, 'ok') on conflict (id) do nothing;

alter table public.health enable row level security;
revoke all on table public.health from anon, authenticated;
grant select on table public.health to anon, authenticated;

drop policy if exists "health: public read" on public.health;
create policy "health: public read" on public.health for select to anon, authenticated using (true);
