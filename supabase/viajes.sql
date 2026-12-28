-- Viajes: the trips you two plan and take (places you add, your picks, days, suitcase, papers, postcards, spending).
-- Paste all of this into Supabase > SQL Editor > New query > Run. It's safe to run twice, and it doesn't touch anything else.
create table if not exists public.trip_bits (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (char_length(kind) between 1 and 12),
  trip uuid,                               -- which trip it belongs to (the id of its 'trip' row); empty for places and picks
  data jsonb not null default '{}'::jsonb check (octet_length(data::text) < 600000),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists trip_bits_created_idx on public.trip_bits (created_at desc);
alter table public.trip_bits enable row level security;
drop policy if exists "members read trips"   on public.trip_bits;
drop policy if exists "members add trips"    on public.trip_bits;
drop policy if exists "members update trips" on public.trip_bits;
drop policy if exists "members delete trips" on public.trip_bits;
create policy "members read trips"   on public.trip_bits for select to authenticated using (public.is_member());
create policy "members add trips"    on public.trip_bits for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "members update trips" on public.trip_bits for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "members delete trips" on public.trip_bits for delete to authenticated using (public.is_member());
revoke all on public.trip_bits from anon;
grant select, insert, update, delete on public.trip_bits to authenticated;
grant all on public.trip_bits to service_role;
do $$ begin
  alter publication supabase_realtime add table public.trip_bits;
exception when duplicate_object then null;
end $$;
