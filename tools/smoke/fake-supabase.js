// Stand-in for supabase-js so the real app renders with sample data (mockup only).
const ME = 'u-me', YOU = 'u-you';
const now = Date.now(), h = 3600e3, d = 86400e3;
const iso = (t) => new Date(t).toISOString();
const key = (t) => { const x = new Date(t); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };

// ── tiny hand-drawn sketch generator ──
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
const jit = (v, a = 4) => Math.round(v + rnd() * a);
function line(x1, y1, x2, y2, n = 10) { const p = []; for (let i = 0; i <= n; i++) p.push(jit(x1 + (x2 - x1) * i / n), jit(y1 + (y2 - y1) * i / n)); return p; }
function arc(cx, cy, rx, ry, a0, a1, n = 28) { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(jit(cx + Math.cos(a) * rx, 3), jit(cy + Math.sin(a) * ry, 3)); } return p; }
function curve(pts) { return pts.flatMap(([x, y]) => [jit(x, 3), jit(y, 3)]); }
const S = (c, w, p) => ({ c, w, p });
const INK = '#2b2320', TER = '#c8553d', SAGE = '#5b7f6e', OCH = '#d29b3c', BLUE = '#4f6d9a';
const PI = Math.PI;

const mugs = { v: 1, strokes: [
  // left mug
  S(INK, 14, [...line(190, 430, 215, 760), ...line(215, 760, 445, 760), ...line(445, 760, 470, 430)]),
  S(INK, 14, arc(330, 430, 140, 34, 0, 2 * PI)),
  S(INK, 14, arc(480, 560, 60, 75, -PI / 2.2, PI / 2.2)),
  S(TER, 34, line(225, 600, 438, 600, 12)),
  // right mug
  S(INK, 14, [...line(560, 470, 580, 760), ...line(580, 760, 790, 760), ...line(790, 760, 810, 470)]),
  S(INK, 14, arc(685, 470, 125, 30, 0, 2 * PI)),
  S(INK, 14, arc(820, 590, 55, 68, -PI / 2.2, PI / 2.2)),
  S(SAGE, 34, line(590, 640, 795, 640, 12)),
  // steam
  S(INK, 6, curve([[300, 380], [280, 330], [320, 290], [300, 230], [330, 180]])),
  S(INK, 6, curve([[360, 380], [345, 335], [385, 300], [365, 250]])),
  S(INK, 6, curve([[680, 420], [660, 370], [700, 330], [680, 270], [705, 225]])),
  // little heart between
  S(TER, 14, curve([[515, 300], [490, 270], [470, 300], [515, 350], [560, 300], [540, 270], [515, 300]])),
  S(INK, 6, line(150, 790, 850, 790, 16)),
]};

const plant = { v: 1, strokes: [
  S(TER, 14, [...line(360, 620, 390, 860), ...line(390, 860, 610, 860), ...line(610, 860, 640, 620), ...line(640, 620, 360, 620)]),
  S(TER, 14, line(345, 620, 655, 620)),
  S(SAGE, 14, curve([[500, 620], [495, 520], [480, 420], [450, 320], [430, 220]])),
  S(SAGE, 14, curve([[495, 560], [560, 470], [640, 420], [720, 400]])),
  S(SAGE, 14, curve([[490, 500], [420, 450], [350, 440], [280, 460]])),
  S(SAGE, 14, curve([[430, 230], [370, 170], [390, 110], [460, 140], [470, 210], [430, 230]])),
  S(SAGE, 14, curve([[720, 400], [790, 340], [840, 380], [790, 450], [720, 400]])),
  S(SAGE, 14, curve([[280, 460], [200, 420], [170, 480], [240, 520], [280, 460]])),
  S(SAGE, 14, curve([[470, 360], [540, 300], [590, 330], [540, 390], [470, 360]])),
  S(SAGE, 6, line(470, 360, 560, 340, 6)), S(SAGE, 6, line(430, 230, 420, 150, 6)),
  S(INK, 6, line(300, 880, 700, 880, 12)),
]};

const night = { v: 1, strokes: [
  S(OCH, 34, arc(720, 250, 85, 85, PI * 0.35, PI * 1.65)),
  S(OCH, 14, curve([[275, 190], [275, 240]])), S(OCH, 14, curve([[250, 215], [300, 215]])),
  S(OCH, 6, curve([[460, 130], [460, 160]])), S(OCH, 6, curve([[445, 145], [475, 145]])),
  S(OCH, 6, curve([[540, 330], [540, 355]])), S(OCH, 6, curve([[528, 342], [552, 342]])),
  ...[[90, 560, 190], [190, 470, 270], [270, 380, 330], [330, 620, 420], [420, 500, 580], [580, 640, 650], [650, 520, 760], [760, 600, 860]].map(([x1, top, x2]) =>
    S(INK, 14, [...line(x1, 860, x1, top, 6), ...line(x1, top, x2, top, 4), ...line(x2, top, x2, 860, 6)])),
  S(INK, 6, line(295, 380, 295, 320, 3)),
  ...[[130, 620], [150, 700], [230, 540], [300, 450], [300, 530], [470, 560], [540, 590], [700, 580], [800, 660], [440, 720]].map(([x, y]) => S(OCH, 14, line(x, y, x + 14, y, 2))),
  S(BLUE, 34, curve([[60, 900], [200, 880], [360, 905], [520, 880], [680, 905], [840, 885], [950, 900]])),
]};

