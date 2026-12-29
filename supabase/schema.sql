-- Us — shared diary database
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- FIRST change the two emails below to yours and your partner's.

-- ── Who is allowed in ───────────────────────────────────────────
create table if not exists public.allowed_emails (email text primary key);
alter table public.allowed_emails enable row level security; -- no policies: not readable from the app

insert into public.allowed_emails (email) values
  ('shuen@example.com'),
  ('claudia@example.com')
on conflict do nothing;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.allowed_emails
    where lower(email) = lower(auth.jwt() ->> 'email')
  );
$$;
grant execute on function public.is_member() to authenticated;

-- ── Tables ──────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  updated_at timestamptz not null default now()
);

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  mood text,
  body text not null check (char_length(body) between 1 and 20000),
  open_at timestamptz,                    -- set = a sealed letter until this time
  created_at timestamptz not null default now()
);

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries on delete cascade,
  author uuid not null default auth.uid() references auth.users on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table if not exists public.reactions (
  entry_id uuid not null references public.entries on delete cascade,
  author uuid not null default auth.uid() references auth.users on delete cascade,
  emoji text not null check (char_length(emoji) <= 16),
  created_at timestamptz not null default now(),
  primary key (entry_id, author)          -- one reaction each, like WhatsApp
);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  question_date date not null,
  author uuid not null default auth.uid() references auth.users on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  unique (question_date, author)
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  due_at timestamptz,
  assignee uuid references auth.users on delete set null,   -- null = both of you
  done boolean not null default false,
  done_at timestamptz,
  done_by uuid references auth.users on delete set null,
  notified_at timestamptz,
  created_by uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.nudges (      -- "thinking of you"
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.countdowns (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 60),
  date date not null,
  created_by uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.date_ideas (     -- the date jar
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 400),
  added_by uuid not null default auth.uid() references auth.users on delete cascade,
  done_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_moods (    -- one check-in per person per day
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  day date not null,
  mood text not null check (mood in ('neutral','happy','excited','horny','tired','stressed','sad','missing','cuddly','hangry','hungry','space','busy','grumpy','sick','disconnected')),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

create table if not exists public.love_items (     -- "what makes me feel loved"
  id uuid primary key default gen_random_uuid(),
  for_user uuid not null references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 400),
  kind text not null default 'words' check (kind in ('words','time','touch','gifts','acts')),
  added_by uuid not null default auth.uid() references auth.users on delete cascade,
  done_count int not null default 0,
  last_done_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index if not exists entries_created_idx on public.entries (created_at desc);
create index if not exists replies_entry_idx on public.replies (entry_id);
create index if not exists answers_date_idx on public.answers (question_date desc);

-- ── Privacy rules: only the two of you can read; only you can change your own rows ──
alter table public.profiles  enable row level security;
alter table public.entries   enable row level security;
alter table public.replies   enable row level security;
alter table public.reactions enable row level security;
alter table public.answers   enable row level security;
alter table public.reminders enable row level security;
alter table public.nudges    enable row level security;
alter table public.countdowns enable row level security;
alter table public.date_ideas enable row level security;
alter table public.daily_moods enable row level security;
alter table public.love_items enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "members read profiles" on public.profiles for select to authenticated using (public.is_member());
create policy "insert own profile"    on public.profiles for insert to authenticated with check (public.is_member() and id = auth.uid());
create policy "update own profile"    on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "members read entries" on public.entries for select to authenticated using (public.is_member());
create policy "insert own entries"   on public.entries for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "update own entries"   on public.entries for update to authenticated using (author = auth.uid()) with check (author = auth.uid());
create policy "delete own entries"   on public.entries for delete to authenticated using (author = auth.uid());

create policy "members read replies" on public.replies for select to authenticated using (public.is_member());
create policy "insert own replies"   on public.replies for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "delete own replies"   on public.replies for delete to authenticated using (author = auth.uid());

create policy "members read reactions" on public.reactions for select to authenticated using (public.is_member());
create policy "insert own reactions"   on public.reactions for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "update own reactions"   on public.reactions for update to authenticated using (author = auth.uid()) with check (author = auth.uid());
create policy "delete own reactions"   on public.reactions for delete to authenticated using (author = auth.uid());

create policy "members read answers" on public.answers for select to authenticated using (public.is_member());
create policy "insert own answers"   on public.answers for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "update own answers"   on public.answers for update to authenticated using (author = auth.uid()) with check (author = auth.uid());
create policy "delete own answers"   on public.answers for delete to authenticated using (author = auth.uid());

-- Reminders are a shared list: either of you can add, tick off or delete any of them.
create policy "members read reminders"   on public.reminders for select to authenticated using (public.is_member());
create policy "members add reminders"    on public.reminders for insert to authenticated with check (public.is_member() and created_by = auth.uid());
create policy "members update reminders" on public.reminders for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "members delete reminders" on public.reminders for delete to authenticated using (public.is_member());

create policy "members read nudges" on public.nudges for select to authenticated using (public.is_member());
create policy "send own nudges"     on public.nudges for insert to authenticated with check (public.is_member() and author = auth.uid());

-- Countdowns and the date jar are shared: either of you can add, edit or remove.
create policy "members read countdowns"   on public.countdowns for select to authenticated using (public.is_member());
create policy "members add countdowns"    on public.countdowns for insert to authenticated with check (public.is_member() and created_by = auth.uid());
create policy "members delete countdowns" on public.countdowns for delete to authenticated using (public.is_member());
create policy "members read ideas"   on public.date_ideas for select to authenticated using (public.is_member());
create policy "members add ideas"    on public.date_ideas for insert to authenticated with check (public.is_member() and added_by = auth.uid());
create policy "members update ideas" on public.date_ideas for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "members delete ideas" on public.date_ideas for delete to authenticated using (public.is_member());

create policy "members read moods" on public.daily_moods for select to authenticated using (public.is_member());
create policy "set own mood"       on public.daily_moods for insert to authenticated with check (public.is_member() and user_id = auth.uid());
create policy "change own mood"    on public.daily_moods for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "members read love"   on public.love_items for select to authenticated using (public.is_member());
create policy "members add love"    on public.love_items for insert to authenticated with check (public.is_member() and added_by = auth.uid());
create policy "members tick love"   on public.love_items for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "delete own love"     on public.love_items for delete to authenticated using (added_by = auth.uid());

-- Each phone's notification sign-up is private to its owner.
create policy "own push subs read"   on public.push_subscriptions for select to authenticated using (user_id = auth.uid());
create policy "own push subs add"    on public.push_subscriptions for insert to authenticated with check (public.is_member() and user_id = auth.uid());
create policy "own push subs update" on public.push_subscriptions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own push subs delete" on public.push_subscriptions for delete to authenticated using (user_id = auth.uid());

-- ── Live updates (new entries appear without refreshing) ────────
alter publication supabase_realtime add table public.entries, public.replies, public.reactions, public.answers, public.reminders, public.profiles, public.nudges, public.countdowns, public.date_ideas, public.daily_moods, public.love_items;

-- ── Let signed-in people reach the tables (row-level security above still decides what they see) ──
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.allowed_emails from authenticated, anon;

-- ── Private settings only the server can read (the notify function keeps its push keys here) ──
create table if not exists public.app_secrets (key text primary key, value text not null);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;

-- ── Movies and shows to watch together ──
create table if not exists public.watch_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  kind text not null default 'movie' check (kind in ('movie','show')),
  added_by uuid not null default auth.uid() references auth.users on delete cascade,
  watched_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.watch_items add column if not exists season int not null default 1 check (season between 1 and 99);
alter table public.watch_items add column if not exists episode int not null default 1 check (episode between 1 and 999);
-- Shows: still in the bucket (todo), on the TV shelf (watching), or caught up and waiting for the next season.
alter table public.watch_items add column if not exists status text not null default 'todo' check (status in ('todo','watching','waiting'));
alter table public.watch_items enable row level security;
create policy "members read watch"   on public.watch_items for select to authenticated using (public.is_member());
create policy "members add watch"    on public.watch_items for insert to authenticated with check (public.is_member() and added_by = auth.uid());
create policy "members update watch" on public.watch_items for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "members delete watch" on public.watch_items for delete to authenticated using (public.is_member());
grant select, insert, update, delete on public.watch_items to authenticated;
grant all on public.watch_items to service_role;
alter publication supabase_realtime add table public.watch_items;

-- ── Pizza: pizza places you try on dates, rated in slices out of 5 (Our dates → Pizza) ──
create table if not exists public.pizza_places (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  ordered text check (char_length(ordered) <= 60),
  slices int not null check (slices between 1 and 5),
  ate_on date,
  added_by uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.pizza_places enable row level security;
create policy "members read pizza"   on public.pizza_places for select to authenticated using (public.is_member());
create policy "members add pizza"    on public.pizza_places for insert to authenticated with check (public.is_member() and added_by = auth.uid());
create policy "members update pizza" on public.pizza_places for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "members delete pizza" on public.pizza_places for delete to authenticated using (public.is_member());
grant select, insert, update, delete on public.pizza_places to authenticated;
grant all on public.pizza_places to service_role;
alter publication supabase_realtime add table public.pizza_places;

-- ── Suggestion box (bottom of home) ──
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 1 and 1000),
  added_by uuid not null default auth.uid() references auth.users on delete cascade,
  done_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.suggestions enable row level security;
create policy "members read suggestions"   on public.suggestions for select to authenticated using (public.is_member());
create policy "members add suggestions"    on public.suggestions for insert to authenticated with check (public.is_member() and added_by = auth.uid());
create policy "members tick suggestions"   on public.suggestions for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "delete own suggestions"     on public.suggestions for delete to authenticated using (added_by = auth.uid());
grant select, insert, update, delete on public.suggestions to authenticated;
grant all on public.suggestions to service_role;
alter publication supabase_realtime add table public.suggestions;

-- ── Little notes: a nudge can carry a short typed message that's sent as a notification ──
alter table public.nudges add column if not exists message text check (message is null or char_length(message) between 1 and 200);

-- Secrets: the hidden things each person has discovered in the app (Settings shows them).
alter table public.profiles add column if not exists secrets text[] not null default '{}';
-- ── Doodles: drawn notes, drawing together live, and the Dibújalo game ──
-- A drawing is a list of strokes on a 1000 × 1000 square: [{ id, c: colour, w: width, p: [x, y, x, y, …] }]
create table if not exists public.doodle_rounds (      -- Dibújalo: one of you names something, you both draw it
  id uuid primary key default gen_random_uuid(),
  prompt text not null check (char_length(prompt) between 1 and 120),
  surprise boolean not null default false,              -- picked by the app instead of named by one of you
  created_by uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.doodles (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('note', 'together', 'game')),
  round_id uuid references public.doodle_rounds on delete cascade,
  strokes jsonb not null check (jsonb_typeof(strokes) = 'array' and octet_length(strokes::text) < 900000),
  created_at timestamptz not null default now(),
  check ((kind = 'game') = (round_id is not null))
);
create unique index if not exists doodles_one_per_round on public.doodles (round_id, author) where round_id is not null;
create index if not exists doodles_created_idx on public.doodles (created_at desc);
create table if not exists public.live_strokes (       -- the shared canvas: one row per finished line
  id text primary key check (char_length(id) between 1 and 40),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  stroke jsonb not null check (octet_length(stroke::text) < 200000),
  created_at timestamptz not null default now()
);
alter table public.doodle_rounds enable row level security;
alter table public.doodles enable row level security;
alter table public.live_strokes enable row level security;
create policy "members read rounds"   on public.doodle_rounds for select to authenticated using (public.is_member());
create policy "members add rounds"    on public.doodle_rounds for insert to authenticated with check (public.is_member() and created_by = auth.uid());
create policy "delete own rounds"     on public.doodle_rounds for delete to authenticated using (created_by = auth.uid());
create policy "members read doodles"  on public.doodles for select to authenticated using (public.is_member());
create policy "add own doodles"       on public.doodles for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "delete own doodles"    on public.doodles for delete to authenticated using (author = auth.uid());
-- The live canvas is shared: either of you can erase any line or clear it.
create policy "members read live"     on public.live_strokes for select to authenticated using (public.is_member());
create policy "add own live"          on public.live_strokes for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "members erase live"    on public.live_strokes for delete to authenticated using (public.is_member());
grant select, insert, update, delete on public.doodle_rounds, public.doodles, public.live_strokes to authenticated;
grant all on public.doodle_rounds, public.doodles, public.live_strokes to service_role;
alter publication supabase_realtime add table public.doodle_rounds, public.doodles;

-- ── Mood history: every time either of you picks a mood, not just the last one of the day ──
-- (daily_moods still holds today's mood; mood_log keeps each change, for the mood stats)
create table if not exists public.mood_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  mood text not null,
  at timestamptz not null default now()
);
create index if not exists mood_log_user_at on public.mood_log (user_id, at);
alter table public.mood_log enable row level security;
create policy "members read mood log" on public.mood_log for select to authenticated using (public.is_member());
create policy "log own mood"          on public.mood_log for insert to authenticated with check (public.is_member() and user_id = auth.uid());
grant select, insert on public.mood_log to authenticated;
grant all on public.mood_log to service_role;
-- Start the history with the moods already saved (one per day, the last one picked that day).
insert into public.mood_log (user_id, mood, at)
  select user_id, mood, updated_at from public.daily_moods
  where not exists (select 1 from public.mood_log);

-- Pizza: each of you gives a place your own score ({ user id: slices }); slices keeps the two together (rounded).
alter table public.pizza_places add column if not exists scores jsonb not null default '{}'::jsonb;
update public.pizza_places set scores = jsonb_build_object(added_by::text, slices) where scores = '{}'::jsonb;

-- ── La ruleta: outfit color spins, shared so you can see each other's (and match) ──
-- top / bottom are positions in RU_COLORS in app.js. mode: 'match' = the outfit is for both of you, 'me' = just yours.
create table if not exists public.outfit_spins (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  mode text not null check (mode in ('match', 'me')),
  top smallint not null check (top between 0 and 40),
  bottom smallint not null check (bottom between 0 and 40),
  created_at timestamptz not null default now()
);
create index if not exists outfit_spins_created on public.outfit_spins (created_at desc);
alter table public.outfit_spins enable row level security;
create policy "members read spins" on public.outfit_spins for select to authenticated using (public.is_member());
create policy "add own spins"      on public.outfit_spins for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "delete own spins"   on public.outfit_spins for delete to authenticated using (author = auth.uid());
grant select, insert, delete on public.outfit_spins to authenticated;
grant all on public.outfit_spins to service_role;
alter publication supabase_realtime add table public.outfit_spins;
-- Each of you picks the colors in your closet (tops and bottoms) for the wheel: { "top": [0, 4, …], "bottom": [5, 12, …] }
alter table public.profiles add column if not exists closet jsonb;

-- Hungry joins the moods: let daily_moods take it (run this once on a database made before it existed).
alter table public.daily_moods drop constraint if exists daily_moods_mood_check;
alter table public.daily_moods add constraint daily_moods_mood_check check (mood in ('neutral','happy','excited','horny','tired','stressed','sad','missing','cuddly','hangry','hungry','space','busy','grumpy','sick','disconnected'));

-- ── Book club: read the same book, each at your own speed (Our dates → Book club) ──
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  author text check (char_length(author) <= 60),
  chapters int not null check (chapters between 1 and 200),
  started_at timestamptz,
  finished_at timestamptz,
  added_by uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
-- Where each of you is up to (chapters read) and your stars.
create table if not exists public.book_marks (
  book_id uuid not null references public.books on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  chapter int not null default 0 check (chapter between 0 and 200),
  stars int check (stars between 1 and 5),
  primary key (book_id, user_id)
);
create table if not exists public.book_notes (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books on delete cascade,
  author uuid not null default auth.uid() references auth.users on delete cascade,
  chapter int not null check (chapter between 1 and 200),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
alter table public.books enable row level security;
alter table public.book_marks enable row level security;
alter table public.book_notes enable row level security;
create policy "members read books"   on public.books for select to authenticated using (public.is_member());
create policy "members add books"    on public.books for insert to authenticated with check (public.is_member() and added_by = auth.uid());
create policy "members update books" on public.books for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "members delete books" on public.books for delete to authenticated using (public.is_member());
create policy "members read marks"   on public.book_marks for select to authenticated using (public.is_member());
create policy "own marks add"        on public.book_marks for insert to authenticated with check (public.is_member() and user_id = auth.uid());
create policy "own marks update"     on public.book_marks for update to authenticated using (user_id = auth.uid()) with check (public.is_member() and user_id = auth.uid());
create policy "members read book notes" on public.book_notes for select to authenticated using (public.is_member());
create policy "members add book notes"  on public.book_notes for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "delete own book notes"   on public.book_notes for delete to authenticated using (author = auth.uid());
grant select, insert, update, delete on public.books, public.book_marks, public.book_notes to authenticated;
grant all on public.books, public.book_marks, public.book_notes to service_role;
alter publication supabase_realtime add table public.books, public.book_marks, public.book_notes;

-- ── La cuenta: split what a day out cost (Our dates → La cuenta) ──
-- lines: [{ id, kind: food|activity|parking, amount (cents), paid_by }]. split: half, or a treat (nobody owes).
create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  place text not null check (char_length(place) between 1 and 60),
  lines jsonb not null default '[]' check (jsonb_typeof(lines) = 'array'),
  split text not null default 'half' check (split in ('half', 'treat')),
  ate_on date not null default current_date,
  settled_at timestamptz,
  added_by uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.bills enable row level security;
create policy "members read bills"   on public.bills for select to authenticated using (public.is_member());
create policy "members add bills"    on public.bills for insert to authenticated with check (public.is_member() and added_by = auth.uid());
create policy "members update bills" on public.bills for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "members delete bills" on public.bills for delete to authenticated using (public.is_member());
grant select, insert, update, delete on public.bills to authenticated;
grant all on public.bills to service_role;
alter publication supabase_realtime add table public.bills;

-- ── Viajes (also on its own in viajes.sql) ──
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
