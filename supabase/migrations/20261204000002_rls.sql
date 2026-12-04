-- Row Level Security: each signed-in user reads and writes only their own rows.
-- anon (not signed in) gets no access to user data at all.

alter table public.users              enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.medicines          enable row level security;
alter table public.events             enable row level security;

revoke all on table public.users, public.emergency_contacts, public.medicines, public.events from anon;
grant select, insert, update, delete
  on table public.users, public.emergency_contacts, public.medicines, public.events to authenticated;

-- users: the row's id is the auth user id
drop policy if exists "users: select own" on public.users;
drop policy if exists "users: insert own" on public.users;
drop policy if exists "users: update own" on public.users;
drop policy if exists "users: delete own" on public.users;
create policy "users: select own" on public.users for select to authenticated
  using ((select auth.uid()) = id);
create policy "users: insert own" on public.users for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "users: update own" on public.users for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "users: delete own" on public.users for delete to authenticated
  using ((select auth.uid()) = id);

-- the three child tables share the same user_id policies
do $$
declare t text;
begin
  foreach t in array array['emergency_contacts', 'medicines', 'events'] loop
    execute format('drop policy if exists "%1$s: select own" on public.%1$I', t);
    execute format('drop policy if exists "%1$s: insert own" on public.%1$I', t);
    execute format('drop policy if exists "%1$s: update own" on public.%1$I', t);
    execute format('drop policy if exists "%1$s: delete own" on public.%1$I', t);
    execute format('create policy "%1$s: select own" on public.%1$I for select to authenticated
                      using ((select auth.uid()) = user_id)', t);
    execute format('create policy "%1$s: insert own" on public.%1$I for insert to authenticated
                      with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "%1$s: update own" on public.%1$I for update to authenticated
                      using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "%1$s: delete own" on public.%1$I for delete to authenticated
                      using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