const sea = { v: 1, strokes: [
  S(OCH, 34, arc(500, 470, 150, 150, PI, 2 * PI)),
  ...[0, 1, 2, 3, 4].map((i) => { const a = PI + PI * (i + 1) / 6; return S(OCH, 6, line(500 + Math.cos(a) * 190, 470 + Math.sin(a) * 190, 500 + Math.cos(a) * 250, 470 + Math.sin(a) * 250, 4)); }),
  S(BLUE, 14, curve([[80, 470], [920, 470]])),
  S(BLUE, 14, curve([[120, 560], [200, 535], [280, 560], [360, 535], [440, 560]])),
  S(BLUE, 14, curve([[540, 600], [620, 575], [700, 600], [780, 575], [860, 600]])),
  S(BLUE, 6, curve([[220, 680], [300, 660], [380, 680], [460, 660]])),
  S(BLUE, 6, curve([[560, 760], [640, 740], [720, 760]])),
  S(INK, 6, curve([[640, 300], [660, 285], [680, 300], [700, 285], [720, 300]])),
]};

const db = {
  profiles: [{ id: ME, name: 'Shuen', email: 'shuen@example.com' }, { id: YOU, name: 'Claudia', email: 'claudia@example.com' }],
  love_items: [{ id: 'l1', for_user: YOU, added_by: YOU, title: 'I like to be part of your day: photos, videos, phone calls', done_count: 3, last_done_at: iso(now - 2*d) },
    { id: 'l2', for_user: YOU, added_by: YOU, title: 'Doing hobbies together', done_count: 0 }, { id: 'l3', for_user: ME, added_by: ME, title: 'Long hugs', done_count: 1 }],
  suggestions: [{ id: 'g0', added_by: YOU, body: 'Moods ranking or stats. Like this week Shuen has felt 82 times happy and Claudia 3 times', created_at: iso(now - 0.5*h) },
    { id: 'g1', added_by: YOU, body: 'Add a calendar widget', created_at: iso(now - d) }, { id: 'g2', added_by: ME, body: 'Darker dock in dark mode', created_at: iso(now - 2*d) },
    { id: 'g3', added_by: YOU, body: 'Make the jar shake when you pick', created_at: iso(now - 3*d) }, { id: 'g4', added_by: YOU, body: 'Bigger photos on Our dates', created_at: iso(now - 4*d), done_at: iso(now - d) }],
  entries: [
    { id: 'e1', author: YOU, mood: '🥰', body: 'You left a note in my lunchbox today and I grinned at my desk like an idiot. Thank you for being you.', created_at: iso(now - 1.5*h) },
    { id: 's1', author: YOU, drawing: mugs, body: 'Saturday plan: two flat whites and zero alarms', created_at: iso(now - 4*h) },
    { id: 'e2', author: ME, mood: '😴', body: 'Long day. Rain the whole way home, but the dumplings at the corner place fixed everything.', created_at: iso(now - 7*h) },
    { id: 's2', author: ME, drawing: plant, body: 'Monty grew a new leaf!', created_at: iso(now - d - 2*h) },
    { id: 'e3', author: ME, mood: '🤪', body: 'Got completely lost on the Dragon’s Back trail. Best wrong turn ever.', created_at: iso(now - d - 5*h) },
    { id: 's3', author: YOU, drawing: night, body: 'view from the ferry tonight', created_at: iso(now - 3*d) },
    { id: 's4', author: ME, drawing: sea, body: null, created_at: iso(now - 5*d) },
  ],
  replies: [
    { id: 'r1', entry_id: 'e1', author: ME, body: 'Next one is already hidden somewhere 👀', created_at: iso(now - h) },
    { id: 'r2', entry_id: 'e1', author: YOU, body: 'WHERE', created_at: iso(now - 0.5*h) },
  ],
  reactions: [
    { entry_id: 'e1', author: ME, emoji: '❤️' },
    { entry_id: 's1', author: ME, emoji: '😂' },
    { entry_id: 'e2', author: YOU, emoji: '🙏' },
    { entry_id: 's2', author: YOU, emoji: '😮' }, { entry_id: 's2', author: ME, emoji: '❤️' },
    { entry_id: 's3', author: ME, emoji: '❤️' },
  ],
  answers: [
    { id: 'a1', question_date: key(now), author: YOU, body: 'The way you hum when you cook. Every single time.' },
    { id: 'a2', question_date: key(now - d), author: ME, body: 'A tiny café in Lisbon, by the water.' },
    { id: 'a3', question_date: key(now - d), author: YOU, body: 'Lisbon too!! Pastéis de nata for dinner.' },
  ],
  doodles: [{ id: 'd1', author: YOU, kind: 'note', strokes: plant.strokes, created_at: iso(now - 0.3*h) }, { id: 'd2', author: YOU, kind: 'note', strokes: sea.strokes, created_at: iso(now - 0.35*h) }],
  date_ideas: [{ id: 'i1', added_by: YOU, title: 'Night market and egg waffles', created_at: iso(now - 0.4*h) }, { id: 'i2', added_by: YOU, title: 'Sunrise hike up Lion Rock', created_at: iso(now - 0.45*h) }],
  watch_items: [{ id: 'w1', added_by: YOU, title: 'Dracula (1992)', created_at: iso(now - 0.2*h) }, { id: 'w2', added_by: YOU, title: 'Lord of the Rings movies', created_at: iso(now - 0.22*h) },
    { id: 'w3', added_by: YOU, title: 'The Birdcage (1996)', created_at: iso(now - 0.24*h) },
    { id: 'w4', added_by: YOU, kind: 'show', status: 'watching', season: 2, episode: 5, title: 'The Bear', created_at: iso(now - 0.25*h) },
    { id: 'w5', added_by: YOU, kind: 'show', status: 'waiting', season: 3, episode: 1, title: 'Severance', created_at: iso(now - 0.26*h) },
    { id: 'w6', added_by: YOU, kind: 'show', status: 'todo', season: 1, episode: 1, title: 'Slow Horses', created_at: iso(now - 0.27*h) }],
  outfit_spins: [{ id: 'o1', author: YOU, mode: 'me', top: 0, bottom: 9, created_at: iso(now - 2*h) }],
  pizza_places: [{ id: 'z1', added_by: YOU, name: 'Forno Rosso', ordered: 'Margherita', slices: 5, scores: { [YOU]: 5, [ME]: 4 }, ate_on: key(now - 9*d), created_at: iso(now - 9*d) },
    { id: 'z2', added_by: ME, name: 'Pizzería Napoli', ordered: 'Diavola', slices: 4, scores: { [ME]: 4, [YOU]: 3 }, ate_on: key(now - 22*d), created_at: iso(now - 22*d) },
    { id: 'z3', added_by: YOU, name: 'Slice Club', slices: 4, ate_on: key(now - 43*d), created_at: iso(now - 43*d) },
    { id: 'z4', added_by: ME, name: 'Luigi’s', ordered: 'Hawaiian', slices: 2, ate_on: key(now - 62*d), created_at: iso(now - 62*d) }],
  books: [{ id: 'bk1', added_by: YOU, title: 'Piranesi', author: 'Susanna Clarke', chapters: 12, started_at: iso(now - 9*d), created_at: iso(now - 9*d) },
    { id: 'bk2', added_by: ME, title: 'The Little Prince', author: 'Antoine de Saint-Exupéry', chapters: 27, created_at: iso(now - 5*d) },
    { id: 'bk3', added_by: YOU, title: 'Like Water for Chocolate', author: 'Laura Esquivel', chapters: 12, created_at: iso(now - 4*d) },
    { id: 'bk4', added_by: ME, title: 'Klara and the Sun', author: 'Kazuo Ishiguro', chapters: 6, started_at: iso(now - 60*d), finished_at: iso(now - 30*d), created_at: iso(now - 60*d) },
    { id: 'bk5', added_by: YOU, title: 'Normal People', author: 'Sally Rooney', chapters: 18, started_at: iso(now - 95*d), finished_at: iso(now - 62*d), created_at: iso(now - 95*d) }],
  book_marks: [{ book_id: 'bk1', user_id: ME, chapter: 5 }, { book_id: 'bk1', user_id: YOU, chapter: 8 },
    { book_id: 'bk4', user_id: ME, chapter: 6, stars: 4 }, { book_id: 'bk4', user_id: YOU, chapter: 6, stars: 5 },
    { book_id: 'bk5', user_id: ME, chapter: 18, stars: 3 }, { book_id: 'bk5', user_id: YOU, chapter: 18, stars: 4 }],
  book_notes: [{ id: 'bn1', book_id: 'bk1', author: YOU, chapter: 3, body: 'I would absolutely get lost in this house', created_at: iso(now - 6*d) },
    { id: 'bn2', book_id: 'bk1', author: ME, chapter: 5, body: 'Do we trust the Other? I do not trust the Other', created_at: iso(now - 2*d) },
    { id: 'bn3', book_id: 'bk1', author: YOU, chapter: 6, body: 'Okay call me when you get here', created_at: iso(now - 2*d) },
    { id: 'bn4', book_id: 'bk1', author: YOU, chapter: 8, body: 'I KNEW IT', created_at: iso(now - d) },
    { id: 'bn5', book_id: 'bk4', author: YOU, chapter: 6, body: 'I cried on the MTR', created_at: iso(now - 32*d) }],
  bills: [{ id: 'bl1', added_by: ME, place: 'Tai Kwun', split: 'half', ate_on: key(now), created_at: iso(now - 2*h),
      lines: [{ id: 'ln1', kind: 'food', amount: 48400, paid_by: ME }, { id: 'ln2', kind: 'activity', amount: 18000, paid_by: YOU }, { id: 'ln3', kind: 'parking', amount: 6400, paid_by: ME }] },
    { id: 'bl2', added_by: YOU, place: 'Kam’s Roast Goose', split: 'half', lines: [{ id: 'ln4', kind: 'food', amount: 31650, paid_by: YOU }], ate_on: key(now - 6*d), created_at: iso(now - 6*d), settled_at: iso(now - 6*d) },
    { id: 'bl3', added_by: ME, place: 'Tapas on Lamma', split: 'treat', lines: [{ id: 'ln5', kind: 'food', amount: 72000, paid_by: ME }], ate_on: key(now - 20*d), created_at: iso(now - 20*d), settled_at: iso(now - 20*d) }],
  nudges: [
    { id: 'n1', author: ME, message: null, created_at: iso(now - 0.6*h) }, { id: 'n2', author: ME, message: null, created_at: iso(now - 0.8*h) },
    { id: 'n3', author: YOU, message: null, created_at: iso(now - 1.1*h) }, { id: 'n4', author: ME, message: null, created_at: iso(now - 2.2*h) },
    { id: 'n5', author: YOU, message: null, created_at: iso(now - 2.3*h) },
  ],
  reminders: [
    { id: 'm1', title: 'Book dinner for our anniversary', due_at: iso(now - 3*h), assignee: ME, done: false, created_at: iso(now - 2*d) },
    { id: 'm2', title: 'Pick up dry cleaning', due_at: iso(now + 4*h), assignee: YOU, done: false, created_at: iso(now - d) },
    { id: 'm3', title: 'Call Mum about Christmas', due_at: iso(now + 26*h), assignee: null, done: false, created_at: iso(now - d) },
    { id: 'm4', title: 'Renew Octopus card', due_at: iso(now + 4*d), assignee: ME, done: false, created_at: iso(now - d) },
    { id: 'm5', title: 'Try that new ramen place', due_at: null, assignee: null, done: false, created_at: iso(now - 3*d) },
    { id: 'm6', title: 'Water Monty', due_at: null, assignee: YOU, done: false, created_at: iso(now - 3*d) },
    { id: 'm7', title: 'Buy a gift for Jamie', due_at: iso(now - 2*d), assignee: null, done: true, done_at: iso(now - 2*d), created_at: iso(now - 6*d) },
    { id: 'm8', title: 'Pay electricity bill', due_at: iso(now - 3*d), assignee: ME, done: true, done_at: iso(now - 3*d), created_at: iso(now - 6*d) },
  ],
};
window.__SKETCHES = { mugs, plant, night, sea };
window.__presSync = () => (window.__presSyncs || []).forEach((f) => f());
window.__HER = YOU;
// ?her=sad&mine=sad sets today's moods, to look at the mood scenes on Home.
{ const u = new URLSearchParams(location.search), today = key(now);
  db.daily_moods = [u.get('her') && { user_id: YOU, day: today, mood: u.get('her') }, u.get('mine') && { user_id: ME, day: today, mood: u.get('mine') }].filter(Boolean); }

