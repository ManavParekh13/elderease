-- Minimal stand-in for what Supabase provides, so the migrations can be tested in plain Postgres.
-- Mirrors Supabase: auth.uid() reads the JWT "sub" claim, and the API roles get broad default
-- grants on public tables, so only RLS (not missing grants) stands between users.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
