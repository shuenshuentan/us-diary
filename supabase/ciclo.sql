-- Mi ciclo: each of you keeps your own period days, how you feel and notes.
-- Yours are only yours: the other person can read them only if you choose to share, and that rule lives here in the database.
-- Paste all of this into Supabase > SQL Editor > New query > Run. It's safe to run twice, and it doesn't touch anything else.
create table if not exists public.cycle_bits (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('flow', 'feel', 'about', 'share')),
  day date not null,                       -- 'about' and 'share' are settings, kept on 2000-01-01
  data jsonb not null default '{}'::jsonb check (octet_length(data::text) < 4000),
  updated_at timestamptz not null default now(),
  unique (author, kind, day)
);
alter table public.cycle_bits enable row level security;

-- What the owner lets the other person see. 'days': period days and flow. 'all': how they feel and notes too.
create or replace function public.cycle_shown(owner uuid, what text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.cycle_bits
    where author = owner and kind = 'share'
      and ((data ->> 's' = 'days' and what in ('flow', 'about')) or (data ->> 's' = 'all' and what in ('flow', 'about', 'feel')))
  );
$$;
revoke all on function public.cycle_shown(uuid, text) from public, anon;
grant execute on function public.cycle_shown(uuid, text) to authenticated;

drop policy if exists "read own or shared cycle" on public.cycle_bits;
drop policy if exists "add own cycle"            on public.cycle_bits;
drop policy if exists "update own cycle"         on public.cycle_bits;
drop policy if exists "delete own cycle"         on public.cycle_bits;
create policy "read own or shared cycle" on public.cycle_bits for select to authenticated
  using (public.is_member() and (author = auth.uid() or public.cycle_shown(author, kind)));
create policy "add own cycle"    on public.cycle_bits for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "update own cycle" on public.cycle_bits for update to authenticated using (public.is_member() and author = auth.uid()) with check (public.is_member() and author = auth.uid());
create policy "delete own cycle" on public.cycle_bits for delete to authenticated using (public.is_member() and author = auth.uid());
revoke all on public.cycle_bits from anon;
grant select, insert, update, delete on public.cycle_bits to authenticated;
grant all on public.cycle_bits to service_role;
do $$ begin
  alter publication supabase_realtime add table public.cycle_bits;
exception when duplicate_object then null;
end $$;