// ?ask=N sets Shuen's big question for N days from today (0 = today); &yes also gives her YES.
{ const u = new URLSearchParams(location.search);
  if (u.has('ask')) {
    const day = key(now + Number(u.get('ask')) * d);
    db.answers = db.answers.filter((a) => a.question_date !== day);
    db.answers.unshift({ id: 'ask1', question_date: day, author: ME, body: '\u2063ask:' + JSON.stringify({ q: 'Claudia, will you be my girlfriend?', note: u.get('note') || '' }), created_at: iso(now - d) });
    if (u.has('yes')) db.answers.unshift({ id: 'ask2', question_date: day, author: YOU, body: 'YES 💗', created_at: iso(now - h) });
  } }
// ?cd=0,12 adds countdowns that many days away (0 = today), to look at the Home countdown cards. Default: one 9 days out.
// &cdfrom=N says they were added N days ago (default 20); &cdt=… names the first one.
{ const u = new URLSearchParams(location.search), titles = [u.get('cdt') || 'En casita con Shuen', 'Trip to Lisbon', 'Her birthday', 'Christmas'];
  db.countdowns = (u.has('cd') ? u.get('cd').split(',').filter((x) => x !== '') : ['9']).map((n, i) => ({ id: `cd${i}`, title: titles[i % titles.length], date: key(now + Number(n) * d), created_at: iso(now - Number(u.get('cdfrom') || 20) * d) })); }
