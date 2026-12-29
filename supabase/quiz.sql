-- ¿Me conoces?: each of you keeps your answers and guesses for every round you've played.
-- Paste all of this into Supabase > SQL Editor > New query > Run. It's safe to run twice, and it doesn't touch anything else.
create table if not exists public.quiz_plays (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  round int not null check (round >= 0 and round < 1000),
  data jsonb not null check (octet_length(data::text) < 500),   -- a: your answers, g: your guesses
  created_at timestamptz not null default now(),
  unique (author, round)
);
alter table public.quiz_plays enable row level security;
drop policy if exists "members read plays" on public.quiz_plays;
drop policy if exists "add own plays"      on public.quiz_plays;
create policy "members read plays" on public.quiz_plays for select to authenticated using (public.is_member());
create policy "add own plays"      on public.quiz_plays for insert to authenticated with check (public.is_member() and author = auth.uid());
revoke all on public.quiz_plays from anon;
grant select, insert on public.quiz_plays to authenticated;
grant all on public.quiz_plays to service_role;
do $$ begin
  alter publication supabase_realtime add table public.quiz_plays;
exception when duplicate_object then null;
end $$;
