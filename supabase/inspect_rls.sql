-- Run in the Supabase SQL editor. Read-only: shows whether Row Level Security is
-- enabled on the app's tables and which policies exist.

-- 1. Is RLS enabled?
select c.relname                as table_name,
       c.relrowsecurity         as rls_enabled,
       c.relforcerowsecurity    as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in ('users', 'emergency_contacts', 'medicines', 'events', 'health')
order by 1;

-- 2. Which policies exist?
select tablename, policyname, cmd, roles, qual as using_expr, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('users', 'emergency_contacts', 'medicines', 'events', 'health')
order by tablename, policyname;

-- 3. What can the anon / authenticated roles do at the privilege level?
select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated')
  and table_name in ('users', 'emergency_contacts', 'medicines', 'events', 'health')
group by table_name, grantee
order by table_name, grantee;