// ?nopizza starts the Pizza stack empty (to see the empty box).
if (new URLSearchParams(location.search).has('nopizza')) db.pizza_places = [];
// ?moodlog=N gives each of you N mood picks spread over this month, across many moods (for the Our moods page).
{ const n = Number(new URLSearchParams(location.search).get('moodlog') || 0);
  if (n) { const ms = ['happy', 'tired', 'neutral', 'excited', 'stressed', 'sad', 'grumpy', 'horny', 'space', 'disconnected', 'missing', 'cuddly', 'hangry', 'hungry', 'busy', 'sick'];
    db.mood_log = [ME, YOU].flatMap((u, k) => [...Array(n)].map((_, i) => ({ user_id: u, mood: ms[(i * (k + 2) + (i % 4)) % ms.length], at: iso(now - (i % 18) * d - i * 3 * h) }))); } }

// ?recap (Nuestro 2026) with &went: past dates to put in the album; &kisses=a,b and &grumps=a,b: how many each of you sent / was grumpy.
{ const u = new URLSearchParams(location.search), two = (k) => (u.get(k) || '').split(',').map(Number);
  const each = (k, f) => { if (u.has(k)) return two(k).flatMap((n, w) => [...Array(n)].map((_, i) => f(w ? YOU : ME, i))); };
  if (u.has('went')) db.date_ideas = [...db.date_ideas, ...[['08-30', 'Share an ice cream together'], ['09-07', 'wanchai pizza 🍕 place!'], ['09-21', 'Have a picnic'], ['09-21', 'jail'], ['09-21', 'Have cocktails and 200 cups of water in a very very dark pub'],
    ['11-04', 'Have a bath together (soaking tiiimeeeee 🌸 with candles ) 🫠'], ['11-05', 'Botanical garden in central'], ['12-24', 'Something nobody drew']].map(([on, title], i) => ({ id: `went${i}`, added_by: ME, title, done_at: `2026-${on}T12:00:00`, created_at: `2026-${on}T12:00:00` }))];
  db.nudges = each('kisses', (author, i) => ({ id: `k${author}${i}`, author, created_at: iso(new Date(2026, 11, 18, 9).getTime() + i * 60e3) })) || db.nudges;
  db.mood_log = each('grumps', (user_id, i) => ({ user_id, mood: 'grumpy', at: iso(new Date(2026, 11, 19, 9).getTime() + i * h) })) || db.mood_log;
  if (u.has('grumps')) db.mood_log.push({ user_id: ME, mood: 'happy', at: iso(new Date(2026, 11, 28)) }); }

