-- ElderEase schema. Every user-owned row carries user_id = auth.users.id.
-- Written for a fresh Supabase project; safe to re-run (if not exists everywhere).

create table if not exists public.users (
  id                       uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name                     text not null check (char_length(name) between 1 and 100),
  age                      integer check (age between 1 and 130),
  medical_condition        text check (char_length(medical_condition) <= 500),
  language                 text not null default 'en' check (language in ('en', 'hi', 'mr')),
  escalation_delay_seconds integer not null default 900
                           check (escalation_delay_seconds between 60 and 3600),
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create table if not exists public.emergency_contacts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 100),
  phone      text not null check (phone ~ '^\+?[0-9 ()-]{6,20}$'),
  relation   text check (char_length(relation) <= 50),
  priority   integer not null default 1 check (priority between 1 and 10),
  created_at timestamptz not null default now()
);
create index if not exists emergency_contacts_user_id_idx on public.emergency_contacts (user_id, priority);

create table if not exists public.medicines (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 100),
  dosage        text check (char_length(dosage) <= 50),
  hour          smallint not null check (hour between 0 and 23),
  minute        smallint not null check (minute between 0 and 59),
  last_taken_on date,
  created_at    timestamptz not null default now()
);
create index if not exists medicines_user_id_idx on public.medicines (user_id);

create table if not exists public.events (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 120),
  event_date date not null,
  event_time time,
  created_at timestamptz not null default now()
);
create index if not exists events_user_id_idx on public.events (user_id, event_date);

-- keep users.updated_at current
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists users_touch_updated_at on public.users;
create trigger users_touch_updated_at before update on public.users
  for each row execute function public.touch_updated_at();
