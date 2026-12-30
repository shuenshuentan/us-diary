-- Time capsule: each of you seals your predictions for the year, and nobody can read either one until its New Year's Eve.
-- Paste all of this into Supabase > SQL Editor > New query > Run. It's safe to run twice, and it doesn't touch anything else.
create table if not exists public.capsules (
  author uuid not null default auth.uid() references auth.users on delete cascade,
  year int not null check (year between 2027 and 2100),
  data jsonb not null check (octet_length(data::text) < 12000),
  created_at timestamptz not null default now(),
  primary key (author, year)
);
-- Midnight at the start of December 31 of that year, Hong Kong time.
create or replace function public.capsule_opens(y int) returns timestamptz
language sql immutable as $$ select make_timestamptz(y, 12, 31, 0, 0, 0, 'Asia/Hong_Kong') $$;
alter table public.capsules enable row level security;
drop policy if exists "members see capsules" on public.capsules;
drop policy if exists "seal own capsule"     on public.capsules;
create policy "members see capsules" on public.capsules for select to authenticated using (public.is_member());
create policy "seal own capsule"     on public.capsules for insert to authenticated
  with check (public.is_member() and author = auth.uid() and now() < public.capsule_opens(year));
revoke all on public.capsules from anon, authenticated;
grant select (author, year, created_at) on public.capsules to authenticated;   -- who has sealed one, never what's inside
grant insert (year, data) on public.capsules to authenticated;                 -- once in, it can't be changed
grant all on public.capsules to service_role;
-- What's inside comes out only here, and only once the day has come.
create or replace function public.open_capsule(y int) returns table (author uuid, data jsonb, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.author, c.data, c.created_at from public.capsules c
  where public.is_member() and c.year = y and now() >= public.capsule_opens(y)
$$;
revoke all on function public.open_capsule(int) from public, anon;
grant execute on function public.open_capsule(int) to authenticated;