// ?miss leaves the other one on your screen (Nose on the glass), sent 5 minutes ago; ?pulled (or ?pulled=when, in ms) says they've just pulled you in. &as=her works too.
// ?nosend makes every insert fail. window.__sent lists what was sent.
{ const u = new URLSearchParams(location.search), you = u.get('as') === 'her' ? ME : YOU;
  if (u.has('miss')) db.nudges.unshift({ id: 'miss1', author: you, message: u.get('miss') || 'te extraña 🥺', created_at: iso(now - 3e5) });
  if (u.has('pulled')) db.nudges.unshift({ id: 'pull1', author: you, message: 'pulled you in for a hug 🤗', created_at: iso(Number(u.get('pulled')) || now - 6e4) }); }
window.__sent = [];

// ?bed=me:90,you:60 puts you to bed that many minutes ago (Cucharita). Add up-me:5 or kiss-you:3 for the morning. It also keeps what you send and what
// arrives, so it's still there after a reload of the data. &as=her swaps who "me" is.
const BED = new URLSearchParams(location.search).get('bed');
if (BED !== null) { const her = new URLSearchParams(location.search).get('as') === 'her', id = (w) => ((w === 'me') !== her ? ME : YOU); let first = true;
  for (const [i, x] of BED.split(',').filter(Boolean).entries()) { const [k, m] = x.split(':'), [what, w] = k.includes('-') ? k.split('-') : ['bed', k];
    const message = what === 'kiss' ? 'te dejó un besito en la frente 💋' : what === 'up' ? 'se levantó ☀️' : first ? 'se fue a la camita 🌙' : 'se metió en la camita contigo 🥄'; if (what === 'bed') first = false;
    db.nudges.unshift({ id: `bed${i}`, author: id(w), message, created_at: iso(Date.now() - m * 6e4) }); } }
// window.__fakeIn('nudges', { message: null }) plays a row arriving from the other person, as the realtime feed would.
const ON = [];
window.__fakeIn = (table, row) => { const r = { id: `in-${Date.now()}`, author: YOU, created_at: iso(Date.now()), ...row }; if (BED !== null) db[table] = [r, ...db[table]]; ON.filter(([t]) => t === table).forEach(([, cb]) => cb({ new: r })); };

