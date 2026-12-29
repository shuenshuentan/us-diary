# Notes for working on Us

- Secrets: whenever a new hidden or playful feature goes in (something you discover rather than see),
  add it to `SECRETS` in app.js and call `findSecret('<key>')` where it happens. Settings lists them all.
- New games go in `GAMES` in app.js (the Juegos page). The swing game stays a logo easter egg, not a Juegos card.
- Ship by bumping `VERSION` in sw.js to a number never used before (check after merging with other threads). The app opens from
  the copy saved on the phone, so a change without a new `VERSION` only shows up an open or two later. New app files go in `SHELL` there.
- Opening and pull to refresh: `tools/smoke/opening.py` times both and checks that a new version arrives.
- Universal by default: every change applies to iPhone and iPad (portrait and landscape), adapted to each, unless Shuen says otherwise.
- Test like an app developer before every ship (Shuen's standing rule): check each change for bugs and
  regressions on iPhone and iPad (portrait and landscape), in light and dark mode. Run
  `pip install playwright && python3 tools/smoke/smoke.py . /tmp/smoke-out` (uses /usr/bin/google-chrome and
  stand-in data from tools/smoke/fake-supabase.js): it loads every tab on each device and theme, fails on any
  page error, and saves screenshots to look over. Also exercise the specific thing you changed.
- Boxes that grow as you type (replies, answers, edits) are listed in `GROWS` in app.js; `tools/smoke/grow.py` tests them.
- After changing anything on Our dates (its layout too), also run `python3 tools/smoke/swipe.py .`: it swipes between the
  sections and fails if anything moves or changes size as a section lands.
- The arrows beside the Our dates sections spring in and out with `dtArrows` in app.js; `tools/smoke/arrows.py` tests them.
- Things you two do live: `?live` lets two pages (one with `&as=her`) hear each other. `tools/smoke/hands.py` tests Dame la mano that way.
- What your partner sends you or adds shows as a card while the app is open (`besitoIn`, `newsIn` and `sentCard` in app.js); what you send yourself uses it too (`iSent`), and everything else (saved, finished, hints, errors) is the same card without a face, so it's shorter (`slimCard`): end its words with an emoji and it goes on the right. Anything new that calls `notify` gets a line in `newsIn` too. `tools/smoke/sent.py` tests the cards.
- Nose on the glass (glass.js, glass.css): hold your own character in My mood to say "I miss you". It's sent as a nudge (`MISS` and `PULLED` in app.js). `?miss` and `?pulled` in the smoke tests' stand-in data show the other side; `tools/smoke/glass.py` tests it.
- Her replies on Home (a line under Today that opens the page): `tools/smoke/reply.py` tests them.
- Nuestro 2026 (recap.js, recap.css): the year's recap. Its Home card shows Dec 31, 2026 to Jan 7, 2027 only; `?recap` shows it any time. `tools/smoke/recap.py` tests it.
- Christmas snow (snow.js) falls on every page all December (off from Jan 1) each year; `?snow` shows it any time.
- Cucharita (cucharita.js, cucharita.css): hold the moon on Home (9 PM to 5 AM) to go to bed; last one in is the big spoon; the bed stays until noon or ¡Arriba!. The rules of the night are in `nightOf`, and it all travels as nudges (`NIGHT`). `?bed=` in the stand-in data sets one up; `tools/smoke/cucharita.py` tests it.
- The phone's status bar (iOS 26 and later) ignores theme-color and only re-reads its colour when something pinned to the top is added, so anything that changes the page colour must go through `applyTheme`, which calls `paintBar` in app.js. It can't match anything see-through either: a full-screen tint, blur or dim must start as solid `var(--bg)` at the very top and fade in below (`linear-gradient(var(--bg) 14px, … 120px)`), and a full-screen moment with its own solid colour goes in the observer beside `paintBar`. `tools/smoke/topedge.py` checks both.
- Seen (a small line under your own pages): the pages your partner has had on screen are kept in their `profiles.secrets` as `page:<id>`, beside the real secrets, so anything that reads or writes that list must keep both. `tools/smoke/seen.py` tests it.
- Viajes (viajes.js, viajes.css): trips. No trip: just the list of places (Shuen didn't want any choosing game here; tapping one opens it, with ideas you can add to that go into the plan); booked: the plan; between its dates the whole app changes (`data-trip` on the root, its own Home and dock); after: the passport. Everything is a row in the `trip_bits` table (supabase/viajes.sql); changes wait on the phone until they can be sent. It has its own live channel, opened only once the table is known to exist. `?trip=plan|there|back` in the stand-in data sets one up; `tools/smoke/viajes.py` tests it.
- The dock on iPhone is placed from `--vvh`, measured by `fitScreen` in app.js. iPhone can keep reporting a keyboard-sized screen after the keyboard has gone, which used to leave the dock mid-screen; It can also lay the page out a little taller than what's showing, which cut the dock off at the bottom, so on iPhone the dock goes by the showing part (`showing`). `tools/smoke/dock.py` plays both back.
- Mi ciclo (ciclo.js, ciclo.css; drawings in gotita.js): a period tracker each, and you both see all of it (Shuen's choice, no sharing question). Starting writes a `share` row saying `all`, which is what the rules in supabase/ciclo.sql go by; anyone who logged before that is told first (`nowBoth`) and stays private until they tap OK. Never put what's logged in a notification or a log. Care packages are nudges (`GIFTS`). Rows are in `cycle_bits`; the partner's are never kept on the phone. `?cycle=mid|on|late` (`&private`: logged before it was shared) and `?theirs=all|none` in the stand-in data set it up; `tools/smoke/ciclo.py` tests it. Past periods can be pasted in as a list (`readList`). This repo is public: never put anyone's real dates in it, the tests included.