// Viajes: trip_bits is a small working table (it keeps what you send), so trips can be tried for real. ?notrips: the table isn't there yet.
// ?trip=plan|there|back sets up a trip to Japan 12 days off, on its second day, or over since yesterday. With ?live, two pages share changes.
const TRIPS = new URLSearchParams(location.search), tripWire = TRIPS.has('live') ? new BroadcastChannel('trip_bits') : null;
{ const st = TRIPS.get('trip'), day = (n) => { const x = new Date(now); x.setDate(x.getDate() + n); return key(x); }; let i = 0;
  const row = (kind, data, trip = 't1', author = ME) => ({ id: `tb${i++}`, kind, trip, data, author, created_at: iso(now - 5 * d + i) });
  db.trip_bits = !st ? [] : [{ ...row('trip', { p: 'japan', name: 'Japan', art: 'torii', cur: '¥', per: .05, say: ['大好き', 'daisuki', 'I love you, a lot'], from: day({ plan: 12, there: -1, back: -6 }[st]), n: 6 }, null), id: 't1' },
    row('item', { t: 'Fushimi Inari before the crowds', k: 'walk', day: 1, at: '07:30' }), row('item', { t: 'Nishiki Market lunch', k: 'eat', day: 1, at: '12:30', done: st === 'back' }), row('item', { t: 'Matcha parfait', k: 'eat', day: null }), row('item', { t: 'Onsen for two', k: 'rest', day: null }),
    row('pack', { t: 'Passport', who: ME, inn: true }), row('pack', { t: 'Passport', who: YOU }), row('pack', { t: 'Plug adapter', who: 'both' }), row('paper', { t: 'Flight there', code: 'K7Q2LM' }),
    ...(st === 'plan' ? [] : [row('kisses', { n: 3 }), row('kisses', { n: 4 }, 't1', YOU), row('card', { day: 0, t: 'We made it!!', art: 'plane' }, 't1', YOU), row('spend', { t: 'Dinner', n: 3400, by: ME }), row('spend', { t: 'Train', n: 1200, by: YOU })])]; }
function tripBits() {
  let op = 'select', row = null; const tests = [], as = TRIPS.get('as') === 'her' ? YOU : ME;
  const say = (ev) => tripWire?.postMessage(ev);
  const run = () => {
    if (TRIPS.has('notrips')) return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.trip_bits' in the schema cache" } };
    if (window.__offline) return { data: null, error: { message: 'Failed to fetch' } };
    const hit = db.trip_bits.filter((r) => tests.every((t) => t(r)));
    if (op === 'insert') { if (db.trip_bits.some((r) => r.id === row.id)) return { data: null, error: { code: '23505' } }; const r = JSON.parse(JSON.stringify({ author: as, ...row })); db.trip_bits.push(r); say({ eventType: 'INSERT', new: r }); }
    if (op === 'update') hit.forEach((r) => { Object.assign(r, JSON.parse(JSON.stringify(row))); say({ eventType: 'UPDATE', new: { ...r } }); });
    if (op === 'delete') { db.trip_bits = db.trip_bits.filter((r) => !hit.includes(r)); hit.forEach((r) => say({ eventType: 'DELETE', new: {}, old: { id: r.id } })); }
    return { data: op === 'select' ? JSON.parse(JSON.stringify(hit)) : null, error: null };
  };
  const b = { select: () => b, order: () => b, limit: () => b, eq: (k, v) => (tests.push((r) => r[k] === v), b), neq: (k, v) => (tests.push((r) => r[k] !== v), b),
    insert: (r) => (op = 'insert', row = r, b), update: (r) => (op = 'update', row = r, b), delete: () => (op = 'delete', b), then: (ok, bad) => new Promise((f) => setTimeout(() => f(run()), 20)).then(ok, bad) };
  return b;
}
tripWire?.addEventListener('message', ({ data: ev }) => { const id = ev.new?.id || ev.old?.id; db.trip_bits = db.trip_bits.filter((r) => r.id !== id); if (ev.new?.id) db.trip_bits.push(ev.new); ON.filter(([t]) => t === 'trip_bits').forEach(([, cb]) => cb(ev)); });
window.__trips = () => db.trip_bits;

// Mi ciclo: cycle_bits keeps what you send, and answers like the real rules would (yours, and theirs only as far as they share).
// ?cycle=mid|on|late|spring|autumn (&private): your own last periods; ?theirs=days|all|none: hers, on day 2. ?nociclo: the table isn't there yet.
{ const u = new URLSearchParams(location.search), rows = []; db.cycle_bits = rows;
  const put = (author, kind, ago, data) => rows.push({ author, kind, day: ago === null ? '2000-01-01' : key(now - ago * d), data });
  const past = (who, first) => { for (const s of [first, first + 28, first + 57]) for (const i of [2, 4]) put(who, 'feel', s + i, { l: ['irritable', 'weepy'] }); for (const s of [first, first + 28, first + 57, first + 84]) for (let i = 0; i < 5; i++) if (s - i >= 0) { put(who, 'flow', s - i, { f: ['medium', 'heavy', 'medium', 'light', 'light'][i] }); if (i < 2) put(who, 'feel', s - i, { l: i ? ['cramps', 'tired'] : ['cramps', 'cravings'], ...(i ? {} : { t: 'Chocolate & <b>blanket</b>' }) }); } };
  if (u.get('cycle')) { past(ME, { mid: 12, on: 1, late: 31, spring: 8, autumn: 22 }[u.get('cycle')]); put(ME, 'share', null, { s: u.has('private') ? 'none' : 'all' }); }
  if (u.get('theirs')) { past(YOU, 1); put(YOU, 'share', null, { s: u.get('theirs') }); } }
const cycleWire = TRIPS.has('live') ? new BroadcastChannel('cycle_bits') : null;
cycleWire?.addEventListener('message', ({ data }) => { db.cycle_bits = data; ON.filter(([t]) => t === 'cycle_bits').forEach(([, cb]) => cb({})); });
window.__cycle = () => db.cycle_bits;
function cycleBits() {
  let op = 'select', row; const tests = [], as = TRIPS.get('as') === 'her' ? YOU : ME;
  const shown = (r) => { const s = db.cycle_bits.find((x) => x.author === r.author && x.kind === 'share')?.data.s; return r.author === as || (s === 'days' && ['flow', 'about'].includes(r.kind)) || (s === 'all' && r.kind !== 'share'); };
  const run = () => {
    if (TRIPS.has('nociclo') && !window.__ciclo) return { data: null, error: { code: 'PGRST205' } };
    if (window.__offline) return { data: null, error: { message: 'Failed to fetch' } };
    const hit = (r) => tests.every((t) => t(r));
    if (op === 'upsert') { window.__asks = (window.__asks || 0) + 1; for (const one of [row].flat()) { db.cycle_bits = db.cycle_bits.filter((r) => !(r.author === as && r.kind === one.kind && r.day === one.day)); db.cycle_bits.push(JSON.parse(JSON.stringify({ ...one, author: as }))); } }
    if (op === 'delete') db.cycle_bits = db.cycle_bits.filter((r) => !(r.author === as && hit(r)));
    if (op !== 'select') cycleWire?.postMessage(db.cycle_bits);
    return { data: op === 'select' ? JSON.parse(JSON.stringify(db.cycle_bits.filter((r) => hit(r) && shown(r)))) : null, error: null };
  };
  const b = { select: () => b, order: () => b, limit: () => b, eq: (k, v) => (tests.push((r) => r[k] === v), b), upsert: (r) => (op = 'upsert', row = r, b), delete: () => (op = 'delete', b), then: (ok, bad) => new Promise((f) => setTimeout(() => f(run()), 20)).then(ok, bad) };
  return b;
}

// ¿Me conoces?: quiz_plays keeps what you send. ?quiz=turn (she's played, you haven't) | wait | ready (both have) | past (three rounds, two turned over). ?noquiz: the table isn't there yet.
{ const st = TRIPS.get('quiz'), p = (author, round, a, g) => ({ author, round, data: { a, g } }); db.quiz_plays = [];
  if (['wait', 'ready', 'past'].includes(st)) db.quiz_plays.push(p(ME, 0, [1, 0, 2, 0, 1], [0, 0, 1, 2, 3]));
  if (['turn', 'ready', 'past'].includes(st)) db.quiz_plays.push(p(YOU, 0, [0, 0, 1, 1, 3], [1, 2, 2, 3, 1]));
  if (st === 'past') { for (const r of [1, 2]) db.quiz_plays.push(p(ME, r, [1, 0, 2, 0, 1], [0, 0, 0, 0, 0]), p(YOU, r, [0, 0, 0, 0, 0], [1, 1, 1, 1, 1])); try { const k = JSON.parse(localStorage.getItem(`us-quiz-${ME}`) || '{}'); localStorage.setItem(`us-quiz-${ME}`, JSON.stringify({ ...k, open: { 0: [0, 1, 2, 3, 4], 1: [0, 1, 2, 3, 4], ...k.open } })); } catch {} } }
const quizWire = TRIPS.has('live') ? new BroadcastChannel('quiz_plays') : null;
quizWire?.addEventListener('message', ({ data }) => { db.quiz_plays = data; ON.filter(([t]) => t === 'quiz_plays').forEach(([, cb]) => cb({})); });
window.__quiz = () => db.quiz_plays;
function quizPlays() {
  let row = null; const as = TRIPS.get('as') === 'her' ? YOU : ME;
  const run = () => {
    if (TRIPS.has('noquiz')) return { data: null, error: { code: 'PGRST205' } };
    if (window.__offline) return { data: null, error: { message: 'Failed to fetch' } };
    if (!row) return { data: JSON.parse(JSON.stringify(db.quiz_plays)), error: null };
    if (db.quiz_plays.some((r) => r.author === as && r.round === row.round)) return { data: null, error: { code: '23505' } };
    db.quiz_plays.push(JSON.parse(JSON.stringify({ ...row, author: as }))); quizWire?.postMessage(db.quiz_plays); return { data: null, error: null };
  };
  const b = { select: () => b, insert: (r) => (row = r, b), then: (ok, bad) => new Promise((f) => setTimeout(() => f(run()), 20)).then(ok, bad) };
  return b;
}

// Time capsule: ?capsule=theirs | mine | both. ?nocapsule: the table isn't there yet. What's inside only comes out on the day.
{ const st = TRIPS.get('capsule'), a = { finally: 'learn to surf', grumpy: 'cloud', kisses: '12000', letter: 'Hola from <b>last year</b>' }, b = { finally: 'get a dog', surprise: 'cooking', kisses: '900' };
  db.capsules = [...(['mine', 'both'].includes(st) ? [{ author: ME, year: 2027, data: a }] : []), ...(['theirs', 'both'].includes(st) ? [{ author: YOU, year: 2027, data: b }] : [])]; }
window.__capsules = () => db.capsules;
function capsules() {
  let row = null; const as = TRIPS.get('as') === 'her' ? YOU : ME;
  const run = () => {
    if (TRIPS.has('nocapsule') && !window.__capsuleOn) return { data: null, error: { code: 'PGRST205' } };
    if (window.__offline) return { data: null, error: { message: 'Failed to fetch' } };
    if (!row) return { data: db.capsules.map(({ author, year }) => ({ author, year })), error: null };
    if (db.capsules.some((r) => r.author === as && r.year === row.year)) return { data: null, error: { code: '23505' } };
    db.capsules.push({ ...row, author: as }); return { data: null, error: null };
  };
  const b = { select: () => b, insert: (r) => (row = r, b), then: (ok, bad) => new Promise((f) => setTimeout(() => f(run()), 20)).then(ok, bad) };
  return b;
}
function q(table) {
  if (table === 'capsules') return capsules();
  if (table === 'quiz_plays') return quizPlays();
  if (table === 'cycle_bits') return cycleBits();
  if (table === 'trip_bits') return tripBits();
  const res = { data: db[table] ?? [], error: null };
  let added = null;   // an insert hands back the new row, like the real thing
  const b = new Proxy({}, { get: (_, k) => k === 'then' ? (ok, bad) => Promise.resolve(res).then(ok, bad)
    : k === 'insert' || k === 'upsert' ? (row) => { added = { id: `new-${Date.now()}`, author: new URLSearchParams(location.search).get('as') === 'her' ? YOU : ME, created_at: iso(Date.now()), ...(Array.isArray(row) ? row[0] : row) }; window.__sent.push([table, added]); if (BED !== null && k === 'insert' && !new URLSearchParams(location.search).has('nosend')) db[table] = [added, ...(db[table] || [])]; if (new URLSearchParams(location.search).has('nosend')) res.error = { message: 'offline' }; return b; }
    : k === 'update' ? (row) => { (window.__updates ||= []).push([table, row]); return b; }
    : k === 'range' ? (a, z) => { res.data = res.data.slice(a, z + 1); return b; }
    : k === 'single' || k === 'maybeSingle' ? () => Promise.resolve({ data: added ?? res.data[0] ?? null, error: res.error }) : () => b });
  return b;
}

// ?live lets two open pages (one of them ?as=her) hear each other's broadcasts, for testing things you do together.
const LIVE = new URLSearchParams(location.search).has('live');
export function createClient() {
  const signedIn = !new URLSearchParams(location.search).has('signedout');
  const as = new URLSearchParams(location.search).get('as');   // ?as=her signs in as Claudia
  const user = as === 'her' ? { id: YOU, email: 'claudia@example.com' } : { id: ME, email: 'shuen@example.com' };
  return {
    from: q,
    rpc: async (fn, x) => (fn === 'open_capsule' ? { data: Date.now() >= Date.UTC(x.y, 11, 30, 16) ? db.capsules.filter((r) => r.year === x.y) : [], error: null } : { data: true, error: null }),
    functions: { invoke: async () => ({}) },
    auth: {
      getSession: async () => ({ data: { session: signedIn ? { user } : null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => ({}), getUser: async () => ({ data: { user: signedIn ? user : null } }), signInWithOtp: async () => ({}),
    },
    // Presence for tests: set window.__presence = { [id]: [{ tab }] } and call window.__presSync().
    channel: (name) => { const wire = LIVE ? new BroadcastChannel(name) : null; const c = { on: (ev, f, cb) => { if (ev === 'broadcast') wire?.addEventListener('message', (m) => m.data.event === f.event && cb({ payload: m.data.payload })); if (ev === 'postgres_changes') ON.push([f?.table, cb]); if (ev === 'presence') (window.__presSyncs ||= []).push(cb); return c; },
      subscribe: (cb) => { cb?.('SUBSCRIBED'); return c; }, send: async (m) => { wire?.postMessage({ event: m.event, payload: m.payload }); return 'ok'; }, track: async () => ({}), untrack: async () => ({}), presenceState: () => window.__presence || {}, unsubscribe: async () => ({}) }; return c; },
    removeChannel: async () => ({}), storage: { from: () => ({ upload: async () => ({}), getPublicUrl: () => ({ data: { publicUrl: '' } }), createSignedUrl: async () => ({ data: {} }) }) },
  };
}
// ?nobooks starts the Book club empty.
if (new URLSearchParams(location.search).has('nobooks')) db.books = db.book_marks = db.book_notes = [];
// ?bookstart: the open book hasn't been started by either of you.
if (new URLSearchParams(location.search).has('bookstart')) { db.book_marks = db.book_marks.filter((m) => m.book_id !== 'bk1'); db.book_notes = db.book_notes.filter((n) => n.book_id !== 'bk1'); }
