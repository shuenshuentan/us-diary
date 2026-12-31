import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY, VAPID_PUBLIC_KEY, APP_NAME, REACTIONS, TOGETHER_SINCE, PEOPLE } from './config.js';
import { character, eyesOnly, annoyFace, headPath, MOODS, moodOf, COLORS, BEING_VIEW, BEING_EYES_VIEW, mark } from './characters.js';
import { dateKey, questionFor } from './questions.js';
import { scene, pairScene, dressed, moodTap, bothCross, setupFog, playCare, careFrom, careHint, keepFace, placeAsk, HUG, SNACK, SCENE_MOODS } from './moods.js';
import { doodleImg, cleanStrokes, openPad, openViewer, openLive, connectLive, partnerDrawing, randomPrompt } from './doodle.js';
import { mountRecap, recapTile } from './recap.js';
import { setupSnow } from './snow.js';
import { vj } from './viajes.js';
import { cy } from './ciclo.js';
import { qz, quizSays } from './quiz.js';
import { cp, capsuleSays } from './capsule.js';
import { setupGlass, showGlass, dropGlass, readyGlass, glassHint, unhint, glassBusy } from './glass.js';
import { cu, isNight, NIGHT } from './cucharita.js';
import { openHands, handsMsg, handsLost, handsOpen, handWaiting, setupHands } from './hands.js';

const TABS = ['diary', 'loved', 'jar', 'question', 'plans', 'me', 'pages', 'games', 'draw', 'moods', 'ruleta', 'viajes', 'ciclo', 'conoces'];

const ICON = {
  receipt: '<path d="M6 3v18l2.5-1.7L11 21l2-1.7 2 1.7 3-1.7V3l-3 1.5L13 3l-2 1.5L8.500 3z"/><path d="M9.500 9.500h5M9.500 13.500h5"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  brush: '<path d="M9.5 12.5l8.6-8.6a2.1 2.1 0 0 1 3 3l-8.6 8.6"/><path d="M7.5 14.5c-1.7 0-3 1.4-3 3 0 1.4-1.5 2-2.5 2.5 1.2 1 2.7 1.5 4 1.5 2.3 0 4.5-1.8 4.5-4a3 3 0 0 0-3-3z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  reply: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/>',
  diary: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  question: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/><path d="M9.6 9a2.5 2.5 0 0 1 4.8.8c0 1.7-2.4 2.2-2.4 2.2M12 15h.01"/>',
  reminders: '<path d="M9 11l3 3L21 5"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 1.8 3.5 1.8 3.5-1.8 3.5-1.8M9 9.5h.01M15 9.5h.01"/>',
  reply: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5V20"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5 10 17 19 7"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  jar: '<path d="M8.5 3h7M9.5 3v2.6L6.4 8.4A2 2 0 0 0 6 9.6V19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V9.6a2 2 0 0 0-.4-1.2L14.5 5.6V3"/><path d="M6 13h12"/>',
  pin: '<path d="M12 21s-6.5-5.9-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.1 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  // Two glasses clinking: date night (the Dates tab holds countdowns, dates and the watch list).
  cheers: '<g transform="rotate(-16 7 13)"><path d="M4 5h5.6l-.5 4.6a2.3 2.3 0 0 1-4.6 0z"/><path d="M6.8 11.9V19.5M4.6 19.5h4.4"/></g><g transform="rotate(16 17 13)"><path d="M14.4 5H20l-.5 4.6a2.3 2.3 0 0 1-4.6 0z"/><path d="M17.2 11.9V19.5M15 19.5h4.4"/></g><path d="M12 2v2.2M9.7 3l.9 1.2M14.3 3l-.9 1.2"/>',
  menu: '<path d="M5 9h14M5 15h14"/>',
  gear: '<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" stroke="none"/>',
  tv: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M8 2.5l4 3.5 4-3.5"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  hanger: '<path d="M9.8 6.3a2.2 2.2 0 1 1 2.9 2.1c-.5.2-.7.6-.7 1.1v.6"/><path d="M12 10.1 3.4 16a1.4 1.4 0 0 0 .8 2.5h15.6a1.4 1.4 0 0 0 .8-2.5z"/>',
  wheel: '<circle cx="12" cy="13" r="8.5"/><circle cx="12" cy="13" r="2"/><path d="M12 4.5V11M12 15v6.5M3.5 13H10M14 13h6.5"/><path d="M10 2h4l-2 3z" fill="currentColor"/>',
};
const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

const app = document.getElementById('app');
const configured = !SUPABASE_URL.includes('YOUR-PROJECT') && !SUPABASE_ANON_KEY.includes('YOUR-ANON');
const pushConfigured = configured;
const sb = configured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;

const [initialTab, initialSeg] = location.hash.slice(1).split('/');
const PLAN_SEGS = ['bills', 'coming', 'been', 'pizza', 'watch', 'books'];
const state = {
  user: null,
  tab: TABS.includes(initialTab) ? initialTab : 'diary',
  seg: PLAN_SEGS.includes(initialSeg) ? initialSeg : PLAN_SEGS[0],
  profiles: {},
  entries: [],
  replies: {},
  reactions: {},
  answers: [],
  reminders: [],
  openReplies: new Set(),
  composing: false,
  moods: [],
  loveItems: [],
  lovedFor: null,
  moodSheet: false,
  moodLog: null, moodsRange: 'month', moodsWho: null, moodsAll: false,   // Our moods page: every mood pick, the week/month/year switch, whose pie
  ruleta: { mode: 'match', rot: -15, spinning: false, pick: null, spins: null, shared: false, closetOpen: false, closetPart: 'top' },   // La ruleta: mode, the wheel's turn, the spin in progress, today's spins
  draftMoodKey: null,
  editingAnswer: false,
  reactFor: null,      // { id, top }
  customReact: false,
  showDone: false,
  push: 'unknown',
  who: null,          // index into PEOPLE on the sign-in screen
  nudges: [],
  countdowns: [],
  ideas: [],
  watch: [],
  pizza: [],
  books: [], bookMarks: [], bookNotes: [], bills: [],
  bkOpen: null,      // a finished book taken back off the shelf
  pzPick: 0,         // slices picked in the Pizza form
  pzOpen: null,      // the pizza box that's open (the best one if none)
  pzDraft: null,     // what's typed in the Pizza form, shown in the box as you type
  watchPick: null,
  watchKind: 'movie',
  shelfOpen: null,   // the show on the TV shelf whose ⋯ menu is open
  openLists: {},
  suggestions: [],
  doodles: [],
  rounds: [],
  partnerDrawing: false,
  editIdea: null,
  editEntry: null,
  camOpen: false,
  printed: null,
  jarPick: null,
  message: '',
  busy: false,
};

// ── helpers ─────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// The other person, from config, so their name and character show even before they first sign in.
const otherPerson = () => PEOPLE[1 - personIndex(state.user?.id)] || { name: 'your person', character: 'cloud' };
const nameOf = (id) => (id ? state.profiles[id]?.name : otherPerson().name) || 'Someone';
const isMe = (id) => state.user && id === state.user.id;
const partnerId = () => Object.keys(state.profiles).find((id) => id !== state.user?.id);
const initial = (id) => (nameOf(id)[0] || '?').toUpperCase();

function when(ts) {
  const d = new Date(ts);
  const k = dateKey(d);
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  if (k === dateKey()) return `Today ${time}`;
  if (k === dateKey(new Date(Date.now() - 86400000))) return `Yesterday ${time}`;
  if (k === dateKey(new Date(Date.now() + 86400000))) return `Tomorrow ${time}`;
  return d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined }) + ` ${time}`;
}
function prettyDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
}
function groupBy(rows, key) {
  const out = {};
  for (const r of rows) (out[r[key]] ||= []).push(r);
  return out;
}
function fail(err) {
  console.error(err);
  state.message = `${err?.message || String(err)} 😕`;
  state.busy = false;
  render();
}
// Besitos: the first one buzzes her straight away. If you keep tapping, the rest are still saved (and show
// up live on her screen), but her phone gets one more buzz once you pause, not one for every tap.
let kissSentAt = 0, kissSentOff = 0;   // the button's heart stays pink for a moment after the last tap
let kissAt = 0, kissFrom = '', kissOff = 0;   // the squish as a besito lands: when it started, and the shape it started from
let kissRun = 0, kissRunT = 0, besitoLast = 0, besitoHeld = null, besitoTimer = 0;
function besitoPush(id) {
  const now = Date.now();
  if (now - besitoLast > 3000 && !besitoHeld) { besitoLast = now; notify('nudge', id); return; }
  besitoHeld = id; clearTimeout(besitoTimer);
  besitoTimer = setTimeout(() => { besitoLast = Date.now(); notify('nudge', besitoHeld); besitoHeld = null; }, 1500);
}
// Fire-and-forget push to your partner (needs the "notify" function; see README).
function notify(kind, id) {
  if (!pushConfigured) return;
  sb.functions.invoke('notify', { body: { kind, id } }).catch(() => {});
}


// ── data ────────────────────────────────────────────────────────
// Viajes sent these for an hour on Dec 28, 2026, before its choosing game was taken out. They were never something either of you wrote.
const realNote = (n) => !/^I’ve picked where to go first/.test(n.message || '');
async function loadAll() {
  const [p, e, r, x, a, m, n, c, j, dm, li, wl, sg, dd, dr, pz, bk, bm, bn, bl] = await Promise.all([
    sb.from('profiles').select('*'),
    sb.from('entries').select('*').order('created_at', { ascending: false }).limit(300),
    sb.from('replies').select('*').order('created_at', { ascending: true }),
    sb.from('reactions').select('*'),
    sb.from('answers').select('*').order('question_date', { ascending: false }).limit(120),
    sb.from('reminders').select('*').order('created_at', { ascending: false }).limit(300),
    sb.from('nudges').select('*').order('created_at', { ascending: false }).limit(100),
    sb.from('countdowns').select('*').order('date', { ascending: true }),
    sb.from('date_ideas').select('*').order('created_at', { ascending: false }),
    sb.from('daily_moods').select('*').gte('day', dateKey(new Date(Date.now() - 60 * 86400000))),
    sb.from('love_items').select('*').order('created_at', { ascending: true }),
    sb.from('watch_items').select('*').order('created_at', { ascending: false }),
    sb.from('suggestions').select('*').order('created_at', { ascending: false }),
    sb.from('doodles').select('*').order('created_at', { ascending: false }).limit(200),
    sb.from('doodle_rounds').select('*').order('created_at', { ascending: false }).limit(100),
    sb.from('pizza_places').select('*').order('created_at', { ascending: false }),
    sb.from('books').select('*').order('created_at', { ascending: false }),
    sb.from('book_marks').select('*'),
    sb.from('book_notes').select('*').order('created_at', { ascending: false }),
    sb.from('bills').select('*').order('created_at', { ascending: false }),
  ]);
  for (const res of [p, e, r, x, a, m, n, c, j, dm, li]) if (res.error) throw res.error;
  state.watch = wl.error ? [] : wl.data;
  state.pizza = pz.error ? [] : pz.data;
  state.books = bk.error ? [] : bk.data; state.bookMarks = bm.error ? [] : bm.data; state.bookNotes = bn.error ? [] : bn.data;
  state.bills = bl.error ? [] : bl.data;
  state.suggestions = sg.error ? [] : sg.data;
  state.doodles = dd.error ? [] : dd.data;
  state.rounds = dr.error ? [] : dr.data;
  state.profiles = Object.fromEntries(p.data.map((row) => [row.id, row]));
  state.entries = e.data;
  state.entriesMore = e.data.length >= 300;
  state.replies = groupBy(r.data, 'entry_id');
  state.reactions = groupBy(x.data, 'entry_id');
  state.answers = a.data;
  state.reminders = m.data;
  state.nudges = n.data.filter(realNote);
  state.countdowns = c.data;
  state.ideas = j.data;
  state.moods = dm.data; state.moodLogStale = true;   // the Our moods page fetches its history again, with any new picks
  state.loveItems = li.data;
  syncSecrets();
  vj.load().catch(console.error);   // trips come in on their own, so they never hold the page up
  cy.load().catch(console.error);
  qz.load().catch(console.error);
  cp.load().catch(console.error);
}

let reloadTimer;
let keyboardGone = () => {}, boxUp = false;   // boxUp: a text box has been in use, so the keyboard may be up
let fitScreen = () => {};   // measures the screen again (set up in boot)
// Coming back to the app, iPhone sometimes shows only part of the screen until something moves.
// Nudge the page onto a fresh layer for a frame so everything gets painted again, and finish any fade-in.
function repaint() {
  document.querySelector('.view.enter')?.classList.remove('enter');
  app.style.opacity = '.999';
  requestAnimationFrame(() => requestAnimationFrame(() => { app.style.opacity = ''; }));
}
window.addEventListener('pageshow', repaint);
// iPad Question: the corner characters duck down out of the way when the page's cards would cover them, and
// pop back up once there's room again. They glide in one smooth motion (CSS) instead of following every scroll
// step, which looked jerky. They duck as soon as a card gets near, but only come back once the scrolling has settled.
function duckCorners(settled = false) {
  const qcs = document.querySelectorAll('.q-corners .qc');
  if (!qcs.length) return;
  const boxes = [...document.querySelectorAll('.view-question > section, .view-question > .sec > *, .view-question > .hl, .view-question > :not(section):not(.sec):not(.q-corners):not(.top):not(.toast)')]
    .map((el) => el.getBoundingClientRect()).filter((r) => r.height);
  const near = isWide() ? 12 : 40;   // on its side the cards end closer to their heads, with nothing below to cover them
  qcs.forEach((qc) => {
    const head = qc.querySelector('path')?.getBoundingClientRect();
    if (!head) return;
    // where her head is when she's standing up, whatever she's doing right now
    const top = innerHeight - qc.offsetHeight + (head.top - qc.getBoundingClientRect().top);
    const covered = boxes.some((r) => r.right > head.left + 8 && r.left < head.right - 8 && r.bottom + near > top && r.top < innerHeight);
    if (covered) qc.classList.add('duck');
    else if (settled) qc.classList.remove('duck');
  });
}
// iPad Date jar: order the idea chips so each row fills up: after the first chip in a row, the next ones that
// still fit are pulled up into it, so short ideas fill the gaps. The chips in a row then stretch to fill it.
function packChips() {
  const box = document.querySelector('.pad-wide .jar-list .ideas');
  if (!box) return;
  const chips = [...box.children];
  box.classList.add('packing');
  chips.forEach((c) => { c.style.order = ''; });
  const gap = 8, full = box.clientWidth;
  const items = chips.map((el) => ({ el, w: Math.ceil(el.getBoundingClientRect().width), whole: el.matches('.idea-edit') }));
  box.classList.remove('packing');
  let left = items, order = 0;
  while (left.length) {
    const [first, ...rest] = left;
    first.el.style.order = order++;
    let room = full - first.w;
    left = [];
    for (const it of rest) {
      if (!first.whole && !it.whole && it.w + gap <= room) { it.el.style.order = order++; room -= it.w + gap; } else left.push(it);
    }
  }
}
window.addEventListener('resize', () => requestAnimationFrame(packChips));
document.fonts?.ready.then(() => packChips());
function scheduleReload() {
  if (leaving) return;
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(async () => {
    try { await loadAll(); render(); } catch (err) { console.error(err); }
  }, 250);
}
// She sent you a besito while you're in the app: a toast, and hearts pop off her character on Home.
// Lots in a row (she's spamming) just keep the hearts coming, with the toast counting them.
let besitoRun = 0, besitoRunT = 0;
function besitoIn(n) {
  if (!n?.id || isMe(n.author) || document.hidden) return;
  if (state.nudges.some((x) => x.id === n.id)) return;
  state.nudges.unshift(n);
  if (n.message === HUG || n.message === SNACK) {
    const type = n.message === HUG ? 'hug' : 'snack';
    navigator.vibrate?.(20);
    flash(`${nameOf(n.author)} ${n.message}`, false, { from: n.author, line: type === 'hug' ? 'sent you a hug' : 'sent you a snack', art: type, emo: type === 'snack' ? '🍪' : '🤗' });
    requestAnimationFrame(() => { const ch = app.querySelector(`.panel-top .panel-char[data-kind="${kindOf(n.author)}"]`) || app.querySelector('.panel-top .panel-char'); careFrom(ch?.closest('.panel-top'), ch, type, kindOf(n.author)); });
    return;
  }
  if (MISS[n.message]) {   // on Home they just press up against the screen; anywhere else a card says so, and they're waiting on Home
    if (state.tab === 'diary') return void glassSoon();
    navigator.vibrate?.(20);
    return void flash(`${nameOf(n.author)} ${n.message}`, false, { from: n.author, line: n.message.replace(' 🥺', ''), art: 'besito', emo: '🥺', go: 'diary' });
  }
  if (n.message === PULLED) return void pulledIn(n);
  if (cy.gift(n.message)) {   // something from a care package (Mi ciclo): the card opens it
    navigator.vibrate?.(20);
    const [, line, emo] = n.message.match(/^(.*) (\S+)$/);
    return void flash(`${nameOf(n.author)} ${n.message}`, false, { from: n.author, line, emo, go: 'ciclo' });
  }
  if (quizSays(n.message)) {   // a round of ¿Me conoces? played: the card opens it
    navigator.vibrate?.(20);
    const [, line, emo] = n.message.match(/^(.*) (\S+)$/);
    return void flash(`${nameOf(n.author)} ${n.message}`, false, { from: n.author, line, emo, go: 'conoces' });
  }
  if (capsuleSays(n.message)) {   // predictions sealed in the time capsule: the card opens its page
    navigator.vibrate?.(20); cp.load().catch(console.error);
    const [, line, emo] = n.message.match(/^(.*) (\S+)$/);
    return void flash(`${nameOf(n.author)} ${n.message}`, false, { from: n.author, line, emo, go: 'capsula' });
  }
  if (isNight(n.message)) {   // on Home you see it happen in the bed; anywhere else a card says so (getting up is never announced)
    if (state.tab === 'diary') return void render();
    if (n.message === NIGHT.UP) return;
    navigator.vibrate?.(20);
    const [, line, emo] = n.message.match(/^(.*) (\S+)$/);
    return void flash(`${nameOf(n.author)} ${n.message}`, false, { from: n.author, line, emo, go: 'diary' });
  }
  besitoRun = Date.now() - besitoRunT < 4000 ? besitoRun + 1 : 1; besitoRunT = Date.now();
  const who = nameOf(n.author);
  const line = n.message || (besitoRun > 1 ? `te mandó ${besitoRun} besitos` : 'te mandó un besito');
  flash(n.message ? `${who}: ${line}` : `${who} ${line}`, besitoRun > 1, { from: n.author, line, art: n.message ? '' : 'besito', emo: n.message ? '✉️' : '💋' });
  navigator.vibrate?.(20);
  requestAnimationFrame(() => { const ch = charOf(n.author); if (ch) popHearts(ch, 3); });
}
// Everything else that sends a notification (a page, an answer, a mood, a countdown…) shows as the same card while the app
// is open; tapping it goes there. Runs before the reload, so `state` is still how things were.
const newsSeen = new Set();   // so nothing is announced twice
function newsIn(table, ev) {
  const n = ev?.new, type = ev?.eventType;
  if (!n || document.hidden || !state.user || (type !== 'INSERT' && type !== 'UPDATE')) return;
  const added = type === 'INSERT', her = partnerId();
  const from = table === 'love_items' ? (isMe(n.for_user) ? her : null) : (table === 'bills' || table === 'suggestions') && !added ? her : n.author || n.added_by || n.created_by || n.user_id;
  if (!from || from !== her) return;
  const about = (text, title) => (title ? `${text}: ${title}` : text);
  const news = {
    entries: () => added && (n.open_at && new Date(n.open_at) > new Date() ? ['wrote you a letter', '💌', 'diary'] : ['wrote a new page', '📖', `page/${n.id}`]),
    replies: () => added && [isMe(state.entries.find((e) => e.id === n.entry_id)?.author) ? 'replied to your page' : 'replied to a page', '💬', `page/${n.entry_id}`],
    reactions: () => isMe(state.entries.find((e) => e.id === n.entry_id)?.author) && !(state.reactions[n.entry_id] || []).some((x) => x.author === from && x.emoji === n.emoji) && ['reacted to your page', n.emoji, `page/${n.entry_id}`],
    // The secret question one of you is setting up is saved here too, and must stay secret.
    answers: () => added && !isAsk(n) && (n.body === ASK_YES && askFor(n.question_date) ? ['said YES', '💗', 'question'] : [n.question_date === dateKey() ? 'answered today’s question' : 'answered a question', '💭', 'question']),
    daily_moods: () => !state.moods.some((m) => m.user_id === from && m.day === n.day && m.mood === n.mood) && moodOf(n.mood) && [n.mood === 'space' ? 'needs a little space today' : n.mood === 'missing' ? 'is missing you today' : `is feeling ${moodOf(n.mood).label.toLowerCase()} today`, '', 'diary', { mood: n.mood }],
    love_items: () => { const was = state.loveItems.find((l) => l.id === n.id); return was && (n.done_count || 0) > (was.done_count || 0) && [about('did something on your list', n.title), '💗', 'loved']; },
    countdowns: () => added && [about('added a countdown', n.title), '🗓️', 'plans/coming'],
    date_ideas: () => added && (n.done_at && new Date(n.done_at) < new Date(n.created_at) ? [about('added a date you’ve been on', n.title), '📸', 'plans/been'] : [about('dropped a date idea in the jar', n.title), '🫙', 'jar']),
    watch_items: () => added && [about('added to the watch list', n.title), '🍿', 'plans/watch'],
    pizza_places: () => added && [about(`gave a pizza place ${n.slices} ${n.slices === 1 ? 'slice' : 'slices'}`, n.name), '🍕', 'plans/pizza'],
    books: () => added && [about('added a book to the book club', n.title), '📚', 'plans/books'],
    bills: () => added ? [about('added a bill to split', n.place), '🧾', 'plans/bills']
      : n.settled_at && state.bills.some((b) => b.id === n.id && !b.settled_at) && [about('settled a bill', n.place), '💸', 'plans/bills'],
    suggestions: () => added ? [about('dropped a suggestion in the box', n.body), '📬', 'diary']
      : n.done_at && state.suggestions.some((s) => s.id === n.id && !s.done_at) && [about('crossed off a suggestion', n.body.length > 90 ? `${n.body.slice(0, 87)}…` : n.body), '✅', 'diary'],
    reminders: () => added && [about('added a reminder', n.title), '⏰', 'diary'],
    doodle_rounds: () => added && [about('wants you both to draw', n.prompt), '✏️', 'draw'],
    doodles: () => added && (n.kind === 'game'
      ? (state.doodles.some((d) => d.round_id === n.round_id && isMe(d.author)) ? ['finished drawing too. Time for the reveal', '🎨', 'draw'] : ['finished drawing. Your turn, no peeking', '✏️', 'draw'])
      : (n.kind === 'together' ? ['saved your drawing together', '🎨', `draw/${n.id}`] : ['drew you something', '✏️', `draw/${n.id}`])),
  }[table]?.();
  if (!news) return;
  const [line, emo, go, more] = news, key = `${table}:${n.id || `${n.entry_id || n.user_id}:${n.day || ''}`}:${n.emoji || n.mood || n.done_count || n.settled_at || (table === 'suggestions' && n.done_at) || ''}`;
  if (n.id && newsSeen.has(key)) return;
  newsSeen.add(key);
  navigator.vibrate?.(20);
  flash(`${nameOf(from)} ${line}`, false, { from, line, emo, go, ...more });
}
// ── nose on the glass: hold your own character in "My mood" to say "I miss you" (the moving parts are in glass.js) ──
// It travels as a nudge, so the push, the live feed and Today all work as they do for a besito. Whoever gets it finds
// that character squished on their screen next time they're on Home, until they pull them in (which is a nudge back).
const MISS = { 'te extraña 🥺': 'Te extraño', 'te echa de menos 🥺': 'Te echo de menos' }, PULLED = 'pulled you in for a hug 🤗';
const hugged = new Set();   // pulled in on this device already, in case the answer hasn't come back round yet
const newest = (mine, is) => state.nudges.filter((n) => isMe(n.author) === mine && is(n.message)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
function missWaiting() {
  const n = newest(false, (m) => MISS[m]), back = n && newest(true, (m) => m === PULLED);
  return n && !hugged.has(n.id) && !(back && new Date(back.created_at) > new Date(n.created_at)) ? n : null;
}
async function sendNudge(message, tell = true) {
  const { data: row, error } = await sb.from('nudges').insert({ message }).select().single();
  if (error) throw error;
  if (!state.nudges.some((n) => n.id === row.id)) state.nudges.unshift(row);
  if (tell) notify('nudge', row.id);
  return row;
}
setupGlass({
  me: () => kindOf(state.user.id),
  name: (kind) => nameOf([state.user.id, partnerId()].find((id) => kindOf(id) === kind)),
  can: () => !!(state.user && partnerId() && state.tab === 'diary' && !state.moodSheet && !state.composing),
  words: () => (MISS[newest(true, (m) => MISS[m])?.message] === 'Te extraño' ? 'Te echo de menos' : 'Te extraño'),   // they take turns
  send: (words) => sendNudge(Object.keys(MISS).find((m) => MISS[m] === words)).then(() => true, (err) => { console.error(err); return false; }),
  sent: async (going) => {
    if (!await going) return flash('That didn’t send. Hold to try again 😕');
    flash(`${nameOf(partnerId())} will find you on the glass 🥺`, false, { from: partnerId(), line: 'will find you on the glass', emo: '🥺' }); findSecret('glass'); readyGlass();
  },
});
// ── Cucharita: hold the moon on Home to go to bed together (the bed and the rules of the night are in cucharita.js) ──
// Getting in sends a notification. A kiss in the morning and getting up don't: they're there when the other one looks.
cu.setup({
  can: () => !!(state.user && state.profiles[state.user.id] && partnerId()),
  me: () => (state.user ? kindOf(state.user.id) : 'arch'),
  name: (kind) => nameOf([state.user.id, partnerId()].find((id) => kindOf(id) === kind)),
  rows: () => state.nudges.filter((n) => isNight(n.message)).map((n) => ({ id: n.id, k: kindOf(n.author), message: n.message, t: +new Date(n.created_at) })),
  send: async (message, tell) => { const n = await sendNudge(message, tell); return { id: n.id, t: +new Date(n.created_at) }; },
  failed: () => flash('That didn’t send. Try again? 😕'), hint: () => flash('Hold the moon to go to sleep 🌙'),
  render: () => render(), theme: () => applyTheme(), snug: () => findSecret('snug'),
});
// ── Viajes: planning trips, and the app's own look while you're away together (all in viajes.js) ──
vj.setup({
  sb: () => sb, me: () => (state.user && state.profiles[state.user.id] ? state.user.id : null), her: partnerId, name: (id) => nameOf(id), kind: (id) => kindOf(id), tab: () => state.tab, pad: () => isPad(),
  esc: (t) => esc(t), icon: (n) => icon(n), topbar: (close) => topbar(close), headline: (t) => headline(t), dateChip, mini: (id, mood) => mini(id, mood), char: (id, mood) => charFor(id, mood), hearts: popHearts,
  render: () => render(), flash: (msg) => flash(msg), paint: () => paintBar(), tell: (msg) => sendNudge(msg).catch(console.error),
  go: (to) => { const [t, seg] = to.split('/'); state.tab = t; if (seg) state.seg = seg; state.message = ''; history.replaceState(null, '', `#${to}`); render(); window.scrollTo(0, 0); },
  // What a trip cost, as one bill in La cuenta. True once it's saved.
  bill: async (place, lines, on) => {
    const { data: row, error } = await sb.from('bills').insert({ place: place.slice(0, 60), lines: lines.map(({ by, cents: amount }, i) => ({ id: `${Date.now().toString(36)}${i}`, kind: 'activity', amount, paid_by: by })), split: 'half', ate_on: on }).select().single();
    if (error) { flash('That bill didn’t print. Try again? 😕'); return false; }
    state.bills.unshift(row); state.billOpen = row.id; billPrinted = { id: row.id, at: Date.now() }; notify('bill', row.id); return true;
  },
});
// ── Mi ciclo: a period tracker each, seen by both of you (all in ciclo.js, drawn in gotita.js) ──
cy.setup({
  sb: () => sb, me: () => (state.user && state.profiles[state.user.id] ? state.user.id : null), her: partnerId, name: (id) => nameOf(id), tab: () => state.tab,
  kind: (id) => kindOf(id), nudges: () => state.nudges, esc: (t) => esc(t), icon: (n) => icon(n), topbar: (close) => topbar(close), headline: (t) => headline(t), dateChip, char: (id, mood) => charFor(id, mood),
  render: () => render(), flash: (msg) => flash(msg), tell: (msg) => sendNudge(msg),
});
// ── ¿Me conoces?: how well do you know each other (all in quiz.js, the questions in quizset.js) ──
qz.setup({
  sb: () => sb, me: () => (state.user && state.profiles[state.user.id] ? state.user.id : null), her: partnerId, name: (id) => nameOf(id), tab: () => state.tab, kind: (id) => kindOf(id),
  esc: (t) => esc(t), topbar: (close) => topbar(close), headline: (t) => headline(t), char: (id, mood) => charFor(id, mood), render: () => render(), flash: (msg) => flash(msg), tell: (msg) => sendNudge(msg),
});
// ── The time capsule on the recap's last page (all in capsule.js) ──
cp.setup({
  sb: () => sb, me: () => (state.user && state.profiles[state.user.id] ? state.user.id : null), her: partnerId, name: (id) => (id ? nameOf(id) : ''), kind: (id) => kindOf(id),
  esc: (t) => esc(t), char: (id, mood) => charFor(id, mood), render: () => render(), flash: (msg) => flash(msg), tell: (msg) => sendNudge(msg),
});
// She pulled you in: said once on each device, the moment it happens or next time you're on Home.
const pulledSeen = () => { try { return Number(localStorage.getItem('us-pulled') || 0); } catch { return 0; } };
function pulledIn(n) {
  try { localStorage.setItem('us-pulled', String(+new Date(n.created_at))); } catch {}
  navigator.vibrate?.(20);
  flash(`${nameOf(n.author)} ${n.message}`, false, { from: n.author, line: 'pulled you in for a hug', art: 'hug', emo: '🤗' });
}
// Only on a quiet Home: nothing open over it, nothing being typed, touched or said at the top.
let touching = false;
addEventListener('pointerdown', () => { touching = true; }, true);
for (const up of ['pointerup', 'pointercancel', 'blur']) addEventListener(up, () => { touching = false; }, true);
const homeIsQuiet = () => state.user && state.tab === 'diary' && !document.hidden && !leaving && !touching && !glassBusy() && !state.composing && !state.moodSheet && !state.reactFor
  && !document.body.matches('.dpad-open, .wg-open') && !document.activeElement?.matches('input, textarea')
  && !document.querySelector('#splash, .toast, .secret-pop, .hands, .recap, .webgame, .ask, .ask-sheet-wrap, .ptr, .ptr-veil, .slip-post, .mz-stage');
let glassT = 0, hintedAt = '';
function glassSoon() { clearTimeout(glassT); glassT = setTimeout(glassCheck, 500); }
function glassCheck() {
  if (!state.user || document.hidden) return;
  const n = missWaiting(); if (!n) dropGlass();
  const back = newest(false, (m) => m === PULLED), news = back && +new Date(back.created_at) > pulledSeen() && Date.now() - new Date(back.created_at) < 3 * 864e5;
  if (state.tab !== 'diary') { hintedAt = ''; unhint(); return; }
  const first = !secretsFound().has('glass');
  if (!n && !news && hintedAt === 'diary') return;
  if (!homeIsQuiet()) return glassSoon();
  if (n) return void showGlass(kindOf(n.author), MISS[n.message], () => { hugged.add(n.id); sendNudge(PULLED).catch(console.error); });
  if (news) return pulledIn(back);
  hintedAt = 'diary'; readyGlass(); if (first && partnerId()) glassHint();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hintedAt = ''; unhint(); } else glassSoon(); });
let channel;
function subscribe() {
  if (channel) return;
  channel = sb.channel('diary');
  for (const table of ['entries', 'replies', 'reactions', 'answers', 'reminders', 'profiles', 'nudges', 'countdowns', 'date_ideas', 'daily_moods', 'love_items', 'watch_items', 'pizza_places', 'books', 'book_marks', 'book_notes', 'bills', 'suggestions', 'doodles', 'doodle_rounds']) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, (ev) => { try { newsIn(table, ev); } catch (err) { console.error(err); } scheduleReload(); });
  }
  // A besito from her shows the moment it lands, without waiting for the reload or the push.
  channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'nudges' }, (ev) => besitoIn(ev?.new));
  channel.subscribe();
  watchPresence();
}

// Here together: each of you is marked "here" while the app is open on screen, so the other sees it live.
// (Realtime presence: nothing is stored, it goes away when the app closes or goes to the background.)
let here, partnerHere = false, hereToldAt = 0, hereShown = false;   // hereShown: the Here now pill has already popped in
function watchPresence() {
  if (here || !sb.channel) return;
  here = sb.channel('here', { config: { presence: { key: state.user.id } } });
  // Which page she has open right now (shared through presence), so her character only shows
  // up on the page you're both on.
  const herTab = (pid) => here.presenceState?.()[pid]?.slice(-1)[0]?.tab;
  const update = () => {
    const pid = partnerId();
    const now = !!(pid && here.presenceState?.()[pid]?.length);
    const arrived = now && !partnerHere;
    if (now !== partnerHere) {
      partnerHere = now;
      if (!now) handsLost();
      if (now) findSecret('together');
      if (now && state.tab === 'diary') {
        // She just opened the app while you're here: a little wave from her character.
        requestAnimationFrame(() => {
          const ch = app.querySelector('.panel-char');
          if (ch) { ch.classList.remove('boing', 'giggle'); void ch.offsetWidth; ch.classList.add('boing'); ch.addEventListener('animationend', () => ch.classList.remove('boing'), { once: true }); }
        });
      }
      render();
    }
    hereSync(arrived);
  };
  // Show her (and say hi when she's just come in) only while she's on the same page as you.
  hereSync = (arrived = false) => {
    const pid = partnerId();
    const tab = partnerHere && pid ? herTab(pid) : null;
    // A hand held out to you shows on whatever page you're on.
    const same = !!tab && (tab === state.tab || handWaiting());
    const hello = same && arrived && greet(pid);
    if (handsOpen()) return;   // you're holding hands: she comes back to the edge when that closes
    hereStay(same ? pid : null, hello);
  };
  // Say hi at most once a minute (she says it from the side of the screen, see hereStay).
  const greet = (pid) => {
    if (Date.now() - hereToldAt < 60000) return false;
    hereToldAt = Date.now();
    return true;
  };
  here.on?.('presence', { event: 'sync' }, update);
  here.on?.('broadcast', { event: 'hand' }, ({ payload }) => { if (payload?.by === partnerId()) handsMsg(payload); });   // not your own iPad
  setupHands(() => { hereSync(); peekHand(); });
  hereTrack = () => (document.visibilityState === 'visible' ? here.track?.({ at: Date.now(), tab: state.tab }) : here.untrack?.())?.catch?.(() => {});
  here.subscribe((status) => { if (status === 'SUBSCRIBED') hereTrack(); });
  document.addEventListener('visibilitychange', () => { hereTrack(); if (document.visibilityState === 'visible') hereSync(true); });
}
// Tell her which page you've moved to, and show or hide her for the page you're on now.
let hereSync = () => {}, hereTrack = () => {}, trackedTab = null;
function hereMoved() {
  if (state.tab === trackedTab) return;
  trackedTab = state.tab;
  hereTrack();
  hereSync();
}

// While you're both in the app she peeks in from the edge of the screen with "¡Aquí estoy!",
// from a different side and height on each page (head and eyes in view, the rest of her off screen).
// Tap her and she wiggles. She slides back out when she closes the app.
let herePid = null;
// iPhone: Home beside the greeting just above her card, Date jar beside the lid, Our dates beside the bottom of the calendar.
const HERE_SPOTS = { diary: ['right', 166], jar: ['left', .3], question: ['left', .44], plans: ['left', .66], loved: ['right', .22], games: ['left', .5], me: ['right', .4], pages: ['left', .36] };
const HERE_SPOTS_PAD = { diary: ['right', 154, 'up'], jar: ['left', .3], question: ['left', .44], plans: ['left', .64], loved: ['right', .4], games: ['left', .44], me: ['right', .4], pages: ['left', .36] };
const HERE_SPOTS_WIDE = { diary: ['right', .155], jar: ['right', .3], question: ['left', .38], plans: ['left', .64], loved: ['right', .44], games: ['left', .44], me: ['right', .4], pages: ['left', .36] };
const hereSpot = (tab) => (isWide() ? HERE_SPOTS_WIDE : isPad() ? HERE_SPOTS_PAD : HERE_SPOTS)[tab] || ['right', .5];
const hereSize = () => (isPad() ? 90 : 70);
function hereStay(pid, afterHello) {
  herePid = pid;
  let el = document.querySelector('.peek-stay');
  if (!pid) { if (el) { el.classList.add('out'); setTimeout(() => el.remove(), 450); } return; }
  if (!el || el.classList.contains('out')) {
    el?.remove();
    el = document.createElement('button');
    el.className = `peek-stay ps-${kindOf(pid)}`;
    el.setAttribute('aria-label', `${nameOf(pid)} is here now`);
    // She comes in from the side straight away (never upright first). When she's just opened the app she waits
    // for the opening heart to go so you see her arrive, and says hi before settling on ¡Aquí estoy!
    if (afterHello) {
      el.classList.add('wait');
      const go = (tries = 0) => (document.getElementById('splash') && tries < 40 ? setTimeout(() => go(tries + 1), 200) : el.classList.remove('wait'));
      go();
    }
    el.innerHTML = `<span class="hs-clip"><span class="hp-char">${charFor(pid)}</span></span><i class="hs-hand"></i><span class="peek-bubble"></span>`;
    el.addEventListener('click', () => {
      if (Date.now() - heldAt < 700) return;   // the end of a press and hold, not a tap
      if (handWaiting()) return holdHands();
      el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
    });
    holdable(el);
    // Turn her the right way before she's on screen, so she never shows upright for a moment.
    el.dataset.side = hereSpot(state.tab)[0];
    el.style.setProperty('--hs', `${hereSize()}px`);
    document.body.appendChild(el);
  } else if (afterHello) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
  if (afterHello) {
    const b = el.querySelector('.peek-bubble');
    b.textContent = '¡Hola! Estoy aquí 👀';
    clearTimeout(el._hi); el._hi = setTimeout(() => { el._hi = 0; peekHand(); }, 6000);
  }
  peekHand();
  placeHere();
}
// The secret: press and hold her while she's peeking in, and you hold out your hand. On the other phone the
// character reaches out a little hand and asks for theirs (see hands.js).
let heldAt = 0;
function peekHand() {
  const el = document.querySelector('.peek-stay:not(.out)');
  if (!el) return;
  const asking = handWaiting();
  el.classList.toggle('asking', asking);
  const text = asking ? '¿Me das la mano?' : '¡Aquí estoy! 👀', b = el.querySelector('.peek-bubble');
  if ((asking || !el._hi) && b.textContent !== text) b.textContent = text;
}
function holdHands(from) {
  const pid = partnerId();
  if (!pid || handsOpen()) return;
  openHands({
    me: { kind: kindOf(state.user.id), name: nameOf(state.user.id) }, them: { kind: kindOf(pid), name: nameOf(pid) },
    send: (payload) => { try { here.send?.({ type: 'broadcast', event: 'hand', payload: { ...payload, by: state.user.id } })?.catch?.(() => {}); } catch {} },
    gone: () => !partnerHere,
    closed: (held) => { heldAt = Date.now(); if (held > 1) findSecret('hands'); },
  }, from);
}
function holdable(el) {
  let t = 0, p = null;
  const stop = () => { clearTimeout(t); t = 0; el.classList.remove('pressing'); };
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || el.classList.contains('out')) return;
    p = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
    stop(); el.classList.add('pressing');
    t = setTimeout(() => { stop(); heldAt = Date.now(); holdHands(p); }, HOLD_MS);
  });
  el.addEventListener('pointermove', (e) => { if (!t || e.pointerId !== p.id) return; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(p.x - p.x0, p.y - p.y0) > 14) stop(); });
  for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, stop);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
function placeHere() {
  const el = document.querySelector('.peek-stay');
  if (!el || !herePid) return;
  const [side, fy, bub] = hereSpot(state.tab);
  const size = hereSize();
  el.style.setProperty('--hs', `${size}px`);
  if (el.dataset.side !== side) { el.dataset.side = side; el.classList.remove('hop'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
  el.style.top = `${Math.round((fy > 1 ? fy : innerHeight * fy) - size / 2)}px`;   // fy over 1 is a fixed height in px
  // 'up': the bubble reaches up from her head instead of centring on it (iPad Home, to keep the card's heart clear)
  el.classList.toggle('bub-up', bub === 'up');
}

// ── push notifications ──────────────────────────────────────────
function b64ToBytes(b64) {
  const pad64 = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad64).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
async function vapidKey() {
  const { data, error } = await sb.functions.invoke('notify', { body: { kind: 'vapid' } });
  if (error || !data?.publicKey) throw new Error('Notifications aren’t ready yet. Try again in a minute.');
  return data.publicKey;
}
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
// iPads say they're a Mac, so also look for a touch screen.
const appleTouch = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const deviceName = () => (/iPhone|iPod/.test(navigator.userAgent) ? 'iPhone' : appleTouch() ? 'iPad' : 'device');
// Re-save this device's subscription each launch, so the server always has it (iOS can swap or drop it quietly).
function savePushSub(sub) {
  const j = sub.toJSON();
  return sb.from('push_subscriptions').upsert(
    { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, user_id: state.user.id },
    { onConflict: 'endpoint' }
  );
}
async function checkPush() {
  if (!pushConfigured) return (state.push = 'off-config');
  if (appleTouch() && !standalone()) return (state.push = 'install-first');
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return (state.push = 'install-first');
  if (Notification.permission === 'denied') return (state.push = 'denied');
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  state.push = sub ? 'on' : 'off';
  if (sub) savePushSub(sub).then(() => {}, () => {});
}
async function enablePush() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { state.push = 'denied'; return; }
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription())
    || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(await vapidKey()) }));
  const { error } = await savePushSub(sub);
  if (error) throw error;
  state.push = 'on';
}
// Notifications switch themselves on for each device: if this one already has permission, sign it up straight away;
// if it was never asked, the first tap anywhere in the app brings up the iPhone/iPad "Allow notifications?" prompt
// (Apple only shows it after a tap). Asked once per device, so "Don't Allow" is respected.
function autoPush() {
  if (state.push !== 'off' || !('Notification' in window)) return;
  const done = () => { render(); };
  if (Notification.permission === 'granted') return void enablePush().then(done, () => {});
  if (Notification.permission !== 'default' || localStorage.getItem('us-push-asked')) return;
  document.addEventListener('click', () => {
    localStorage.setItem('us-push-asked', '1');
    enablePush().then(done, () => done());
  }, { once: true, capture: true });
}
async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (sub) {
    await sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
  }
  state.push = 'off';
}

// ── boot ────────────────────────────────────────────────────────
async function boot() {
  document.title = APP_NAME;
  if (!configured) return renderSetupNeeded();
  const { data: { session } } = await sb.auth.getSession();
  state.user = session?.user ?? null;
  sb.auth.onAuthStateChange((_evt, s) => {
    const was = state.user?.id;
    state.user = s?.user ?? null;
    if (state.user?.id !== was) start();
  });
  await start();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') repaint();
    if (document.visibilityState === 'visible' && state.user) { scheduleReload(); navigator.clearAppBadge?.(); }
  });
  window.addEventListener('scroll', () => { if (state.reactFor) { state.reactFor = null; render(); } }, { passive: true });
  let duckSettle = 0;
  window.addEventListener('scroll', () => { duckCorners(); clearTimeout(duckSettle); duckSettle = setTimeout(() => duckCorners(true), 220); }, { passive: true });
  // iPhone only shows :active (press) styles when the page listens for touches.
  document.addEventListener('touchstart', () => {}, { passive: true });
  // Apple Pencil taps like a finger everywhere. iPadOS can swallow a Pencil tap (Scribble waits to see whether you're
  // writing, and a Pencil hovering over a button can eat the first tap), so a quick Pencil tap is caught here and
  // played back as one ordinary tap on whatever is under the tip. A Pencil tap on a text box focuses it the way a
  // finger would, instead of starting Scribble handwriting. Drags, scrolls and press-and-holds are left alone, and so
  // are pickers (dates, dropdowns) that only the system can open. The drawing pad and the swing game keep the Pencil
  // as a pen: they cancel their own touches, so they never reach here.
  let pen = null;
  const TEXT_BOX = 'textarea, [contenteditable="true"], input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]):not([type=reset]):not([type=color]):not([type=date]):not([type=datetime-local]):not([type=time]):not([type=month]):not([type=week]):not([type=image])';
  const SYSTEM_PICKER = 'select, option, input[type=date], input[type=datetime-local], input[type=time], input[type=month], input[type=week], input[type=file], input[type=color], input[type=range], video, audio, iframe';
  const PEN_TAP_MS = 600;
  document.addEventListener('touchstart', (e) => {
    pen = null;
    const t = e.touches[0];
    if (e.touches.length !== 1 || t.touchType !== 'stylus' || e.defaultPrevented) return;
    const el = e.target;
    if (!el?.closest || el.closest(SYSTEM_PICKER)) return;
    const box = el.closest(TEXT_BOX);
    if (box && (box.disabled || box.readOnly)) return;
    if (box) e.preventDefault();
    pen = { box, x: t.clientX, y: t.clientY, at: e.timeStamp };
  }, { passive: false });
  document.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    if (pen && t && Math.hypot(t.clientX - pen.x, t.clientY - pen.y) > 10) pen = null;   // a drag, not a tap
  }, { passive: true });
  document.addEventListener('touchcancel', () => { pen = null; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const p = pen; pen = null;
    const t = e.changedTouches[0];
    if (!p || !t || t.touchType !== 'stylus' || e.touches.length || !e.cancelable) return;
    if (p.box) {
      e.preventDefault();
      const box = p.box;
      if (document.activeElement === box) return;
      box.focus();
      // a finger tap on a fresh box lands the cursor at the end of what's there
      if (typeof box.setSelectionRange === 'function' && /^(text|search|url|tel|password|email|)$/i.test(box.type || '') || box.tagName === 'TEXTAREA') {
        const n = box.value.length; try { box.setSelectionRange(n, n); } catch {}
      }
      return;
    }
    // Something on the page already handled this touch itself, or it was a press-and-hold: leave it be.
    if (e.defaultPrevented || e.timeStamp - p.at > PEN_TAP_MS) return;
    e.preventDefault();   // no tap from the system too, so it never counts twice
    const x = t.clientX, y = t.clientY;
    const el = document.elementFromPoint(x, y);
    if (!el || el.closest(SYSTEM_PICKER)) return;
    // Tapping away from a text box puts the keyboard away, like a finger does.
    const act = document.activeElement;
    if (act && act !== document.body && act.matches?.(TEXT_BOX) && !act.contains(el) && !el.closest('label')?.contains(act)) act.blur();
    const init = { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: x, clientY: y, screenX: t.screenX, screenY: t.screenY };
    const ev = typeof PointerEvent === 'function' ? new PointerEvent('click', { ...init, pointerType: 'pen', isPrimary: true }) : new MouseEvent('click', init);
    el.dispatchEvent(ev);
  }, { passive: false });
  // Keep the writing page sized to the part of the screen above the keyboard.
  const vv = window.visualViewport;
  if (vv) {
    // Only touch the page's style when the numbers really change: re-styling everything on every scroll
    // made iPhone skip repainting parts of the screen.
    let lastH = -1, lastT = -1;
    // Two things an iPhone Home Screen app gets wrong about its own screen, both after a keyboard has been up:
    // - every size stays keyboard-sized long after it has gone. So the last whole size is remembered for each way up, and used instead.
    // - the page is laid out a little taller than what's showing (by the status bar), and what's showing slides about inside it as you
    //   scroll. So the dock goes by what's showing, not by the page. (Out of typing, that slide only counts up to the difference.)
    const homeApp = () => (navigator.standalone || matchMedia('(display-mode: standalone)').matches) && Math.min(screen.width, screen.height) <= 500;
    const showing = () => {
      const page = Math.max(innerHeight, document.documentElement.clientHeight), seen = vv.height, big = Math.max(page, seen);
      if (!homeApp()) return [big, 0];
      const k = `us-shown-${innerWidth}`, [a, z] = [screen.width, screen.height].sort((m, n) => m - n), whole = (innerWidth > a + 40 ? a : z) * .8;
      if (big < whole) { try { const was = Number(localStorage.getItem(k)); if (was >= whole) return [was, 0]; } catch {} return [innerWidth > a + 40 ? a : z, 0]; }
      const part = seen >= whole && page - seen > 1 && vv.scale < 1.01, h = part ? seen : big;
      try { if (localStorage.getItem(k) !== String(Math.round(h))) localStorage.setItem(k, String(Math.round(h))); } catch {}
      return [h, part ? Math.min(page - seen, Math.max(0, vv.offsetTop)) : 0];
    };
    // - everything pinned to the screen can stay shifted up by the keyboard's height after it has gone, with offsetTop saying by how much.
    //   A bounce past the end says the same for a moment, so it only counts once it has held still for a while with no finger down.
    //   Then a tiny scroll is tried first, which usually puts the page right; if it doesn't, the dock moves down by that much.
    let finger = false, scrolled = 0, odd = 0, oddT = 0, stuck = false;
    for (const e of ['touchstart', 'touchend', 'touchcancel']) window.addEventListener(e, (ev) => { finger = ev.touches.length > 0; }, { passive: true, capture: true });
    window.addEventListener('scroll', () => { scrolled = Date.now(); }, { passive: true });
    const inBox = () => document.activeElement?.matches?.('input, textarea');
    const nudge = (again = 3) => {
      if (!homeApp() || inBox()) return;
      if (finger || Date.now() - scrolled < 200) { if (again) setTimeout(() => nudge(again - 1), 300); return; }
      const y = window.scrollY; window.scrollTo(0, y > 0 ? y - 1 : 1); requestAnimationFrame(() => window.scrollTo(0, y));
    };
    const shifted = ([h, t]) => {
      const off = homeApp() && vv.scale < 1.01 ? Math.round(vv.offsetTop) : 0;
      if (off <= t + 1) { odd = 0; stuck = false; clearTimeout(oddT); return [h, t]; }
      if (stuck) return [h, off];
      if (Math.abs(off - odd) > 1) {
        odd = off; clearTimeout(oddT);
        const held = (tries) => { if (!odd) return; if (finger) { oddT = setTimeout(() => held(tries), 300); return; } if (tries) { nudge(0); oddT = setTimeout(() => held(tries - 1), 300); return; } if (Math.abs(vv.offsetTop - odd) <= 1) stuck = true; fit(); };
        oddT = setTimeout(() => held(1), 300);
      }
      return [h, t];
    };
    const fit = fitScreen = () => {
      // offsetTop is only trusted when it's real (keyboard or zoom), never the brief stretch of a bounce past the end.
      // Outside typing, the screen can't really be shorter than the page's own window, so a stale small reading
      // (iPhone hands one over after the keyboard or another app) can't lift the dock mid-screen.
      // (Typing means the dock is hidden, or it's the Write page: a date box has focus too, but no keyboard.)
      const act = document.activeElement, typing = act?.matches?.('input, textarea') && (document.body.classList.contains('typing') || !!act.closest('.compose'));
      const [h, t] = (typing ? [vv.height, Math.max(0, vv.offsetTop)] : shifted(showing())).map(Math.round);
      if (h !== lastH) document.documentElement.style.setProperty('--vvh', `${h}px`);
      if (t !== lastT) document.documentElement.style.setProperty('--vvt', `${t}px`);
      lastH = h; lastT = t;
    };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
    // iPhone sometimes misses these after scrolling or the keyboard closing, so check again then too.
    window.addEventListener('scroll', fit, { passive: true });
    window.addEventListener('scrollend', fit);
    document.addEventListener('focusout', () => setTimeout(fit, 400));
    // Coming back from another app, measure again a few times while iPhone settles the screen size.
    const refit = () => [0, 120, 400, 1000].forEach((ms) => setTimeout(fit, ms));
    keyboardGone = () => { refit(); setTimeout(nudge, 450); };
    window.addEventListener('pageshow', refit); window.addEventListener('focus', refit); window.addEventListener('resize', refit);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refit(); });
  }
  // While typing anywhere else, hide the bottom bar and bring the box into view above the keyboard.
  document.addEventListener('focusin', (ev) => {
    const el = ev.target;
    if (el.matches('input, textarea')) boxUp = true;
    if (!el.matches('input:not([type=date]):not([type=radio]), textarea') || el.closest('.compose')) return;
    document.body.classList.add('typing');
    setTimeout(() => {
      // Only scroll if the keyboard actually covers the box; otherwise leave the page where it is.
      const r = el.getBoundingClientRect(), vh = window.visualViewport?.height ?? innerHeight;
      if (r.top >= 0 && r.bottom <= vh - 16) return;
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 350);
  });
  document.addEventListener('focusout', () => setTimeout(() => {
    if (!document.activeElement?.matches('input, textarea')) document.body.classList.remove('typing');
    fitScreen(); noBounce();
    if (boxUp && !document.activeElement?.matches('input, textarea')) { boxUp = false; keyboardGone(); }
  }, 100));
  window.addEventListener('hashchange', () => {
    const [t, seg] = location.hash.slice(1).split('/');
    const here = t === 'plans' && state.tab === 'plans';
    const moved = PLAN_SEGS.includes(seg) && seg !== state.seg;   // a notification can open another part of the page you're on
    if (moved) state.seg = seg;
    if (TABS.includes(t) && (t !== state.tab || (moved && t === 'plans'))) { state.tab = t; state.reactFor = null; render(); window.scrollTo(0, 0); }
    // iPad on its side shows them side by side, so slide to the one it names.
    const row = here && isWide() && app.querySelector('.plans-cols'), box = row && row.querySelectorAll(':scope > section')[PLAN_SEGS.indexOf(seg)];
    if (box) row.scrollTo({ left: wideStopFor(row, PLAN_SEGS.indexOf(seg)), behavior: 'smooth' });
    openDeepLink();
  });
}
async function start() {
  if (!state.user) { render(); return; }
  try {
    // Everything is asked for at once, so opening takes one trip to the server instead of one after another.
    const all = loadAll(), push = checkPush().catch(() => (state.push = 'off'));
    all.catch(() => {});   // (if it fails, it's reported where it's awaited below)
    const { data: member, error } = await sb.rpc('is_member');
    if (error) throw error;
    if (!member) return renderNotMember();
    await all;
    if (!state.profiles[state.user.id]) {
      const me = PEOPLE.find((p) => p.email.toLowerCase() === (state.user.email || '').toLowerCase());
      if (me) {
        await sb.from('profiles').upsert({ id: state.user.id, name: me.name });
        state.profiles[state.user.id] = { id: state.user.id, name: me.name };
      }
    }
    await push;
    autoPush();
    navigator.clearAppBadge?.();
    subscribe();
    connectLive(sb, { id: state.user.id, name: nameOf(state.user.id) }, (here) => {
      state.partnerDrawing = here;
      if (state.tab === 'draw' || state.tab === 'diary') render();
    });
    render();
    openDeepLink();
  } catch (err) { fail(err); }
}

// ── rendering ───────────────────────────────────────────────────
// Keep whatever you're typing when live updates re-draw the screen.
function captureInputs() {
  const vals = {};
  app.querySelectorAll('[data-keep]').forEach((el) => (vals[el.dataset.keep] = el.value));
  const a = document.activeElement;
  const focus = a?.dataset?.keep ? { k: a.dataset.keep, s: a.selectionStart, e: a.selectionEnd } : null;
  return { vals, focus };
}
function restoreInputs({ vals, focus }) {
  for (const [k, v] of Object.entries(vals)) {
    const el = app.querySelector(`[data-keep="${CSS.escape(k)}"]`);
    if (el && v && el.value !== v) { el.value = v; syncDateChip(el); }
  }
  if (focus) {
    const el = app.querySelector(`[data-keep="${CSS.escape(focus.k)}"]`);
    if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(focus.s, focus.e); } catch {} }
  }
}

// iPad: any screen at least 700 wide and 600 tall (phones on their side are too short).
// Landscape gets the side-by-side layouts; both get the tabs along the top.
const padMQ = matchMedia('(min-width: 700px) and (min-height: 600px)');
const wideMQ = matchMedia('(orientation: landscape)');
const isPad = () => padMQ.matches;
const isWide = () => padMQ.matches && wideMQ.matches;
// iPhone on its side: too short for iPad's layouts, so it gets its own (dock on the left, wider pages).
const phoneWideMQ = matchMedia('(orientation: landscape) and (max-height: 500px)');
// iPhone on its side shows the turn-back-up screen instead (Shuen's call), so the landscape layout is off.
// Flip PHONE_WIDE back on to bring it back: its CSS (.phone-wide) and layouts are still in place.
const PHONE_WIDE = false;
const isPhoneWide = () => PHONE_WIDE && phoneWideMQ.matches;
// Side-by-side layouts that suit any screen on its side (the jar beside its list, the character beside its list).
const sideways = () => isWide() || isPhoneWide();
const padClasses = () => {
  document.body.classList.toggle('pad', isPad()); document.body.classList.toggle('pad-wide', isWide());
  document.body.classList.toggle('phone-wide', isPhoneWide());
  // iPads come in different sizes: Home on its side is laid out for a 1180 × 820 screen and scaled
  // up or down to fit whichever iPad it's on, so it always fills the screen without scrolling.
  const fit = Math.min(Math.max(Math.min(innerHeight / 830, innerWidth / 1140), .72), 1.3);
  document.documentElement.style.setProperty('--fit', fit.toFixed(3));
};
window.addEventListener('resize', padClasses);
padClasses();
for (const mq of [padMQ, wideMQ, phoneWideMQ]) mq.addEventListener('change', () => { padClasses(); state.reactFor = null; if (state.user) render(); });
// Split View on iPad changes the width without turning it: redraw so the wide jar fits again.
let padResize = 0;
window.addEventListener('resize', () => { if (!isPad() || state.tab !== 'jar') return; clearTimeout(padResize); padResize = setTimeout(() => state.user && render(), 200); });

let lastCustomReact = false;
// Dark mode: follow the phone by default, or stick to light or dark if chosen in Settings.
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const themePick = () => { try { return localStorage.getItem('us-theme') || 'auto'; } catch { return 'auto'; } };
const lightsOff = () => { try { return Number(localStorage.getItem('us-lights-off')) > Date.now(); } catch { return false; } };
const isDark = () => (cu.known() ? !!cu.dim() : lightsOff()) || themePick() === 'dark' || (themePick() === 'auto' && darkQuery.matches);
function applyTheme() {   // (in bed with the lights off, it's dark whatever you picked)
  const root = document.documentElement, now = isDark() ? 'dark' : 'light', changed = root.dataset.theme !== now;
  root.dataset.theme = now;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', now === 'dark' ? '#141414' : '#F8F5F0');
  // In bed? Then the next opening starts out dark too (index.html reads this), until 5 AM.
  try { if (cu.dim()) { const t = new Date(); if (t.getHours() >= 5) t.setDate(t.getDate() + 1); t.setHours(5, 0, 0, 0); localStorage.setItem('us-lights-off', String(+t)); } else if (cu.known()) localStorage.removeItem('us-lights-off'); } catch {}
  if (changed) paintBar();
}
// iPhone and iPad (from iOS 26) don't follow theme-color or a page that changes colour: they pick the status bar's colour off
// whatever is pinned to the top of the screen, and only look again when something pinned is added. So a thin strip in the
// new page colour goes in for a moment, and the bar takes its colour from that and keeps it.
function paintBar(colour = '') {
  document.querySelectorAll('.bar-paint').forEach((b) => b.remove());
  const b = document.createElement('div'); b.className = 'bar-paint'; b.setAttribute('aria-hidden', 'true'); b.style.background = colour;
  document.body.append(b);
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => b.remove(), 200)));
}
// These fill the screen with a colour of their own: the bar takes it once they've faded in, and goes back to the page's after.
new MutationObserver((list) => list.forEach(({ addedNodes, removedNodes }) => {
  const full = (n) => n.nodeType === 1 && n.matches('.recap, .webgame, .hands');
  const inn = [...addedNodes].find(full);
  if (inn) setTimeout(() => { if (inn.isConnected && !inn.matches('.out')) paintBar(getComputedStyle(inn).backgroundColor); }, inn.matches('.recap') ? 140 : 320);
  else if ([...removedNodes].some(full)) paintBar();
})).observe(document.body, { childList: true });
applyTheme();
setupSnow();
darkQuery.addEventListener?.('change', () => { applyTheme(); render(); });

let lastPicked = null, lastTab = null, lastMoodSheet = false, lastComposing = false, lastToast = '', lastReactFor = null;
// The opening heart goes as soon as the first real screen is ready.
setTimeout(() => hideSplash(), 6000);   // never stuck on the heart, whatever happens
function hideSplash() {
  const sp = document.getElementById('splash');
  if (!sp || sp.dataset.going) return;
  sp.dataset.going = '1';
  // Never cut off mid-pop or mid-beat: a beat is the first 40% of each heartbeat and the rest is still, so go
  // right away while it's still, or as soon as this beat ends. Then a quick cross-fade: the heart swells and
  // fades while the page fades in underneath (it doesn't move, so what's pinned to the screen starts in its place).
  const hb = sp.querySelector('.splash-heart')?.getAnimations?.().find((a) => a.animationName === 'heartbeat');
  let wait = 0;
  if (hb) {
    const { delay, duration } = hb.effect.getTiming(), t = (hb.currentTime ?? 0) - delay;
    wait = t < 0 ? -t : Math.max(0, duration * .4 - (t % duration));
  }
  setTimeout(() => {
    sp.classList.add('out');
    app.classList.add('app-in');
    setTimeout(() => { sp.remove(); app.classList.remove('app-in'); }, 550);
  }, wait);
}
// While a pull to refresh is falling into the reload, nothing redraws, so the heart never stutters.
let leaving = false;
// A redraw (a besito, a toast) rebuilds the mood box, which would start its weather and moves over.
// Note where each looping animation was, by name and order, and carry on from there afterwards.
// One-off animations (a kiss's squish, a tap's move) aren't carried, so they still play when they start.
// Every character blinks on its own clock: each gets a different pace and starting point, picked by its
// place on the page, so a redraw gives it the same rhythm again and no two ever blink together for long.
const BLINK_PACE = [4.1, 5.3, 6.7, 4.7, 5.9, 7.3, 4.4, 6.2, 5.0, 6.9];
function staggerBlinks(root) {
  root.querySelectorAll('.ch-eyes').forEach((e, i) => {
    const pace = BLINK_PACE[i % BLINK_PACE.length];
    e.style.animationDuration = `${pace}s`;
    e.style.animationDelay = `${-(((i * .618) % 1) * pace).toFixed(2)}s`;   // golden-ratio steps spread the starts evenly
  });
}
// The Home panel and her speech bubble above it.
const homeAnims = () => state.tab === 'diary' ? [...app.querySelectorAll('.panel, .piropo')].flatMap((el) => el.getAnimations?.({ subtree: true }) || []) : [];
function animClock() {
  const anims = homeAnims();
  if (!anims.length) return null;
  const seen = {}, out = {};
  for (const a of anims) {
    const n = a.animationName, t = a.effect?.getTiming?.();
    if (!n || !t || t.iterations !== Infinity) continue;
    seen[n] = (seen[n] || 0) + 1; out[`${n}#${seen[n]}`] = a.currentTime;
  }
  return out;
}
function animResume(clock) {
  if (!clock) return;
  const seen = {};
  for (const a of homeAnims()) {
    const n = a.animationName;
    if (!n || a.effect?.getTiming?.().iterations !== Infinity) continue;
    seen[n] = (seen[n] || 0) + 1;
    const t = clock[`${n}#${seen[n]}`];
    if (t != null) a.currentTime = t;
  }
}
let lastDateSeg = null, lastDateHi = null;
let lastViewKey = '';
// A redraw swaps the besito button for a new one, and a tap that's halfway through on the old one is lost. So
// while a finger is on it, redraws wait until it lifts (never longer than a moment).
let kissHeld = false, kissHeldT = 0, renderWaits = false;
const letKissGo = () => { kissHeld = false; if (renderWaits) { renderWaits = false; render(); } };
app.addEventListener('pointerdown', (ev) => {
  if (!ev.target.closest?.('.t-kiss')) return;
  kissHeld = true; clearTimeout(kissHeldT); kissHeldT = setTimeout(letKissGo, 700);
});
for (const up of ['pointerup', 'pointercancel']) window.addEventListener(up, () => { if (kissHeld) { clearTimeout(kissHeldT); kissHeldT = setTimeout(letKissGo, 30); } });
// Carries a one-off animation across a redraw: it picks up where it was instead of playing again.
const playedFor = (at) => `animation-delay:${Math.min(0, at - Date.now())}ms`;
let toastAt = 0, toastStays = false;   // toastStays: only the count changed, so the popup stays put
function render() {
  if (leaving) return;
  if (kissHeld) { renderWaits = true; return; }
  if (state.tab !== 'question') state.askPreview = null;   // Shuen's preview ends when he leaves the page
  hideSplash();
  if (!configured) return renderSetupNeeded();
  if (!state.user) return renderAuth();
  if (!state.profiles[state.user.id]) return renderName();

  // Leaving Been on puts the print back in the camera, ready to be tapped again.
  if (!(state.tab === 'plans' && (state.seg === 'been' || isWide()))) { state.camOpen = false; state.printStart = 0; }
  // Leaving the jar or the watch list closes any open list and puts the pick back.
  if (state.tab !== 'jar') { state.jarPick = null; state.editIdea = null; state.openLists.jar = false; }
  if (!(state.tab === 'plans' && (state.seg === 'watch' || isWide()))) { state.watchPick = null; state.shelfOpen = null; state.openLists.bucket = false; state.openLists.watched = false; }
  // Leaving Pizza clears what you'd started typing, and the box goes back to your best place.
  if (!(state.tab === 'plans' && (state.seg === 'pizza' || isWide()))) { state.pzDraft = null; state.pzPick = 0; }
  if (!(state.tab === 'plans' && (state.seg === 'books' || isWide()))) state.bkOpen = null;
  if (!(state.tab === 'plans' && (state.seg === 'bills' || isWide()))) state.billOpen = null;
  if (state.tab !== 'plans') app.querySelectorAll('[data-keep^="pz-"]').forEach((el) => { el.value = ''; });
  cu.sync();   // whose bed it is tonight, before anything is drawn
  const kept = captureInputs();
  const clock = animClock();
  // A redraw of the page you're already on (a tap, new data) doesn't replay the sections' rise-in, so nothing blinks.
  const viewKey = `${state.tab}/${state.tab === 'plans' && !isWide() ? state.seg : ''}`, calm = viewKey === lastViewKey || state.dtGlided; lastViewKey = viewKey; state.dtGlided = false;   // after a swipe the section is already on screen, so it doesn't fade in again
  const listTops = [...app.querySelectorAll('.moods-list')].map((l) => l.scrollTop);   // the open mood list keeps its place
  const boxTops = [...app.querySelectorAll('.plans-cols > section')].map((l) => l.scrollTop);   // so does each box of Our dates on iPad on its side
  const scrollY = window.scrollY;
  const dtPrev = { row: app.querySelector('.plans-cols')?.scrollLeft ?? null, strip: app.querySelector('.dtabs')?.scrollLeft ?? null, seg: lastDateSeg };
  const views = { diary: diaryView, loved: lovedView, jar: jarView, question: questionView, plans: plansView, me: meView, pages: pagesView, games: gamesView, draw: drawView, moods: moodsView, ruleta: ruletaView, viajes: vj.page, ciclo: cy.page, conoces: qz.page };
  if (state.message && state.message !== lastToast && !(toastStays && lastToast)) toastAt = Date.now();
  app.innerHTML = `
    <main class="view view-${state.tab} ${state.tab === 'plans' && state.seg === 'watch' && !isWide() ? 'view-pop' : ''} ${state.tab !== lastTab && lastTab ? 'enter' : ''} ${calm ? 'calm' : ''}">
      ${state.message ? `<div class="toast ${cardNow() ? 'toast-card' : 'toast-slim'} ${Date.now() - toastAt < 350 ? 'enter' : ''}" style="${playedFor(toastAt)}" ${cardNow()?.go ? `data-action="go" data-go="${esc(cardNow().go)}"` : 'data-action="dismiss"'}>${cardNow() ? sentCard(cardNow()) : slimCard(state.message)}</div>` : ''}
      ${views[state.tab]()}
    </main>
    ${state.composing || state.moodSheet ? '' : nav()}
    ${state.composing ? composeSheet() : ''}
    ${state.moodSheet ? moodSheet() : ''}
    ${state.reactFor ? reactBar() : ''}`;
  document.body.classList.toggle('locked', !!(state.composing || state.moodSheet));
  document.documentElement.classList.toggle('moods-fit', state.tab === 'moods');
  document.documentElement.classList.toggle('dates-fit', state.tab === 'plans' && isWide());   // so does Our dates on iPad on its side   // Our moods fits the screen: no scrolling
  lastTab = state.tab; lastMoodSheet = !!state.moodSheet; lastComposing = !!state.composing;
  hereShown = partnerHere && !!app.querySelector('.here-now');   // redraws (a besito, a toast) don't pop it in again
  // a redraw puts them straight where they belong, without replaying the glide
  const qcs = app.querySelectorAll('.q-corners .qc');
  qcs.forEach((q) => q.classList.add('still')); duckCorners(true);
  requestAnimationFrame(() => requestAnimationFrame(() => qcs.forEach((q) => q.classList.remove('still'))));
  packChips(); popFit(); jarFit();
  lastPicked = (state.tab === 'jar' ? state.jarPick : state.watchPick) || null;   // a picked card pops up once, not on every redraw (e.g. deleting from the list)
  lastReactFor = state.reactFor?.id || null; lastCustomReact = !!state.customReact;   // the react popup pops in once, not again on every redraw
  lastToast = state.message;   // the popup slides in once, not again on every redraw (that made it blink)
  restoreInputs(kept);
  staggerBlinks(app);
  animResume(clock);
  app.querySelectorAll('.moods-list').forEach((l, i) => { if (listTops[i]) l.scrollTop = listTops[i]; });
  fitAll();
  window.scrollTo(0, scrollY);
  if (state.tab === 'plans') { billFeed(); setupDateTabs(dtPrev); lastDateSeg = state.seg; } else { lastDateSeg = null; dtEnds = null; }
  app.querySelectorAll('.plans-cols > section').forEach((l, i) => { if (boxTops[i]) l.scrollTop = boxTops[i]; });
  feedMason(); feedBars(); alignTop(); layoutLove(); noBounce();
  // Page changed: first work out whether she's on this page too (and send her off if not), and only then
  // move her to this page's spot, so she never pops in on a page she isn't on.
  hereMoved(); placeHere(); vj.mount(); cy.mount(); qz.mount();
  cu.mount(); setupFog(app); keepFace(app); placeAsk(app); depFit(); depFlap();
  if (app.querySelector('.panel-top.mz-pair')) findSecret('matching');
  // A redraw can remove the box you were typing in without a focusout, so check again.
  if (!document.activeElement?.matches('input, textarea') && document.body.classList.contains('typing')) { document.body.classList.remove('typing'); fitScreen(); }
  if (boxUp && !document.activeElement?.matches('input, textarea')) { boxUp = false; keyboardGone(); }
  if (state.moodSheet) unhint();
  glassSoon(); sawSoon();
  // preventScroll: iOS otherwise nudges the page to show the box, and the sheet jumps up and down as it settles
  if (state.composing && !kept.focus) app.querySelector('#entry-body')?.focus({ preventScroll: true });
}

// iPad How to love: the character stands on the very bottom of the screen, and the little thought dots
// rise from the top of its head toward the bubbles, small near the head and bigger near the thoughts.
// iPad How to love, iPhone style: the big character on one side, and on the other the add bar across the top
// with the cards in tidy columns below it. When they don't all fit, the next ones are a tap of "More" away.
function layoutCards(pad, box, field, F, add, cards) {
  // The character's body sits exactly against the screen edge (measured on the biggest shape, her body,
  // not the glasses' arms), and in case it would still cover the cards it slides further off the side.
  const ch = pad.querySelector('.love-char');
  if (ch) {
    ch.style.left = ''; ch.style.right = ''; ch.style.width = '';
    const body = [...ch.querySelectorAll('svg path')].map((n) => n.getBoundingClientRect()).sort((x, y) => y.width * y.height - x.width * x.height)[0];
    if (body?.width) {
      const leftSide = pad.classList.contains('love-cloud');
      let shift = leftSide ? -body.left : innerWidth - body.right;
      // keep a little clear of the cards
      const over = leftSide ? body.right + shift - (F.left - 12) : (F.right + 12) - (body.left + shift);
      if (over > 0) {
        // too big for the space beside the cards: shrink her so all of her face still shows, then sit flush again
        ch.style.width = ch.getBoundingClientRect().width * (body.width - over) / body.width + 'px';
        const b2 = [...ch.querySelectorAll('svg path')].map((n) => n.getBoundingClientRect()).sort((x, y) => y.width * y.height - x.width * x.height)[0];
        shift = leftSide ? -b2.left : innerWidth - b2.right;
      }
      // Moved with left/right, not translate: the tap animations (hop, shake, sigh) use translate and would
      // otherwise snap her back to where she started for as long as they play.
      const cs = getComputedStyle(ch);
      if (leftSide) ch.style.left = `${(parseFloat(cs.left) || 0) + shift}px`;
      else ch.style.right = `${(parseFloat(cs.right) || 0) - shift}px`;
    }
  }
  const W = F.width - (sideways() ? 0 : 20), H = F.height, GAP = 9;   // upright: room on the right for the scroll bar
  // Upright iPad: one column down the side, like the pages on Home; sideways: as many as fit (3 on most iPads)
  const n = sideways() ? Math.max(1, Math.floor((W + GAP) / (210 + GAP))) : 1, colW = (W - GAP * (n - 1)) / n;
  // upright: the scroll bar runs down the side away from the character (left of the cards when she's on the right)
  const X0 = !sideways() && pad.classList.contains('love-arch') ? 20 : 0;
  if (add) { add.style.left = `${X0}px`; add.style.top = '0px'; add.style.width = `${W}px`; }   // same ends as the columns
  const top0 = add ? add.offsetHeight + 20 : 0, bottom = Infinity;   // one long list you scroll
  const pages = [];
  let tops = null;
  cards.forEach((el) => {
    el.style.width = `${colW}px`;
    const h = el.offsetHeight;
    if (!tops) { tops = Array(n).fill(top0); pages.push([]); }
    let c = tops.indexOf(Math.min(...tops));
    if (tops[c] + h > bottom && tops[c] > top0) { tops = Array(n).fill(top0); pages.push([]); c = 0; }
    el.style.left = `${X0 + c * (colW + GAP)}px`; el.style.top = `${tops[c]}px`;
    el.dataset.page = pages.length - 1; pages[pages.length - 1].push(el);
    tops[c] += h + GAP;
  });
  field.querySelector('.lv-end')?.remove();
  field.insertAdjacentHTML('beforeend', `<i class="lv-end" style="top:${Math.max(...(tops || [top0])) + 24}px"></i>`);   // room to scroll to the last card
  state.lovePage = Math.min(state.lovePage || 0, Math.max(0, pages.length - 1));
  const cur = state.lovePage;
  cards.forEach((el) => {
    const p = +el.dataset.page;
    el.classList.toggle('off-page', p !== cur);
    el.style.setProperty('--away', `${(p - cur) * 60}px`);
  });
  const more = pad.querySelector('.lv-pages');
  if (more) {
    more.dataset.n = pages.length;
    more.innerHTML = pages.length > 1 ? `<button class="lv-next" data-action="love-more">${cur === pages.length - 1 ? 'Back to the start' : `More (${cur + 1}/${pages.length})`} ${icon('back')}</button>` : '';
    more.style.left = `${F.right - box.left}px`; more.style.top = `${F.bottom - box.top - 46}px`;
  }
}
function layoutLove() {
  const pad = document.querySelector('.love-pad');
  if (!pad) return;
  const top = pad.getBoundingClientRect().top + scrollY;
  pad.style.height = `${Math.max(innerHeight - top, isPhoneWide() ? 220 : 420)}px`;
  const box = pad.getBoundingClientRect(), head = pad.querySelector('.love-char path')?.getBoundingClientRect();
  const field = pad.querySelector('.love-thought');
  if (!head || !field) return;
  const left = pad.classList.contains('love-cloud');   // the cloud stands left and thinks to the right
  // Upright iPad: the thoughts float above the head; sideways: beside it.
  field.style.bottom = sideways() ? '' : `${Math.round(box.bottom - head.top + 40)}px`;
  const F = field.getBoundingClientRect(), W = F.width, H = F.height;
  // Keep clear of the character's head (in field coordinates), with a little room
  const headBox = { x: head.left - F.left - 20, y: head.top - F.top - 30, w: head.width + 40, h: 9999 };
  const add = field.querySelector('.lv-add');
  const bubbles = [...field.querySelectorAll('.thing[data-id]')];
  if (pad.classList.contains('love-cards')) {
    // The list runs all the way down to the bottom of the screen (the cards scroll out under its edge).
    field.style.bottom = '';
    field.style.bottom = `${Math.min(0, Math.round(pad.getBoundingClientRect().bottom - innerHeight))}px`;
    return layoutCards(pad, box, field, field.getBoundingClientRect(), add, bubbles);
  }
  // Odd shapes: each thought gets its own width (from its id, so it keeps it), some wide and flat,
  // some tall and narrow, so together they fill the space more like a jumble of thoughts.
  bubbles.forEach((el) => {
    const r = rng(`${el.dataset.id}w`)(), len = el.querySelector('p')?.textContent.length || 10;
    const base = len < 16 ? 160 : len < 40 ? 200 : 236;
    el.style.width = `${Math.round(Math.max(184, Math.min(W * .42, base * (.85 + r * .6))))}px`;
  });
  // Each thought gets its own puffy cloud drawn to fit it.
  for (const el of [add, ...bubbles].filter(Boolean)) {
    const w = el.offsetWidth, h = el.offsetHeight, key = `${w}x${h}`;
    if (el.dataset.cloud === key) continue;
    el.dataset.cloud = key;
    el.querySelector(':scope > .cloud-bg')?.remove();
    el.insertAdjacentHTML('afterbegin', cloudSvg(w, h, el.dataset.id || 'add-bubble'));
  }
  // The add bar floats in the biggest thought, up top and towards the middle, with room above for its puffs.
  let addBox = null;
  if (add) {
    // Same spot on screen for both of you: centred, or as close as fits beside the character (the two sides mirror).
    const edge = left ? F.left : innerWidth - F.right;
    const sx = Math.max(innerWidth / 2 - add.offsetWidth / 2, edge + 26);
    const ax = Math.max(8, Math.min(W - add.offsetWidth - 8, sx - F.left));
    let ay = 30;
    add.style.left = `${ax}px`; add.style.top = `${ay}px`;
    // Some clouds puff out further than others: nudge it down so its top never gets cut off.
    const puffTop = add.querySelector('.cloud-bg path')?.getBoundingClientRect().top;
    if (puffTop != null && puffTop < F.top + 6) { ay += Math.ceil(F.top + 6 - puffTop); add.style.top = `${ay}px`; }
    addBox = { x: ax, y: ay, w: add.offsetWidth, h: add.offsetHeight + 26 };   // a little extra room under it
  }
  // Thoughts are laid out in pages that each fit the space (no scrolling): when one is full the next starts,
  // and you swipe or tap the dots to move between them.
  const gapX = 40, gapY = 40;   // room between clouds
  // A little "more thoughts…" cloud keeps its own corner at the bottom (on the side away from the character).
  const MW = 214, MH = 56;
  const moreBox = bubbles.length > 3 ? { x: left ? W - MW - 20 : 20, y: H - MH - 8, w: MW, h: MH } : null;
  let placed = [];
  const hit = (r) => placed.some((o) => r.x < o.x + o.w + gapX && r.x + r.w + gapX > o.x && r.y < o.y + o.h + gapY && r.y + r.h + gapY > o.y);
  const pages = [[]];
  bubbles.forEach((el) => {
    const id = el.dataset.id, w = el.offsetWidth, h = Math.min(el.offsetHeight, H - 60);
    const find = () => {
      // Scatter: aim each thought at its own spot across the space (from its id, so it stays put),
      // and take the free place nearest the top there.
      const rnd = rng(id);
      const gx = rnd() * (W - w);
      let best = null;
      for (let i = 0; i < 2400; i++) {
        const c = { x: 28 + rnd() * Math.max(1, W - w - 56), y: 24 + rnd() * Math.max(1, H - h - 48), w, h };
        if (hit(c)) continue;
        const d = c.y + Math.abs(c.x - gx) * .15;
        if (!best || d < best.d) best = { ...c, d };
      }
      return best;
    };
    // First page with room for it, else a new page
    let r = null, pg = 0;
    for (; pg < pages.length && !r; pg++) { placed = [headBox, addBox, moreBox, ...pages[pg]].filter(Boolean); r = find(); }
    pg--;
    if (!r) { pages.push([]); pg = pages.length - 1; placed = [headBox, addBox, moreBox].filter(Boolean); r = find(); }
    r = r || { x: 28, y: (addBox ? addBox.y + addBox.h + gapY : 24), w, h };
    el.style.left = `${r.x}px`; el.style.top = `${r.y}px`;
    el.dataset.page = pg; pages[pg].push(r);
  });
  state.lovePage = Math.min(state.lovePage || 0, pages.length - 1);
  const cur = state.lovePage;
  bubbles.forEach((el) => {
    const p = +el.dataset.page;
    el.classList.toggle('off-page', p !== cur);
    el.style.setProperty('--away', `${(p - cur) * 60}px`);
  });
  // Instead of dots: tap the "more thoughts…" cloud and these drift off while the next ones float in.
  const dotsBox = pad.querySelector('.lv-pages');
  if (dotsBox) {
    const more = pages.length > 1 && moreBox;
    dotsBox.innerHTML = more ? `<button class="lv-more" data-action="love-more" aria-label="Show more thoughts">${cloudSvg(MW - 24, MH - 18, 'more-thoughts')}<span>${cur === pages.length - 1 ? 'back to the start…' : 'more thoughts…'}</span></button>` : '';
    dotsBox.dataset.n = pages.length;
    if (more) { dotsBox.style.left = `${F.left - box.left + moreBox.x}px`; dotsBox.style.top = `${F.top - box.top + moreBox.y}px`; }
  }
  const onPage = [addBox, ...pages[cur]].filter(Boolean);
  // Thought dots rise from the top of the head, small near it and bigger toward the closest thought.
  const hx = head.left + head.width * (left ? .74 : .26) - box.left, hy = head.top + head.height * .06 - box.top;
  const near = (pages[cur].length ? pages[cur] : onPage).map((p) => ({ x: p.x + F.left - box.left + (left ? 0 : p.w), y: p.y + F.top - box.top - field.scrollTop + p.h }))
    .sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0];
  if (!near) return;
  const tx = near.x + (left ? 24 : -24), ty = near.y - 12;
  [[.22, 16], [.46, 24], [.7, 34]].forEach(([f, d], i) => {
    const dot = pad.querySelector(`.d${i + 1}`);
    dot.style.cssText = `width:${d}px;height:${d * .82}px;left:${hx + (tx - hx) * f - d / 2}px;top:${hy + (ty - hy) * f - d / 2}px`;
    if (!dot.firstChild) dot.innerHTML = cloudSvg(d, d * .82, `dot${i}`, true);
  });
}
// Swipe the thoughts sideways to move between pages of them.
let loveSwipe = null;
document.addEventListener('pointerdown', (ev) => { if (ev.target.closest?.('.love-thought') && !ev.target.closest('input, button')) loveSwipe = { x: ev.clientX, y: ev.clientY }; });
document.addEventListener('pointerup', (ev) => {
  const s0 = loveSwipe; loveSwipe = null;
  if (!s0) return;
  const dx = ev.clientX - s0.x, dy = ev.clientY - s0.y;
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
  const n = +(document.querySelector('.lv-pages')?.dataset.n || 1);
  if (n < 2) return;
  state.lovePage = Math.max(0, Math.min(n - 1, (state.lovePage || 0) + (dx < 0 ? 1 : -1)));
  layoutLove();
});
// A well-mixed random sequence from a string, so ids that differ by one letter still land far apart.
function rng(str) {
  let h = 1779033703;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => {
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// A puffy cloud outline around a w × h box. Every thought gets its own: how many puffs, how big, how round
// or boxy the cloud is all come from its id. The puffs sit on a rounded-rectangle path just outside the box,
// so the corners (and the writing in them) are always inside the cloud. `small` is for the thought dots.
function cloudSvg(w, h, seed, small) {
  const rnd = rng(seed);
  const m = small ? 4 : 22;
  const W = w + m * 2, H = h + m * 2, cx = W / 2, cy = H / 2;
  const pad = small ? -w * .08 : 6 + rnd() * 6;                 // how far outside the box the puffs sit
  const a = w / 2 + pad, b = h / 2 + pad;
  const k = small ? 1 : .32 + rnd() * .3;                        // squareness: lower = boxier, so corners stay covered
  const spacing = small ? 0 : 22 + rnd() * 16;                   // puff size
  const count = small ? 5 : Math.max(7, Math.round((2 * (a + b)) / spacing));
  // Walk round the rounded shape and drop puffs at even-ish distances along it (not even angles,
  // which bunch them up at the corners and leave one huge puff along each side).
  const ring = [], N = 240;
  for (let i = 0; i <= N; i++) {
    const t = i / N * Math.PI * 2, c = Math.cos(t), s2 = Math.sin(t);
    ring.push([cx + a * Math.sign(c) * Math.abs(c) ** k, cy + b * Math.sign(s2) * Math.abs(s2) ** k]);
  }
  const len = [0];
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
  const total = len[N];
  const steps = Array.from({ length: count }, () => .75 + rnd() * .5), sum = steps.reduce((x, y) => x + y, 0);
  const pts = [];
  let at = rnd() * total / count, j = 0;
  for (const st of steps) {
    while (j < N && len[j + 1] < at) j++;
    pts.push(ring[Math.min(j, N)]);
    at += st / sum * total;
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], ch = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const rad = ch * (.6 + rnd() * .2);
    d += `A${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  });
  return `<svg class="cloud-bg" viewBox="0 0 ${W} ${H}" style="left:${-m}px;top:${-m}px;width:${W}px;height:${H}px" aria-hidden="true"><path d="${d}Z"/></svg>`;
}
addEventListener('resize', () => requestAnimationFrame(layoutLove));

// A date button: a calendar chip with the real date input laid invisibly over it,
// so tapping it opens the iPhone date picker and the chip shows what you chose.
const chipText = (v) => (v ? new Date(v + 'T12:00').toLocaleDateString([], { day: 'numeric', month: 'short' }) : 'Date');
function dateChip(keep, limits, value) {
  return `<label class="date-chip ${value ? 'set' : ''}">${icon('calendar')}<span>${chipText(value)}</span>
    <input name="date" type="date" data-keep="${keep}" ${limits} ${value ? `value="${value}"` : ''} required aria-label="Date"></label>`;
}
const syncDateChip = (el) => {
  const chip = el.closest('.date-chip');
  if (!chip) return;
  chip.classList.toggle('set', !!el.value);
  chip.querySelector('span').textContent = chipText(el.value);
};
// These boxes grow to fit everything you type. In an idea or a reply, Enter saves or sends instead of adding a new line.
const GROWS = '.idea-edit textarea, .entry-edit textarea, .line-form textarea, .answer textarea, .cy-note textarea';
function fitText(ta) {
  if (!ta.offsetWidth) return;
  const row = ta.parentElement;
  row.style.minHeight = `${row.offsetHeight}px`;   // hold the space while measuring, so nothing around it scrolls or jumps
  ta.style.height = 'auto';
  ta.style.height = `${ta.scrollHeight + ta.offsetHeight - ta.clientHeight}px`;   // the text and its padding, plus the border
  row.style.minHeight = '';
}
const fitAll = () => app.querySelectorAll(GROWS).forEach(fitText);
document.addEventListener('input', (ev) => {
  const ta = ev.target;
  if (!ta.matches?.(GROWS)) return;
  const was = ta.offsetHeight;
  fitText(ta);
  if (ta.offsetHeight === was) return;
  if (ta.closest('.feed-box')) { feedMason(); feedBars(); }   // iPad's two columns make room for the taller card
  // Writing at the end of a box that just grew: keep its bottom edge in its list, and above the keyboard.
  if (ta.offsetHeight < was || ta.selectionEnd !== ta.value.length) return;
  const below = (edge) => Math.max(0, ta.getBoundingClientRect().bottom + 16 - edge);
  for (let el = ta.parentElement; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) el.scrollTop += below(el.getBoundingClientRect().bottom);
  }
  const vv = window.visualViewport, over = below(vv ? vv.offsetTop + vv.height : innerHeight);
  if (over) window.scrollBy(0, over);
});
// Lines wrap differently once the screen turns or the font arrives, so measure again.
addEventListener('resize', () => requestAnimationFrame(fitAll));
document.fonts?.ready.then(fitAll);
// Pizza form: the open box redraws as you type, so the lid and toppings change with every letter (only the box, so typing isn't interrupted).
document.addEventListener('input', (ev) => {
  const f = ev.target.closest?.('form[data-form="pizza"]'); if (!f || ev.target.type === 'date') return;
  state.pzDraft = { name: f.elements.title.value, ordered: f.elements.ordered.value };
  const box = app.querySelector('.pz-open'); if (!box) return;
  const ranked = pizzaRanked(), open = ranked.find((p) => p.id === state.pzOpen) || ranked[0], draft = pzDraftPizza();
  box.outerHTML = draft ? pizzaBox(draft) : pizzaBox(open, open && open === ranked[0]);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.target.matches?.('.idea-edit textarea, .line-form textarea')) { ev.preventDefault(); ev.target.form.requestSubmit(); }
});
// Date jar: pin the jar picture to the height it had with the list shut, so opening the list
// only adds the list below it instead of stretching the picture and reshuffling the shapes.
// iPad landscape date jar: the list of ideas beside the jar (and its scroll bar) ends level with the jar's
// rounded bottom, not at the bottom of the screen.
function jarFit() {
  const l = app.querySelector('.pad-wide .jar-page .jar-list'), body = app.querySelector('.pad-wide .jar-art > path');
  if (!l || !body) return;
  l.style.marginBottom = '';
  const gap = Math.max(0, Math.round(l.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom));
  l.style.marginBottom = `${gap}px`;
}
function pinJar() {
  const page = document.querySelector('.jar-page');
  if (!page || isWide() || page.querySelector('.jar-list[open]')) return;
  state.jarH = page.offsetHeight; page.style.setProperty('--jar-h', `${state.jarH}px`);
}
document.addEventListener('click', (ev) => { if (ev.target.closest?.('.jar-list > summary')) pinJar(); }, true);
addEventListener('resize', () => requestAnimationFrame(pinJar));
// Remember which lists are open, so editing one doesn't snap it shut.
document.addEventListener('toggle', (ev) => {
  const d = ev.target;
  if (d?.dataset?.open) state.openLists[d.dataset.open] = d.open;
  requestAnimationFrame(() => { feedMason(); feedBars(); noBounce(); });
}, true);
// iPad upright Home: Today's things sit in two columns, packed tight like a pinboard (newest at the top left,
// then across), so a drawing is half as big. Each thing spans as many 2px grid rows as it is tall.
function feedMason() {
  // the open Yesterday first, since its height feeds into the outer list
  [...app.querySelectorAll('.pad:not(.pad-wide) .home-grid .feed-box, .pad:not(.pad-wide) .home-grid .feed-box > .day-fold[open] > .fold-body')].reverse().forEach((box) => {
    const span = (el) => {
      el.style.gridRowEnd = '';
      const cs = getComputedStyle(el), h = el.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
      el.style.gridRowEnd = `span ${Math.max(1, Math.ceil(h / 2))}`;
    };
    const kids = [...box.children].filter((el) => !el.classList.contains('tl-line'));
    kids.forEach((el) => { el.classList.remove('tl-l', 'tl-r', 'tl-first'); el.style.removeProperty('--zig'); });
    kids.forEach(span);
    // Time runs in a zigzag down a line in the middle: the right column starts a little lower, so the newest
    // thing is top left, the next one top right just under it, then back to the left, and so on.
    const things = kids.filter((el) => getComputedStyle(el).gridColumnEnd !== '-1' && !el.matches('.day, .month-h, .day-fold, .older-btn, .empty, summary'));
    const mid = box.getBoundingClientRect().left + box.clientWidth / 2;
    let right = null;
    for (const el of things) { el.classList.add(el.getBoundingClientRect().left > mid - 4 ? 'tl-r' : 'tl-l'); if (!right && el.classList.contains('tl-r')) right = el; }
    if (right) { right.classList.add('tl-first'); right.style.setProperty('--zig', '46px'); span(right); things.forEach((el) => el.classList.remove('tl-l', 'tl-r')); for (const el of things) el.classList.add(el.getBoundingClientRect().left > mid - 4 ? 'tl-r' : 'tl-l'); }
    let line = box.querySelector(':scope > .tl-line');
    if (things.length < 2) { line?.remove(); return; }
    if (!line) { line = document.createElement('i'); line.className = 'tl-line'; box.append(line); }
    const top = box.getBoundingClientRect().top - box.scrollTop;
    const ys = things.map((el) => el.getBoundingClientRect());
    line.style.top = `${Math.min(...ys.map((r) => r.top)) - top + 18}px`;
    line.style.height = `${Math.max(0, Math.max(...ys.map((r) => r.top)) - Math.min(...ys.map((r) => r.top)))}px`;
    const t0 = Math.min(...ys.map((r) => r.top));
    line.innerHTML = ys.map((r, i) => `<b class="${things[i].classList.contains('tl-r') ? 'r' : 'l'}" style="top:${r.top - t0}px"></b>`).join('');
  });
}
app.addEventListener('load', (e) => { if (e.target.closest?.('.home-grid .feed-box')) requestAnimationFrame(feedMason); }, true);
document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.closest?.('.date-chip')) return syncDateChip(el);
  if (el.name !== 'open_on') return;
  const chip = el.closest('.seal-chip');
  chip?.classList.toggle('set', !!el.value);
  const label = chip?.querySelector('span');
  if (label) label.textContent = el.value ? `Opens ${new Date(el.value + 'T12:00').toLocaleDateString([], { day: 'numeric', month: 'short' })}` : 'Seal until';
});

// A short message that floats at the top and goes away by itself.
let flashTimer;
// Easter egg: 3 quick taps on the logo opens the web swing game
let logoTaps = [];
function logoTapped() {
  const now = Date.now();
  logoTaps = [...logoTaps.filter((t) => now - t < 1000), now];
  if (logoTaps.length < 3) return false;
  logoTaps = [];
  return true;
}

// Secrets: little hidden things to discover. Finding one pops up a note, and Settings lists them all.
// Add a new one here when a new hidden feature goes in, then call findSecret(key) where it happens.
const SECRETS = [
  { key: 'annoyed', name: 'Getting on their nerves', how: 'Tap a character over and over until their eyes go flat.' },
  { key: 'cross', name: 'Properly cross', how: 'Keep tapping until they go red in the face.' },
  { key: 'calm', name: 'Deep breaths', how: 'Leave a grumpy character alone and watch them sigh it off.' },
  { key: 'swipe', name: 'Quick reply', how: 'Swipe a page to the right to reply to it.' },
  { key: 'hold', name: 'Hold that thought', how: 'Press and hold a page to react to it.' },
  { key: 'game', name: 'Swing time', how: 'Tap the logo three times quickly for a secret game.' },
  { key: 'together', name: 'Together at last', how: 'Be on the app at the same time as each other.' },
  { key: 'hands', name: 'Dame la mano', how: 'When you’re both here, press and hold the character peeking in, and keep holding together.' },
  { key: 'matching', name: 'Two of a kind', how: 'Pick the same mood as each other on the same day.' },
  { key: 'bothcross', name: 'Double trouble', how: 'When you match moods, tap both characters at once, one finger on each.' },
  { key: 'carehold', name: 'Hold me', how: 'When she asks for a hug or a snack, press and hold her to send it.' },
  { key: 'glass', name: 'Nose on the glass', how: 'Miss them? Press and hold your own character in My mood until it sticks.' },
  { key: 'snug', name: 'Closer', how: 'When you’re both in bed on Home, tap the two of you.' },
  { key: 'moodpie', name: 'Mood pie', how: 'On the mood screen, look where your character is looking.' },
];
const localSecretsKey = () => `us-secrets-${state.user?.id}`;
function secretsFound() {
  let local = [];
  try { local = JSON.parse(localStorage.getItem(localSecretsKey()) || '[]'); } catch {}
  return new Set([...(state.profiles[state.user?.id]?.secrets || []), ...local].filter((k) => SECRETS.some((x) => x.key === k)));
}
// Save to the account (so it follows you to other devices) and to this device (in case that fails).
function saveSecrets(found) {
  const list = [...found, ...sawPages()];
  try { localStorage.setItem(localSecretsKey(), JSON.stringify(list)); } catch {}
  const me = state.profiles[state.user.id];
  if (me) me.secrets = list;
  sb.from('profiles').update({ secrets: list }).eq('id', state.user.id).then(() => {}, () => {});
}
// Anything found on this device before the account could store it gets copied up once.
// Some secrets leave a trace in what you've already done (a reaction, a reply, a Tired check-in),
// so those count as found even from before secrets existed.
function syncSecrets() {
  const me = state.profiles[state.user?.id], uid = state.user?.id;
  if (!me) return;
  const found = secretsFound(), before = found.size;
  if (Object.values(state.reactions).flat().some((r) => r.author === uid)) found.add('hold');
  if (Object.values(state.replies).flat().some((r) => r.author === uid)) found.add('swipe');
  if (found.size > before || ('secrets' in me && [...found, ...sawPages()].some((k) => !me.secrets.includes(k)))) saveSecrets(found);
}
// ── Seen: a small "Seen" under your own pages once your partner has had them open on screen ──
// The pages you've seen are kept on your profile beside your secrets, as page:<id>, so your partner's app can read them.
const SAW = 'page:', SAW_MAX = 100;   // only their newest pages are kept, so the list never grows without end
const sawLocal = new Set();
function sawPages(more = []) {
  let local = [];
  try { local = JSON.parse(localStorage.getItem(localSecretsKey()) || '[]'); } catch {}
  const all = new Set([...(state.profiles[state.user?.id]?.secrets || []), ...local, ...sawLocal, ...more]);
  return state.entries.filter((e) => !isMe(e.author)).slice(0, SAW_MAX).map((e) => SAW + e.id).filter((k) => all.has(k));
}
// A reaction or a reply means it was seen too, which covers pages from before this was here.
const seenByPartner = (id) => {
  const her = partnerId();
  return !!her && ((state.profiles[her].secrets || []).includes(SAW + id)
    || [...(state.reactions[id] || []), ...(state.replies[id] || [])].some((x) => x.author === her));
};
// A page counts once it has stayed still on screen for a moment, with nothing covering it.
let sawTimer = 0;
function sawSoon(wait = 1200) { if (!sawTimer) sawTimer = setTimeout(sawNow, wait); }
function sawNow() {
  sawTimer = 0;
  if (document.hidden || !state.user || state.composing || state.moodSheet) return;
  const have = new Set(sawPages());
  let added = false, covered = false;
  for (const el of app.querySelectorAll('article.card[data-entry]')) {
    const e = state.entries.find((x) => x.id === el.dataset.entry);
    if (!e || isMe(e.author) || have.has(SAW + e.id)) continue;
    const b = el.getBoundingClientRect(), top = Math.max(b.top, 0), end = Math.min(b.bottom, innerHeight), x = b.left + b.width / 2;
    if (!b.width || x < 0 || x > innerWidth || end - top < Math.min(b.height * .5, innerHeight * .35)) continue;
    if (!el.contains(document.elementFromPoint(x, (top + end) / 2))) { covered = true; continue; }
    sawLocal.add(SAW + e.id); added = true;
  }
  if (added) saveSaw();
  if (covered) sawSoon(2500);
}
// Reads your profile again first, so your phone and iPad don't undo each other.
async function saveSaw() {
  const uid = state.user.id;
  try {
    const { data } = await sb.from('profiles').select('id,secrets').eq('id', uid);
    const fresh = data?.find((x) => x.id === uid)?.secrets;
    if (!fresh || state.user?.id !== uid) return;
    if (state.profiles[uid]) state.profiles[uid].secrets = [...new Set([...fresh, ...secretsFound(), ...sawPages(fresh)])];
    saveSecrets(secretsFound());
  } catch {}
}
addEventListener('scroll', () => { clearTimeout(sawTimer); sawTimer = 0; sawSoon(); }, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) sawSoon(); });

function findSecret(key) {
  if (!state.user) return;
  const found = secretsFound();
  if (found.has(key) || !SECRETS.some((x) => x.key === key)) return;
  found.add(key);
  saveSecrets(found);
  const s = SECRETS.find((x) => x.key === key);
  // Wait for any message at the top to finish first, so the two don't stack.
  const show = () => {
    if (document.querySelector('.toast')) return setTimeout(show, 600);
    document.querySelector('.secret-pop')?.remove();
    const pop = document.createElement('button');
    pop.className = 'secret-pop';
    pop.innerHTML = `<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0 -10C0 -3 3 0 10 0C3 0 0 3 0 10C0 3 -3 0 -10 0C-3 0 0 -3 0 -10Z" fill="#F2CF63"/></svg>
      <span><b>Secret found!</b><small>${esc(s.name)} · ${found.size} of ${SECRETS.length}</small></span>`;
    pop.addEventListener('click', () => { pop.remove(); state.tab = 'me'; history.replaceState(null, '', '#me'); render(); window.scrollTo(0, 0); });
    document.body.appendChild(pop);
    navigator.vibrate?.([10, 60, 10]);
    setTimeout(() => { pop.classList.add('out'); setTimeout(() => pop.remove(), 400); }, 3200);
  };
  setTimeout(show, 250);
}

// The emoji is the one it gets under Today, or when you send one. Moods have none: her face shows the mood.
// Something you sent: the same card with your own face, saying what went.
const iSent = (title, line, emo) => ({ from: state.user.id, title, line, emo, art: 'sent' });
// The card belongs to its own message only, so an error or "Saved" that comes after one never shows the old card.
const cardNow = () => (state.card?.msg === state.message ? state.card : null);
function sentCard({ from, title, line, art, emo, mood }) {
  const kind = kindOf(from);
  return `<span class="tc-face tc-${kind}">${character(kind, mood || (art === 'besito' ? 'loved' : art ? 'happy' : 'neutral'))}</span>
    <span class="tc-text ${emo === '✉️' ? 'tc-note' : ''}"><b>${esc(title || nameOf(from))}</b><span>${esc(line)}</span></span>
    ${emo ? `<span class="tc-emo">${esc(emo)}</span>` : ''}`;
}
// Everything else (saved, finished, hints, errors): the same card without a face, so it's shorter. An emoji at the end of the words goes on the right.
function slimCard(msg) {
  const [, words, emo] = msg.match(/^(.*?)\s*(\p{Extended_Pictographic}\uFE0F?)?$/su);
  return `<span class="tc-text"><b>${esc(words)}</b></span>${emo ? `<span class="tc-emo">${emo}</span>` : ''}`;
}
// card: something one of you sent ({ from, line, emo, … }) shows with a face; everything else is the short card.
function flash(msg, stays = false, card = null) {
  state.message = msg; state.card = card && { ...card, msg }; toastStays = stays; render();
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { if (state.message === msg) { state.message = ''; render(); } }, card?.line.length > 60 ? 6000 : card?.go ? 4000 : 2600);   // a card you can tap waits a little longer, and so does a long note
}

// A besito: one heart flies from the button into her cloud, and she blushes.
// A few tiny hearts and sparkles burst off the top of a tapped character.
// On iPad's How to love the big character stands low in a tall box, so find the top of its actual head.
function headTop(el) {
  const sv = el.matches('.love-char') && el.querySelector('svg.ch');
  if (!sv) return null;
  const b = sv.getBoundingClientRect(), cloud = sv.classList.contains('ch-cloud');
  const s = Math.min(b.width, b.height) / 200, ox = b.left + (b.width - 200 * s) / 2, oy = b.top + (b.height - 200 * s) / 2;
  return { x: ox + 100 * s, y: oy + (cloud ? 80 : 42) * s, w: (cloud ? 150 : 124) * s };
}
function popHearts(el, count = 3) {
  // Use only the part of the character you can see (some are cropped by their box).
  const r = el.getBoundingClientRect();
  const box = (el.closest('.panel, .go, .tiles button, .mood-sheet') || el).getBoundingClientRect();
  const left = Math.max(r.left, box.left), right = Math.min(r.right, box.right), top = Math.max(r.top, box.top);
  let cx = (left + right) / 2, cy = el.matches('.ms-char') ? r.top + r.height * .22 : top + 34;
  const hp = headTop(el); if (hp) [cx, cy] = [hp.x, hp.y - 6];
  const bits = [['#FF5FA2', -34, -54, 16], ['#F2CF63', 4, -70, 12], ['#F98DCB', 36, -50, 14]].slice(0, count);
  bits.forEach(([c, dx, dy, size], i) => {
    const h = document.createElement('div');
    h.className = 'kiss';
    h.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size}px`;
    h.innerHTML = i === 1
      ? `<svg viewBox="-10 -10 20 20"><path d="M0 -10C0 -3 3 0 10 0C3 0 0 3 0 10C0 3 -3 0 -10 0C-3 0 0 -3 0 -10Z" fill="${c}"/></svg>`
      : `<svg viewBox="0 0 24 24"><path fill="${c}" d="${HEART_D}"/></svg>`;
    document.body.appendChild(h);
    const mv = (x, y, sc) => `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${sc})`;
    h.animate([
      { transform: mv(0, 0, .2), opacity: 0 },
      { transform: mv(dx * .6, dy * .6, 1.2), opacity: 1, offset: .4 },
      { transform: mv(dx, dy, .8), opacity: 0 },
    ], { duration: 700, delay: i * 60, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }).onfinish = () => h.remove();
  });
}
// Too many taps in a row: the eyes go flat, then grumpy, then cross, until you leave them alone for a bit.
// Each character keeps its own count; a pause of a few seconds and they calm down again.
const annoy = new Map();
const ANNOY_AT = [6, 10, 15];   // the tap that tips each step: unimpressed, grumpy, cross
function annoyLevel(ch) {
  const kind = ch.querySelector('.ch')?.className.baseVal?.match(/ch-(\w+)/)?.[1] || ch.className.match(/being-(\w+)/)?.[1] || 'cloud';
  const key = `${kind}:${ch.classList[0]}`;
  const a = annoy.get(key) || { taps: 0 };
  a.taps++;
  const level = ANNOY_AT.filter((n) => a.taps >= n).length;
  const eyes = [...ch.querySelectorAll('.ch-eyes')];
  if (level && a.level !== level) {
    eyes.forEach((g) => {
      // Coming from their usual face: a full quick blink (the round eyes close, then open as half-closed lids),
      // then the brows come in. Taps during the blink just change where it ends up.
      g._target = level;
      if (g._closing) return;
      if (g.dataset.calm == null) {
        g.dataset.calm = g.innerHTML; g._face = { t: 1, shut: 1 };
        g._closing = g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }], { duration: 90, easing: 'ease-in', fill: 'forwards' });
        g._closing.onfinish = () => {
          g.innerHTML = annoyFace(kind, 1, 1);   // eyes shut, so dropping the squash shows a closed line, not the round eyes
          g._closing.cancel(); g._closing = null;
          morphFace(g, kind, { t: g._target, shut: 0 }, 380);
        };
        return;
      }
      morphFace(g, kind, { t: level, shut: 0 }, 380);
    });
    if (level >= 2) navigator.vibrate?.(level === 3 ? [20, 40, 20] : 15);
  }
  if (level >= 1) findSecret('annoyed');
  if (level === 3) findSecret('cross');
  a.level = level;
  clearTimeout(a.timer);
  // Left alone for a few seconds, they slowly let it go: the brows relax and lift away and the red fades,
  // then a soft blink from the half-closed lids brings their usual face back, with a little sigh.
  // (The lids never slide up or down across the eye, which read as a line sweeping over it.)
  a.timer = setTimeout(() => {
    if (!a.level) { annoy.delete(key); return; }
    a.level = 0; a.taps = ANNOY_AT[0] - 1;   // still a touch touchy: one more tap and the lids drop again
    const live = eyes.filter((g) => g.isConnected && g.dataset.calm != null);
    if (!live.length) { annoy.delete(key); return; }
    // As the brows lift away the lids blink straight into their usual face (no pause on the flat lids).
    live.forEach((g) => morphFace(g, kind, { t: 1, shut: 0 }, 500 + 300 * Math.max(0, (g._face?.t || 1) - 1), () => setTimeout(() =>
      !a.level && g.dataset.calm != null && !g._closing && morphFace(g, kind, { t: 1, shut: 1 }, 150, () => {
        // Eyes shut: the usual face goes in and opens, the way the idle blink opens, with no fading layers on top.
        g.innerHTML = g.dataset.calm;
        g.animate([{ transform: 'scaleY(.1)' }, { transform: 'scaleY(1.03)', offset: .8 }, { transform: 'scaleY(1)' }], { duration: 380, easing: 'ease-out' });
        delete g.dataset.calm; g._face = null;
        if (g === live[0]) {
          annoy.delete(key);
          findSecret('calm');
          if (ch.isConnected) {
            ch.classList.remove('boing', 'giggle', 'huff', 'shake', 'cross'); void ch.offsetWidth; ch.classList.add('sigh');
            ch.addEventListener('animationend', () => ch.classList.remove('sigh'), { once: true });
          }
        }
      }), 60)));
  }, level ? 3000 : 2500);
  annoy.set(key, a);
  return level;
}
// Glide a face from where it is now to a new expression, every frame, so features move rather than swap.
function morphFace(g, kind, to, ms, done) {
  cancelAnimationFrame(g._raf);
  const from = { ...(g._face || { t: 0, shut: 0 }) }, t0 = performance.now();
  const ease = (x) => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const step = (now) => {
    if (!g.isConnected) return;
    const k = ease(Math.min(1, (now - t0) / ms));
    g._face = { t: from.t + (to.t - from.t) * k, shut: from.shut + (to.shut - from.shut) * k };
    g.innerHTML = annoyFace(kind, g._face.t, g._face.shut);
    if (k < 1) g._raf = requestAnimationFrame(step); else done?.();
  };
  g._raf = requestAnimationFrame(step);
}
// A little grey huff (grumpy) or a red cross mark (cross) pops off the top of the character.
function popAnnoyed(el, level) {
  const r = el.getBoundingClientRect();
  const box = (el.closest('.panel, .go, .tiles button, .mood-sheet') || el).getBoundingClientRect();
  const left = Math.max(r.left, box.left), right = Math.min(r.right, box.right), top = Math.max(r.top, box.top);
  let cx = (left + right) / 2 + (right - left) * .22, cy = el.matches('.ms-char') ? r.top + r.height * .22 : top + 30;
  const hp = headTop(el); if (hp) [cx, cy] = [hp.x + hp.w * .22, hp.y - 4];
  const h = document.createElement('div');
  h.className = 'kiss';
  const size = level === 3 ? 30 : 26;
  h.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size}px`;
  h.innerHTML = level === 3
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="#E0482F" stroke-width="2.8" stroke-linecap="round"><path d="M9 3 C9 7 7 9 3 9"/><path d="M15 3 C15 7 17 9 21 9"/><path d="M9 21 C9 17 7 15 3 15"/><path d="M15 21 C15 17 17 15 21 15"/></svg>`
    : `<svg viewBox="0 0 30 24"><circle cx="9" cy="15" r="6" fill="#CFCAC4"/><circle cx="18" cy="10" r="7" fill="#DDD8D2"/><circle cx="24" cy="17" r="4.5" fill="#CFCAC4"/></svg>`;
  document.body.appendChild(h);
  const mv = (x, y, sc, rot = 0) => `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${sc}) rotate(${rot}deg)`;
  h.animate(level === 3 ? [
    { transform: mv(0, 0, .2), opacity: 0 },
    { transform: mv(6, -24, 1.35, 8), opacity: 1, offset: .3 },
    { transform: mv(6, -24, 1, -4), opacity: 1, offset: .55 },
    { transform: mv(8, -30, 1.1), opacity: 0 },
  ] : [
    { transform: mv(0, 0, .3), opacity: 0 },
    { transform: mv(14, -18, 1), opacity: .95, offset: .35 },
    { transform: mv(30, -34, 1.3), opacity: 0 },
  ], { duration: level === 3 ? 900 : 750, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => h.remove();
}
const charOf = (id) => app.querySelector(`.panel-top .panel-char[data-kind="${kindOf(id)}"]`) || app.querySelector('.panel-char');
function kissFly(from) {
  kissSentAt = Date.now();
  from.classList.remove('sent'); void from.offsetWidth; from.classList.add('sent');
  from.style.setProperty('--sent-delay', '0ms');
  clearTimeout(kissSentOff);
  kissSentOff = setTimeout(() => app.querySelector('.t-kiss')?.classList.remove('sent'), 1200);
  const target = charOf(partnerId());
  const r = from.getBoundingClientRect();
  const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
  let tx = sx, ty = sy - 260;
  if (target) { const t = target.getBoundingClientRect(); tx = t.left + t.width * .42; ty = t.top + t.height * .66; }
  const h = document.createElement('div');
  h.className = 'kiss';
  h.style.cssText = `left:${sx}px;top:${sy}px`;
  h.innerHTML = `<svg viewBox="0 0 24 24"><path fill="#FF5FA2" d="${HEART_D}"/></svg>`;
  document.body.appendChild(h);
  navigator.vibrate?.(15);
  const dx = tx - sx, dy = ty - sy;
  const mv = (x, y, s, rot = 0) => `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${s}) rotate(${rot}deg)`;
  const anim = h.animate([
    { transform: mv(0, 0, .3), opacity: 0 },
    { transform: mv(0, -14, 1.35), opacity: 1, offset: .22 },
    { transform: mv(dx * .45, dy * .55 - 50, 1.1, -14), opacity: 1, offset: .62 },
    { transform: mv(dx, dy, .35, 6), opacity: .3 },
  ], { duration: 950, easing: 'cubic-bezier(.35,.6,.35,1)' });
  anim.onfinish = () => {
    h.remove();
    if (!target) return;
    // Several in a row: each one gives her a new squish from whatever shape she's in, and she keeps blushing
    // until a moment after the last one lands.
    const ch = state.kissed && app.querySelector('.panel-char.kissed');
    kissFrom = ch ? getComputedStyle(ch).transform : ''; kissAt = Date.now();
    if (ch) { ch.classList.remove('kissed'); void ch.offsetWidth; ch.style.cssText = kissStyle(); ch.classList.add('kissed'); }
    else { state.kissed = true; render(); }
    clearTimeout(kissOff);
    kissOff = setTimeout(() => { state.kissed = false; render(); }, 1800);
  };
}
// A hand-drawn heart: wobbly black line with pink printed slightly off it.
const DOODLE_HEART = `<svg class="doodle-heart" viewBox="0 0 48 44" aria-hidden="true"><defs><filter id="dh"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
  <g filter="url(#dh)"><path d="M26 41 C14 33 5 25 6 15 C7 8 12 4 18 5 C22 6 24 9 25 12 C27 8 30 5 35 5 C41 5 45 10 44 17 C43 27 34 34 26 41 Z" fill="#F98DCB" transform="translate(2 2)"/>
  <path d="M24 39 C12 31 3 23 4 13 C5 6 10 2 16 3 C20 4 22 7 23 10 C25 6 28 3 33 3 C39 3 43 8 42 15 C41 25 32 32 24 39 Z M21 9 C23 13 24 16 23 18" fill="none" stroke="#1E1E1E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
const HEART_D = 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z';

// Little hearts that float up from whatever was tapped.
function floatHearts(from) {
  const r = from.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'hearts';
  const colors = ['#F98DCB', '#FF5FA2', '#E0482F', '#F98DCB', '#FFB3DB'];
  for (let i = 0; i < 12; i++) {
    const h = document.createElement('span');
    const size = 14 + Math.random() * 18;
    h.style.cssText = `left:${r.left + r.width / 2 + (Math.random() - .5) * r.width * .6}px;top:${r.top + r.height / 2}px;width:${size}px;height:${size}px;` +
      `--dx:${(Math.random() - .5) * 120}px;--rise:${160 + Math.random() * 200}px;--r:${(Math.random() - .5) * 50}deg;animation-delay:${i * 45}ms;color:${colors[i % colors.length]}`;
    h.innerHTML = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 20.5C9 18.4 3.5 14.6 3.5 9.2 3.5 6.4 5.6 4.3 8.1 4.3c1.8 0 3.3 1.6 3.9 4.6.6-3 2.1-4.6 3.9-4.6 2.5 0 4.6 2.1 4.6 4.9 0 5.4-5.5 9.2-8.5 11.3z"/></svg>';
    layer.appendChild(h);
  }
  document.body.appendChild(layer);
  navigator.vibrate?.(20);
  setTimeout(() => layer.remove(), 2200);
}

// ── people, characters, moods ───────────────────────────────────
function personIndex(id) {
  const email = (id && id === state.user?.id ? state.user.email : '') || '';
  const byEmail = PEOPLE.findIndex((p) => p.email.toLowerCase() === email.toLowerCase());
  if (byEmail >= 0) return byEmail;
  const name = (state.profiles[id]?.name || '').toLowerCase();
  const i = PEOPLE.findIndex((p) => p.name.toLowerCase() === name);
  return i >= 0 ? i : (isMe(id) ? 0 : 1);
}
const kindOf = (id) => PEOPLE[personIndex(id)]?.character || (personIndex(id) ? 'cloud' : 'arch');
const colorOf = (id) => COLORS[kindOf(id)];
const todayMood = (id) => state.moods.find((m) => m.user_id === id && m.day === dateKey())?.mood || null;
const charFor = (id, mood = todayMood(id)) => id ? character(kindOf(id), mood, { label: nameOf(id) }) : character(otherPerson().character, mood || 'none', { label: otherPerson().name });
const mini = (id, mood) => `<span class="mini" style="--c:${colorOf(id)}">${charFor(id, mood)}</span>`;

function nav() {
  if (vj.on()) return vj.nav();   // away together: the trip has its own dock
  const b = (id, ic, lbl, also = false) => `<button class="nav-b ${state.tab === id || also ? 'on' : ''}" data-action="tab" data-tab="${id}">${icon(ic)}<span>${lbl}</span></button>`;
  return `
    <nav class="nav">
      ${b('diary', 'home', 'Home', state.tab === 'loved' || state.tab === 'pages' || state.tab === 'games' || state.tab === 'moods' || state.tab === 'ruleta' || state.tab === 'viajes' || state.tab === 'ciclo' || state.tab === 'conoces')}${b('jar', 'jar', 'Date jar')}
      <button class="nav-b nav-plus" data-action="compose">${icon('pen')}<span>Write</span></button>
      ${b('question', 'question', 'Question')}${b('plans', 'cheers', 'Dates')}
    </nav>`;
}
const overdueCount = () => state.reminders.filter((r) => !r.done && r.due_at && new Date(r.due_at) < Date.now() && (!r.assignee || isMe(r.assignee))).length;

const headline = (text) => `<h1 class="hl">${text}</h1>`;
const tag = (text) => `<span class="tag">${text}</span>`;
const sec = (title, note = '', cls = '') => `<div class="sec ${cls}"><h2>${title}</h2>${note ? `<span>${note}</span>` : ''}</div>`;
const label = (who) => esc(isMe(who) ? 'You' : nameOf(who));
const addedBy = (who) => esc(isMe(who) ? 'you' : nameOf(who));
const hhmm = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
const daysUntil = (ts) => Math.max(0, Math.ceil((new Date(ts) - Date.now()) / 86400000));
const isSealed = (e) => e.open_at && new Date(e.open_at) > Date.now();
// close: pages you open from Home (like How to love) get an X back to Home where the settings button usually sits.
const topbar = (close = false) => `
  <header class="top">
    <button class="logo" data-action="tab" data-tab="diary" aria-label="${esc(APP_NAME)}">${mark()}</button>
    ${close ? `<button class="menu" data-action="tab" data-tab="diary" aria-label="Close">${icon('close')}</button>`
    : state.tab === 'me'
      ? `<button class="menu on" data-action="tab" data-tab="diary" aria-label="Close settings">${icon('close')}</button>`
      : `<button class="menu" data-action="tab" data-tab="me" aria-label="Settings">${icon('gear')}</button>`}
  </header>`;

function streak() {
  const days = new Set(state.entries.map((e) => dateKey(new Date(e.created_at))));
  let n = 0, d = new Date();
  if (!days.has(dateKey(d))) d = new Date(Date.now() - 86400000);
  while (days.has(dateKey(d))) { n++; d = new Date(d.getTime() - 86400000); }
  return n;
}

// Countdowns ──────────────────────
const cdDate = (c) => { const [y, m, d] = c.date.split('-').map(Number); return new Date(y, m - 1, d); };
const cdDays = (c) => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((cdDate(c) - t) / 86400000); };
const upcomingCountdowns = () => state.countdowns.filter((c) => cdDays(c) >= 0).sort((a, b) => cdDays(a) - cdDays(b));
const shortDay = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'short' });
function countdownCard(c, i, removable = true) {
  const n = cdDays(c);
  return `
    <div class="cd ${i === 0 ? 'first' : ''}">
      ${tag(cdDate(c).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }))}
      <b>${n === 0 ? 'Today' : n}</b>
      <span>${n === 0 ? '' : n === 1 ? 'day to ' : 'days to '}${esc(c.title)}</span>
      ${removable ? `<button class="x" data-action="delete-cd" data-id="${c.id}" aria-label="Delete">${icon('close')}</button>` : ''}
    </div>`;
}

// Today ───────────────────────────
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Buenas noches,' : h < 12 ? 'Buenos días,' : h < 20 ? 'Buenas tardes,' : 'Buenas noches,';
}
// A little piropo under the greeting, a new one each day.
const PIROPOS = [
  ['Hola, mi cielo', 'Hi, my love.'],
  ['Me gustas mucho, bebé', 'I like you so much, bebé.'],
  ['Hola, mi corazón', 'Hi, my heart.'],
  ['¡Qué ganas de besarte!', 'I really want to kiss you!'],
  ['Ya quiero verte', 'I already want to see you.'],
  ['Estoy loca por ti', 'I’m crazy about you.'],
  ['Me encantas, bebé', 'I’m crazy about you, bebé.'],
  ['Pienso en ti, bebé', 'I’m thinking of you, bebé.'],
  ['¿Un besito, bebé?', 'A little kiss, bebé?'],
  ['Eres preciosa', 'You’re beautiful.'],
  ['Te quiero mucho, bebé', 'I love you so much, bebé.'],
  ['Mi persona favorita', 'My favourite person.'],
  ['Te extraño, bebé', 'I miss you, bebé.'],
  ['Eres mi lugar feliz', 'You’re my happy place.'],
  ['¿Ya te dije que te amo?', 'Did I tell you I love you yet?'],
  ['Contigo, siempre', 'With you, always.'],
  ['Te como a besos', 'I’ll smother you in kisses.'],
  ['Eres mi solecito', 'You’re my little sunshine.'],
  ['Mi media naranja', 'My other half.'],
  ['¿Abrazo de oso?', 'Bear hug?'],
  ['Me haces sonreír', 'You make me smile.'],
  ['Hoy te quiero más', 'I love you more today.'],
  ['Te echo de menos', 'I miss you.'],
  ['Te quiero, mi amor', 'I love you, my love.'],
];
function piropo() {
  if (cu.box()) return '';   // in bed for the night (Cucharita)
  // Two of you together fill the box, so the bubble steps aside for the day.
  const p = partnerId(), her = p && todayMood(p);
  if (her && her === todayMood(state.user.id) && SCENE_MOODS.includes(her)) return '';
  if (her === 'sad' || her === 'grumpy' || her === 'hungry') return '';   // her own bubble asks for a hug or a snack instead
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const [es, en] = PIROPOS[day % PIROPOS.length];
  return `<p class="piropo"><span lang="es" title="${en}">${es}</span></p>`;
}
// The box on Home takes on their mood: its weather, how they move, a prop or two.
// When you're both in the same mood, it shows the two of you together instead.
function moodBox(p) {
  const her = p && todayMood(p), mine = todayMood(state.user.id);
  if (!her || !SCENE_MOODS.includes(her)) return { cls: '', back: '', front: '', pair: false, mood: her };
  const pair = her === mine && !!pairScene(her);
  const sc = pair ? pairScene(her) : scene(her);
  return { cls: `mz mz-${her} mz-k-${kindOf(p)} ${pair ? `mz-pair ${sc.cls}` : `mz-idle-${her}`}`, back: sc.back, front: sc.front, pair, mood: her };
}
const kissStyle = () => `${playedFor(kissAt)};${kissFrom && kissFrom !== 'none' ? `--kiss-from:${kissFrom}` : ''}`;
function moodChars(p) {
  const kissed = state.kissed ? 'kissed' : '', ks = state.kissed ? `style="${kissStyle()}"` : '';
  const her = p && todayMood(p), mine = todayMood(state.user.id);
  if (!p || !her || !SCENE_MOODS.includes(her)) return `<span class="panel-char ${kissed}" ${ks} data-action="poke" role="button" aria-label="Poke ${esc(nameOf(p))}">${charFor(p, state.kissed ? 'loved' : undefined)}</span>`;
  if (her === mine && pairScene(her)) {
    const sc = pairScene(her), ids = [state.user.id, p].sort((a, b) => (kindOf(a) === 'arch' ? -1 : 1) - (kindOf(b) === 'arch' ? -1 : 1));
    return ids.map((id, i) => `<span class="panel-char mz-${i ? 'b' : 'a'} ${id === p ? kissed : ''}" ${id === p ? ks : ''} data-action="poke" data-kind="${kindOf(id)}" data-mood="${her}" role="button" aria-label="Poke ${esc(nameOf(id))}">${id === p && state.kissed ? dressed(kindOf(id), her, 'loved', nameOf(id)) : sc.face(kindOf(id), nameOf(id))}</span>`).join('');
  }
  return `<span class="panel-char ${kissed}" ${ks} data-action="poke" data-kind="${kindOf(p)}" data-mood="${her}" role="button" aria-label="Poke ${esc(nameOf(p))}">${dressed(kindOf(p), her, state.kissed ? 'loved' : her, nameOf(p))}</span>`;
}
// Sad gets a hug, Grumpy gets a snack: on those days her speech bubble asks for one, in place of the piropo.
let careHintUntil = 0, careHintT = 0;   // a tap on her bubble shows how to send it, for a moment
function careAsk(p) {
  const her = p && todayMood(p), type = her === 'sad' ? 'hug' : her === 'grumpy' || her === 'hungry' ? 'snack' : '';
  if (!type) return '';
  const hint = Date.now() < careHintUntil;   // just tapped: the bubble says how
  return `<p class="mz-ask ${hint ? 'mz-hinting' : ''}" data-action="care-hint" data-care="${type}" data-kind="${kindOf(p)}" aria-label="Press and hold ${esc(nameOf(p))} to send a ${type}">${hint ? (type === 'hug' ? '¡Abrázame!' : 'Mantén pulsado 🍪') : type === 'hug' ? '¿Un abrazo?' : '¿Un snack?'}</p>`;   // her asking; holding her sends it
}
// The heart for the big day, in the same chunky marker as the numbers: one thick stroke (gone over twice at a
// slight offset, like a chisel tip), blobby edges, and the end running a little past where it started.
// The scribble that colours it in: quick back-and-forth marker strokes, top to bottom, kept inside the outline
const MH_FILL = 'M15 20 L108 27.4 L11 34.4 L103 41.6 L10 48.2 L105 55.5 L16 61.6 L105 68.2 L16 74.4 L103 80.5 L10 87.9 L108 94.7 L13 100.8 L104 106.9';
const MH_D = 'M57 100 C42 88 19 72 16 49 C13 30 23 18 37 19 C49 20 56 30 58 41 C62 28 71 18 84 18 C99 19 107 32 104 49 C100 70 78 87 62 99 C59 101 56 103 53 106';
function markerHeart(cls, label = '') {
  return `<svg class="${cls}" viewBox="0 0 120 112" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
    <defs><filter id="mh-ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="5"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
    <clipPath id="mh-in"><path d="${MH_D} Z"/></clipPath></defs>
    <g filter="url(#mh-ink)" transform="rotate(-6 60 56)"><path class="mh-fill" pathLength="1" clip-path="url(#mh-in)" d="${MH_FILL}"/><path pathLength="1" d="${MH_D}"/><path class="mh-2" pathLength="1" transform="translate(3 -3)" d="${MH_D}"/></g></svg>`;
}
// Confetti that flutters down at scattered spots, speeds and sways (seeded, so it doesn't jump on every redraw).
function confetti(seed, count = 18) {
  return `<i class="confetti" aria-hidden="true">${Array.from({ length: count }, (_, k) => {
    const r = (m, salt) => seeded(`${seed}${k}${salt}`, m);
    return `<i style="--x:${r(96, 'x') + 2}%;--d:${(2.6 + r(22, 'd') / 10).toFixed(1)}s;--dl:-${(r(50, 'l') / 10).toFixed(1)}s;--sx:${r(28, 's') - 14}px;--rot:${r(2, 'r') ? '' : '-'}${360 + r(360, 'a')}deg"></i>`;
  }).join('')}</i>`;
}
// The big countdown number, written by hand: each digit sits at its own little tilt and height, like it was
// scribbled on. On the day itself there's no number, just a heart drawn in marker.
const SCRAWL = [[-7, 2], [5, -5], [-3, 4], [6, -2]];
function scrawl(n) {
  if (n === 0) return markerHeart('scrawl-heart', 'Today');
  return String(n).split('').map((d, k) => `<i style="rotate:${SCRAWL[k % 4][0]}deg;translate:0 ${SCRAWL[k % 4][1]}px">${d}</i>`).join('');
}
// Home countdowns: a boarding pass under a little airport gate sign, to go with the departures board on Our dates.
// The two of you sit in the corner of the pass, a step closer each day; the tear-off stub holds the days in the
// marker numbers, over a barcode. Gate, seats and flight are made up from the countdown, so they never change.
function homeCountdown(c, i) {
  const n = cdDays(c), me = state.user.id, p = partnerId();
  const start = new Date(c.created_at || Date.now()); start.setHours(0, 0, 0, 0);
  const total = Math.max(n, Math.round((cdDate(c) - start) / 86400000));
  const near = total > 0 ? Math.min(1, Math.max(0, 1 - n / total)) : 1;
  const face = n === 0 ? 'loved' : n <= 3 ? 'excited' : 'happy';
  const gate = seeded(c.id, 38) + 2, seat = `${seeded(c.id + 's', 30) + 1}${'ABCDEF'[seeded(c.id + 'r', 6)]}`;
  const flight = `HK ${100 + seeded(c.id + 'f', 900)}`;
  // The route, like a real stub repeats it: you two always leave from Hong Kong, to a made-up airport code from the
  // countdown's name (its first word that isn't "trip", "to" and so on: Lisbon is LIS).
  const SKIP = new Set(['trip', 'to', 'a', 'the', 'date', 'night', 'our', 'go', 'visit', 'day', 'at', 'in', 'de', 'la', 'el']);
  const code = (c.title.split(/[^a-záéíóúñü]+/i).find((w) => w.length > 2 && !SKIP.has(w.toLowerCase())) || 'LOV').slice(0, 3).toUpperCase();
  const when = cdDate(c).toLocaleDateString([], { day: 'numeric', month: 'short' });
  // A barcode drawn by hand in marker: strokes of uneven weight and length, each leaning a little, under the days on a
  // full pass (two passes side by side don't have one).
  const marks = [];
  for (let k = 0, at = 4; at < 92; k++) { const w = 1.5 + seeded(c.id + 'hb' + k, 3); marks.push([at, w, 2 + seeded(c.id + 'ht' + k, 3), 21 - seeded(c.id + 'hd' + k, 3), seeded(c.id + 'hl' + k, 3) * .4 - .4]); at += w + 2 + seeded(c.id + 'hg' + k, 3); }
  const bars = marks.map(([a, w, t, d, l]) => `<path d="M${a.toFixed(1)} ${t}L${(a + l).toFixed(1)} ${d}" stroke-width="${w}"/>`).join('');
  return `<div class="tkw ${n === 0 ? 'tk-today' : ''}">
      <span class="tk-sign" aria-hidden="true"><i></i><i></i><span class="tk-board"><b>${gate}</b><span>${n === 0 ? 'Now boarding' : n === 1 ? 'Tomorrow' : `Departs ${when}`}</span><em>${n === 0 ? 'Boarding' : 'On time'}</em></span></span>
      <button class="tk" data-action="go" data-go="${c.trip ? 'viajes' : 'plans/coming'}" style="--near:${near.toFixed(3)}" aria-label="${esc(c.title)}, ${n === 0 ? 'today' : `${n} ${n === 1 ? 'day' : 'days'} to go`}">
        <span class="tk-main">
          <small class="tk-k">Boarding pass</small>
          <span class="tk-to ${c.title.length > 16 || c.title.split(/\s+/).some((w) => w.length > 8) ? 'tk-long' : ''}">${esc(c.title)}</span>
          <span class="tk-grid"><span class="tk-pax"><small>Passengers</small><b>${esc(nameOf(me))} & ${esc(nameOf(p))}</b></span>
            <span><small>Date</small><b>${when}</b></span><span><small>Gate</small><b>${gate}</b></span><span class="tk-seat"><small>Seats</small><b>${seat}</b></span><span class="tk-fl"><small>Flight</small><b>${flight}</b></span></span>
          <span class="tk-pic" aria-hidden="true"><span class="tk-ch tk-a">${charFor(me, face)}</span><span class="tk-ch tk-b">${charFor(p, face)}</span></span>
        </span>
        <span class="tk-stub"><span class="tk-route" aria-hidden="true"><b>HKG</b><svg viewBox="0 0 24 24"><path d="M2 13l8-1 5-8h2l-3 8 5-.5 2-2.5h1.5l-1 3.5 1 3.5H21l-2-2.5-5-.5 3 8h-2l-5-8-8-1z"/></svg><b>${esc(code)}</b></span><small>${n === 0 ? '¡Hoy!' : n === 1 ? 'day' : 'days'}</small><b class="scrawl scrawl-${String(n).length}">${scrawl(n)}</b><svg class="tk-bar" viewBox="0 0 96 24" aria-hidden="true">${bars}</svg></span>
      </button>
    </div>`;
}
function coverParts() {
  const me = state.user.id, p = partnerId();
  const myMood = moodOf(todayMood(me)), herMood = p ? moodOf(todayMood(p)) : null;
  const mz = moodBox(p);
  const cds = [...vj.cds(), ...upcomingCountdowns()].sort((a, b) => cdDays(a) - cdDays(b)).slice(0, isPad() ? 1 : 2);   // a booked trip counts down here too
  return {
    hl: headline(`${greeting()}${isPad() || isPhoneWide() ? ' ' : '<br>'}${esc(nameOf(me))}`),
    panel: `
    <section class="panel">
      ${cu.box() || `<div class="panel-top ${mz.cls}">
        <div class="mz-layer">${mz.back}</div>
        <p class="panel-name">${mz.pair ? 'In sync' : esc(nameOf(p))}${partnerHere ? `<span class="here-now ${hereShown ? 'still' : ''}" title="On the app right now"><i></i>Here now</span>` : ''}</p>
        <p class="panel-sub">${mz.pair ? (mz.mood === 'space' ? 'Both need space' : `Both ${herMood.label.toLowerCase()}`) : p ? (herMood ? (mz.mood === 'space' ? 'Needs a little space today' : `Feeling ${herMood.label.toLowerCase()} today`) : 'Hasn’t checked in yet') : 'Hasn’t joined yet'}</p>
        ${moodChars(p)}
        <div class="mz-layer mz-front">${mz.front}</div>
        ${careAsk(p)}${cu.moon()}
      </div>`}
      <div class="tiles tiles-2">
        <button class="t-kiss ${Date.now() - kissSentAt < 1200 ? 'sent' : ''}" style="--sent-delay:${Math.min(0, kissSentAt - Date.now())}ms" data-action="nudge">${icon('heart')}<span>Mándale un besito</span></button>
        <button class="t-mood" data-action="open-mood" data-mood="${todayMood(me) || ''}">
          <small>My mood</small><b>${myMood ? myMood.label : 'Tap to set'}</b>
          <span class="t-char">${charFor(me)}</span>${moodProp(todayMood(me))}
        </button>
      </div>
      ${p ? `<div class="note-strip"><form class="note-form" data-form="note">
        <input name="message" data-keep="note" placeholder="Escríbele una notita…" maxlength="200" autocomplete="off" enterkeyhint="send" required>
        <button type="button" class="btn note-draw" data-action="draw-note" aria-label="Draw ${esc(nameOf(p))} a little note">${icon('brush')}</button>
        <button class="btn" aria-label="Send to ${esc(nameOf(p))}'s phone">${icon('send')}</button>
      </form></div>` : ''}
    </section>`,
    nums: cds.length ? `${sec('Countdowns')}<div class="nums ${cds.length === 1 ? 'nums-1' : ''}">${cds.map((c, i) => homeCountdown(c, i)).join('')}</div>` : '',
  };
}
function cover() {
  const c = coverParts();
  return `${topbar()}${vj.peekBar()}${c.hl}${recapCard('rcard-phone')}${piropo()}${c.panel}${lovedTile()}${c.nums}${places()}${cy.tile()}${sec('Pages')}`;
}

// Links to every part of the app, so nothing is hidden behind a tab.
// Each mood gets its own tint and a little something floating by your head.
const MOOD_TINT = {
  neutral: '#ECE5D9', happy: '#F6E3A0', excited: '#F4C9A6', horny: '#FBC6E0', tired: '#E2DCF2',
  stressed: '#F3D3C3', sad: '#D6E2EC', grumpy: '#D9D3C8', space: '#DDE3CC', disconnected: '#DCE2E8', hungry: '#F6DDBF',
};
function moodProp(key) {
  const K = '#1E1E1E';
  const spark = (x, y, s, c) => `<path d="M${x} ${y - s}C${x} ${y - s * .3} ${x + s * .3} ${y} ${x + s} ${y}C${x + s * .3} ${y} ${x} ${y + s * .3} ${x} ${y + s}C${x} ${y + s * .3} ${x - s * .3} ${y} ${x - s} ${y}C${x - s * .3} ${y} ${x} ${y - s * .3} ${x} ${y - s}Z" fill="${c}"/>`;
  const heartAt = (x, y, s, c) => `<path d="${HEART_D}" fill="${c}" transform="translate(${x} ${y}) scale(${s / 24}) translate(-12 -12)"/>`;
  const drop = (x, y, s, c) => `<path d="M${x} ${y - s}C${x + s * .7} ${y - s * .1} ${x + s * .7} ${y + s * .7} ${x} ${y + s * .7}C${x - s * .7} ${y + s * .7} ${x - s * .7} ${y - s * .1} ${x} ${y - s}Z" fill="${c}"/>`;
  const art = {
    happy: spark(16, 26, 9, '#F2CF63') + spark(46, 12, 6, '#F98DCB'),
    excited: spark(12, 28, 10, '#F2CF63') + spark(44, 14, 8, '#F98DCB') + spark(54, 34, 5, '#8FA8BE'),
    horny: heartAt(18, 26, 20, '#FF5FA2') + heartAt(46, 12, 13, '#FF5FA2'),
    tired: `<text x="10" y="36" font-family="Figtree" font-weight="900" font-size="16" fill="${K}">z</text><text x="24" y="24" font-family="Figtree" font-weight="900" font-size="21" fill="${K}">z</text><text x="42" y="12" font-family="Figtree" font-weight="900" font-size="26" fill="${K}">z</text>`,
    stressed: drop(14, 22, 11, '#7FB2E5') + `<path d="M34 10 l6 6 -6 6 6 6" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    grumpy: `<path d="M8 30c-6 0-6-10 1-10 0-8 12-10 15-3 4-6 15-3 13 5 6 0 6 8 0 8z" fill="#6E6A63"/><path d="M28 32l-4 7h5l-3 7" stroke="#F2CF63" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    disconnected: `<path d="M10 22a28 28 0 0 1 40 0M17 29a18 18 0 0 1 26 0" stroke="#8FA8BE" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="37" r="3.5" fill="#8FA8BE"/><path d="M14 8l32 34" stroke="#E46A72" stroke-width="4.5" stroke-linecap="round"/>`,
    hungry: `<path d="M14 6v12a4 4 0 0 0 8 0V6M18 6v34" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M30 24h26c0 9-6 15-13 15s-13-6-13-15z" fill="#E46A72"/><path d="M34 20q3-5 6 0t6 0t6 0" stroke="#F4D98A" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    space: `<rect x="6" y="8" width="48" height="26" rx="13" fill="#fff"/><circle cx="20" cy="21" r="3" fill="${K}"/><circle cx="30" cy="21" r="3" fill="${K}"/><circle cx="40" cy="21" r="3" fill="${K}"/>`,
  }[key];
  if (!art) return '';
  const left = key === 'happy' ? `<svg class="t-prop t-prop-left" viewBox="0 0 60 48" aria-hidden="true">${spark(44, 24, 8, '#F98DCB') + spark(16, 12, 6, '#F2CF63')}</svg>` : '';
  return `<svg class="t-prop" viewBox="0 0 60 48" aria-hidden="true">${art}</svg>${left}`;
}
function lovedTile() {
  const p = partnerId();
  const loves = state.loveItems.filter((i) => i.for_user === (p || '')).length;
  return `
    <button class="go go-love go-love-${p ? kindOf(p) : otherPerson().character || 'cloud'}" data-action="tab" data-tab="loved">
      <span class="go-ic">${icon('heart')}</span>
      <span class="go-t">How to love ${esc(nameOf(p))}</span>
      <span class="go-n">${loves ? `${loves} thing${loves === 1 ? '' : 's'} on her list` : 'Start her list'}</span>
      <span class="go-char">${charFor(p, 'peekup')}</span>
    </button>`;
}
function places() {
  const ideas = state.ideas.filter((i) => !i.done_at).length;
  const been = state.ideas.filter((i) => i.done_at).length;
  const cds = upcomingCountdowns().length;
  const todayAsk = askFor(dateKey(), false), herYes = todayAsk && state.answers.some((a) => a.question_date === dateKey() && !isMe(a.author) && !isAsk(a));
  const answered = state.answers.some((a) => a.question_date === dateKey() && isMe(a.author) && !isAsk(a));
  const qNote = todayAsk && isMe(todayAsk.author) ? (herYes ? 'She said YES 💗' : 'Yours today 🤫') : answered ? 'Answered' : 'Waiting for you';
  const go = (cls, to, ic, title, note) => `
    <button class="go ${cls}" data-action="go" data-go="${to}">
      <span class="go-ic">${icon(ic)}</span>
      <span class="go-t">${title}</span><span class="go-n">${note}</span>
    </button>`;
  return `${sec('Jump to')}
    <div class="gos">
      ${go('go-q', 'question', 'question', 'Pregunta del día', qNote)}
      ${go('go-jar', 'jar', 'jar', 'Frasco de citas', `${ideas} idea${ideas === 1 ? '' : 's'}${isPad() && !isWide() ? '' : ' inside'}`)}
      ${go('go-cd', 'plans/coming', 'calendar', 'Cuenta regresiva', cds ? `${cds} coming up` : 'Add one')}
      ${go('go-been', 'plans/been', 'pin', 'Nuestras citas', `${been} so far`)}
      ${go('go-watch', 'plans/watch', 'tv', 'Por ver', `${state.watch.filter((w) => !w.watched_at).length} to watch`)}
      ${go('go-games', 'games', 'dice', 'Juegos', GAMES.some((g) => g.turn?.()) ? 'It’s your turn' : GAMES.length ? `${GAMES.length} game${GAMES.length === 1 ? '' : 's'} to play` : 'Coming soon')}
    </div>`;
}

function dayHeader(day) {
  const rel = day === dateKey() ? 'Today' : day === dateKey(new Date(Date.now() - 86400000)) ? 'Yesterday' : '';
  const [y, m, dd] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, dd);
  return `<div class="day"><h2>${rel || dt.toLocaleDateString([], { weekday: 'long' })}</h2>${tag(shortDay(dt))}</div>`;
}

// Pages and besitos, newest first, each tagged with its day.
function feedItems() {
  return [
    ...state.entries.map((e) => ({ kind: 'entry', at: e.created_at, e })),
    ...state.nudges.filter((n) => n.message !== NIGHT.UP).map((n) => ({ kind: 'nudge', at: n.created_at, n })),
    ...state.doodles.filter((d) => d.kind !== 'game').map((d) => ({ kind: 'doodle', at: d.created_at, d })),
    ...activityItems(),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).map((it) => ({ ...it, day: dateKey(new Date(it.at)) }));
}
// Everything that sends a notification also shows under Today, as a small line you can tap to go to it.
function activityItems() {
  // Only hers, like the notifications you get (yours you already know about).
  const act = (who, at, text, go, what = '', emo = '', grp = text, many = null) => (who && at && !isMe(who) ? [{ kind: 'act', at, who, text, go, what, emo, grp, many }] : []);
  const flat = (g) => Object.values(g || {}).flat();
  const herId = (forId) => Object.keys(state.profiles || {}).find((id) => id !== forId);
  const onMine = (entryId) => isMe((state.entries || []).find((e) => e.id === entryId)?.author);
  return [
    ...flat(state.replies).flatMap((r) => act(r.author, r.created_at, onMine(r.entry_id) ? 'replied to your page' : 'replied to a page', `page/${r.entry_id}`, r.body, '💬', 'reply', (n) => `sent you ${n} replies`)),
    ...flat(state.reactions).flatMap((r) => act(r.author, r.created_at, `reacted ${esc(r.emoji || '')} to a page`, 'diary', '', '', 'react', (n) => `reacted to ${n} pages`)),
    ...(state.answers || []).filter((a) => !isAsk(a)).flatMap((a) => act(a.author, a.created_at, a.body === ASK_YES && askFor(a.question_date) ? 'said YES 💗' : 'answered the question of the day', 'question')),
    ...(state.moods || []).flatMap((m) => act(m.user_id, m.updated_at, `is feeling ${esc((moodOf(m.mood)?.label || 'something').toLowerCase())} today`, 'diary')),
    ...(state.loveItems || []).filter((l) => l.last_done_at).flatMap((l) => act(herId(l.for_user), l.last_done_at, 'did something from How to love', 'loved', l.title, '💗', 'love', (n) => `did ${n} things from How to love`)),
    ...(state.countdowns || []).flatMap((c) => act(c.created_by, c.created_at, 'added a countdown', 'plans/coming', c.title, '🗓️', 'count', (n) => `added ${n} countdowns`)),
    ...(state.ideas || []).flatMap((i) => (i.done_at && new Date(i.done_at) < new Date(i.created_at)
      ? act(i.added_by, i.created_at, 'added a date you’ve been on', 'plans/been', i.title, '📸', 'been', (n) => `added ${n} dates you’ve been on`)
      : act(i.added_by, i.created_at, 'dropped a date idea in the jar', 'jar', i.title, '🫙', 'jar', (n) => `dropped ${n} date ideas in the jar`))),
    ...(state.watch || []).flatMap((w) => act(w.added_by, w.created_at, 'added to the watch list', 'plans/watch', w.title, '🍿', 'watch', (n) => `added ${n} things to the watch list`)),
    ...(state.pizza || []).flatMap((z) => act(z.added_by, z.created_at, `gave a pizza place ${z.slices} ${z.slices === 1 ? 'slice' : 'slices'}`, 'plans/pizza', z.name, '🍕', 'pizza', (n) => `rated ${n} pizza places`)),
    ...(state.books || []).flatMap((b) => act(b.added_by, b.created_at, 'added a book to the book club', 'plans/books', b.title, '📚', 'book', (n) => `added ${n} books to the book club`)),
    ...(state.bills || []).flatMap((b) => act(b.added_by, b.created_at, 'added a bill to split', 'plans/bills', b.place, '🧾', 'bill', (n) => `added ${n} bills to split`)),
    ...(state.suggestions || []).flatMap((g) => act(g.added_by, g.created_at, 'dropped a suggestion in the box', 'diary', g.body, '📬', 'sug', (n) => `dropped ${n} suggestions in the box`)),
    ...(state.reminders || []).flatMap((r) => act(r.created_by, r.created_at, 'added a reminder', 'diary', r.title, '⏰', 'rem', (n) => `added ${n} reminders`)),
  ];
}
function actRow(a) {
  // What she added sits on a little white pill with an emoji, so you can see it at a glance.
  return `<button class="nudge-row act-row" data-action="go" data-go="${a.go}">${mini(a.who)}<span><span class="act-t">${esc(nameOf(a.who))} ${a.text}</span>${a.what ? `<span class="act-pill"><em>${a.emo}</em><span>${esc(a.what.length > 80 ? `${a.what.slice(0, 77)}…` : a.what)}</span></span>` : ''}</span>${tag(hhmm(a.at))}</button>`;
}
function feedHtml(items, { months = false, foldYesterday = false } = {}) {
  // Home: yesterday folds down to its title (and how much is in it); tap it to see the lot.
  const yday = dateKey(new Date(Date.now() - 86400000));
  if (foldYesterday && items.some((it) => it.day === yday)) {
    const rest = items.filter((it) => it.day !== yday), y = items.filter((it) => it.day === yday);
    const n = y.length;
    return feedHtml(rest) + `<details class="day-fold" data-open="yesterday" ${state.openLists.yesterday ? 'open' : ''}>
      <summary>${dayHeader(yday).replace('</h2>', `</h2><small class="fold-n">${n} thing${n === 1 ? '' : 's'}</small>`)}</summary>
      <div class="fold-body">${feedHtml(y).replace(/^<div class="day">.*?<\/div>/, '')}</div></details>`;
  }
  // Back-to-back things of the same kind on the same day (besitos, her date ideas, drawings…) pile up into
  // one stack; tap it to spread them out.
  const pileOf = (it) => it.kind === 'nudge' ? (it.n.message ? '' : 'kiss')
    : it.kind === 'act' ? `act:${it.who}:${it.grp}`
    : it.kind === 'doodle' ? `doodle:${it.d.author}:${it.d.kind || ''}` : '';
  const grouped = [];
  for (const it of items) {
    const prev = grouped[grouped.length - 1], k = pileOf(it);
    if (k && prev && prev.day === it.day && (prev.pile || pileOf(prev)) === k) {
      if (prev.kind === 'pile') prev.list.push(it);
      else grouped[grouped.length - 1] = { kind: 'pile', pile: k, day: it.day, at: prev.at, list: [prev, it] };
    } else grouped.push(it);
  }
  let lastDay = '', lastMonth = '';
  return grouped.map((it) => {
    const month = it.day.slice(0, 7);
    const mh = months && month !== lastMonth ? `<h3 class="month-h">${esc(new Date(`${month}-01T12:00`).toLocaleDateString([], { month: 'long', year: 'numeric' }))}</h3>` : '';
    const header = it.day !== lastDay ? dayHeader(it.day) : '';
    lastDay = it.day; lastMonth = month;
    return mh + header + (it.kind === 'pile' ? pileHtml(it) : it.kind === 'doodle' ? doodleRow(it.d) : it.kind === 'act' ? actRow(it) : it.kind === 'nudge' ? nudgeRow(it.n) : isSealed(it.e) ? sealedRow(it.e) : entryRow(it.e));
  }).join('');
}
function pileHtml(p) {
  const list = p.list, n = list.length, last = list[n - 1];
  const key = `pile-${p.pile}-${last.n?.id || last.d?.id || last.at}`;   // keyed by the oldest, which stays put as new ones arrive
  const times = `${hhmm(last.at)}–${hhmm(list[0].at)}`;
  const her = esc(nameOf(partnerId()));
  let cls = 'pile-row', top, body;
  if (p.pile === 'kiss') {
    const ns = list.map((k) => k.n), mine = ns.filter((x) => isMe(x.author)).length, hers = n - mine;
    const text = !hers ? `<span class="kiss-n">You sent ${her} ${n} besitos</span>` : !mine ? `<span class="kiss-n">${her} sent you ${n} besitos</span>`
      : `<span class="kiss-n">${n} besitos</span><small>You ${mine} · ${her} ${hers}</small>`;
    const faces = [...new Set(ns.map((x) => x.author))].map((id) => mini(id, 'loved')).join('');
    cls = 'kiss-stack';
    top = `<summary class="nudge-row kiss-top"><span class="kiss-faces">${faces}</span><span>${text}</span>${tag(times)}</summary>`;
    body = ns.map(nudgeRow).join('');
  } else if (p.pile.startsWith('act:')) {
    const a = list[0], emos = [...new Set(list.map((x) => x.emo).filter(Boolean))].join(' ');
    const what = a.many ? a.many(n) : `${a.text} ×${n}`;
    top = `<summary class="nudge-row act-row pile-top">${mini(a.who)}<span><span class="kiss-n act-t">${esc(nameOf(a.who))} ${what}</span>${emos ? `<small class="pile-emo">${emos}</small>` : ''}</span>${tag(times)}</summary>`;
    // Opened, it's one card: each thing she added on its own line, split by a thin rule, instead of the
    // same 'Claudia added…' over and over.
    body = list.every((x) => x.what) ? `<div class="pile-items">${list.map((x) => `<button class="pile-item" data-action="go" data-go="${x.go}"><em>${x.emo}</em><span>${esc(x.what.length > 120 ? `${x.what.slice(0, 117)}…` : x.what)}</span>${tag(hhmm(x.at))}</button>`).join('')}</div>`
      : list.map(actRow).join('');
  } else {
    const d = list[0].d, together = d.kind === 'together';
    const who = together ? `You & ${isMe(d.author) ? her : esc(nameOf(d.author))} drew ${n} together`
      : isMe(d.author) ? `You drew ${her} ${n} things` : `${esc(nameOf(d.author))} drew you ${n} things ✏️`;
    cls = 'pile-row doodle-pile';
    top = `<summary class="card pile-card"><span class="card-head">${mini(d.author, 'loved')}<b class="kiss-n">${who}</b>${tag(times)}</span>
      <span class="pile-fan">${list.slice(0, 3).map((x) => `<span class="doodle-paper">${doodleImg(x.d)}</span>`).join('')}</span></summary>`;
    body = list.map((x) => doodleRow(x.d)).join('');
  }
  return `<details class="${cls}" data-open="${key}" ${state.openLists[key] ? 'open' : ''}>${top}<div class="kiss-list">${body}</div></details>`;
}
// A reply's line takes you to the page it's on: on Home if it's from today or yesterday (unfolding Yesterday),
// otherwise on Older pages. The page gives a little pop so you can see which one it is.
function openPage(id) {
  const e = state.entries.find((x) => x.id === id), day = e && dateKey(new Date(e.created_at));
  const tab = recentDays().includes(day) ? 'diary' : 'pages', moved = state.tab !== tab;
  if (tab === 'diary' && day !== dateKey()) state.openLists.yesterday = true;
  state.tab = tab; state.message = ''; state.reactFor = null;
  history.replaceState(null, '', `#${tab}`);
  render(); if (moved) window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    const card = app.querySelector(`article[data-entry="${id}"]`);
    if (!card) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ block: 'center', behavior: moved || calm ? 'auto' : 'smooth' });
    if (!calm) card.animate([{ scale: 1 }, { scale: 1.03 }, { scale: 1 }], { duration: 450, delay: moved ? 150 : 450, easing: 'ease-in-out' });
  });
}
// Home keeps today and yesterday; everything before that lives on the Older pages screen.
const recentDays = () => [dateKey(), dateKey(new Date(Date.now() - 86400000))];
function olderButton(n) {
  return `<button class="older-btn" data-action="tab" data-tab="pages"><span>Older pages</span>${n ? `<small>${n}</small>` : ''}${icon('back')}</button>`;
}

// Nuestro 2026: the year's recap. Its card sits on Home from New Year's Eve for a week (?recap shows it any time).
const RECAP_YEAR = 2026, RECAP_SHOW = [new Date(2026, 11, 31), new Date(2027, 0, 8)];
const recapOn = () => (Date.now() >= RECAP_SHOW[0] && Date.now() < RECAP_SHOW[1]) || new URLSearchParams(location.search).has('recap');
const recapCard = (cls) => (recapOn() ? recapTile(cls, cp.turnNote()) : cp.tile(cls));   // and next New Year's Eve, the time capsule
// Every row of a table from this year. Supabase hands back 1000 rows at most, so ask page by page.
async function yearRows(table, cols, at) {
  const from = new Date(RECAP_YEAR, 0, 1), to = new Date(RECAP_YEAR + 1, 0, 1), rows = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await sb.from(table).select(cols).gte(at, from.toISOString()).lt(at, to.toISOString()).order(at, { ascending: true }).range(i, i + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows.filter((r) => new Date(r[at]) >= from && new Date(r[at]) < to).sort((x, y) => new Date(x[at]) - new Date(y[at]));
}
async function recapData() {
  const [kisses, moods] = await Promise.all([yearRows('nudges', 'author,created_at,message', 'created_at').then((ns) => ns.filter((n) => realNote(n) && !MISS[n.message] && n.message !== PULLED && !isNight(n.message) && !quizSays(n.message) && !capsuleSays(n.message))), yearRows('mood_log', 'user_id,mood,at', 'at').catch(() => null)]);
  const ids = Object.fromEntries(Object.keys(state.profiles).map((id) => [kindOf(id), id]));
  const each = (f) => ({ arch: f(ids.arch), cloud: f(ids.cloud) });
  // Counted like Our moods: a mood changed again within 10 minutes doesn't count.
  const grumps = (id) => { const mine = moods.filter((m) => m.user_id === id);
    return mine.filter((m, i) => m.mood === 'grumpy' && !(mine[i + 1] && new Date(mine[i + 1].at) - new Date(m.at) < 10 * 60e3)).length; };
  return {
    dates: state.ideas.filter((i) => i.done_at && new Date(i.done_at).getFullYear() === RECAP_YEAR).map((i) => ({ title: i.title, on: dateKey(new Date(i.done_at)) })),
    pizza: pizzaRanked().filter((p) => (p.ate_on ? Number(p.ate_on.slice(0, 4)) : new Date(p.created_at).getFullYear()) === RECAP_YEAR).map((p) => ({ name: p.name, score: pzFmt(pzAvg(p)) })),
    besitos: each((id) => kisses.filter((k) => k.author === id).length), since: kisses[0] && dateKey(new Date(kisses[0].created_at)),
    grumpy: moods?.length ? each(grumps) : null,
  };
}
let recapBusy = false;
async function openRecap(card, at = '') {
  if (recapBusy || document.querySelector('.recap')) return;
  recapBusy = true; card.classList.add('opening');
  try {
    const data = await recapData();
    const el = document.body.appendChild(document.createElement('div'));
    // The app's own pull-to-refresh and swipes listen on the whole page, so touches stay in here.
    for (const t of ['touchstart', 'touchmove', 'touchend', 'pointerdown']) el.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
    const recap = mountRecap(el, data, { close: () => el.remove(), turned: paintBar, last: partnerId() ? cp.recapPage() : null });
    if (at) recap.jump(at);
  } catch { flash('Couldn’t open it. Check your signal and try again. 😕'); }
  finally { recapBusy = false; app.querySelector('.rcard.opening')?.classList.remove('opening'); }
}
function diaryView() {
  if (vj.on()) return vj.home();
  const all = feedItems();
  const recent = recentDays();
  const items = all.filter((it) => recent.includes(it.day));
  const olderCount = all.filter((it) => !recent.includes(it.day) && it.kind === 'entry').length;
  const more = olderCount || state.entriesMore ? olderButton(olderCount) : '';
  const feed = items.length ? feedHtml(items, { foldYesterday: true }) + more : '';
  const empty = `<p class="empty">Escríbeme algo bonito.<br><small>${all.length ? 'Nothing written today yet.' : 'Write me something sweet: the first page is yours.'}</small></p>${more}`;
  // iPad: everything laid out side by side, like a bento box, so Home fits on one screen.
  if (isPad()) {
    const c = coverParts();
    if (!isWide()) {
      // iPad upright: two columns, the Jump to tiles across both, then the pages.
      return `${topbar()}${c.hl}
      <div class="home-grid">
        ${recapCard()}<div class="hcol hcol-a">${piropo()}${c.panel}${c.nums}</div>
        <div class="hcol hcol-b">${lovedTile()}${suggestionBox()}</div>
        <div class="hcol hcol-d">${vj.peekBar()}${places()}<div class="tile-pair">${vj.tile()}${cy.tile()}</div></div>
        <div class="hcol hcol-c"><div class="feed feed-box">${feed || empty}</div></div>
      </div>`;
    }
    return `${topbar()}${c.hl}
      <div class="home-grid">
        <div class="hcol hcol-a">${piropo()}${c.panel}${lovedTile()}</div>
        <div class="hcol hcol-b">${vj.peekBar()}${places()}<div class="tile-pair">${vj.tile()}${cy.tile()}</div>${suggestionBox()}</div>
        <div class="hcol hcol-c">${recapCard()}${c.nums ? `${c.nums}<div class="hcol-feed"><div class="feed feed-box">${feed || empty}</div></div>` : `<div class="feed feed-box">${feed || empty}</div>`}</div>
      </div>`;
  }
  if (isPhoneWide()) {
    // iPhone on its side (Shuen's layout): the greeting, then you two across the first screen with the besito
    // and mood tiles beside her; below, Jump to in one row, then How to love and the suggestion box beside the pages.
    const c = coverParts();
    return `${topbar()}
      <div class="pw-home">
        <div class="pw-head">${c.hl}</div>
        <div class="pw-top">${piropo()}${c.panel}</div>
        <div class="pw-jump">${places()}</div>
        <div class="pw-col pw-a">${lovedTile()}${c.nums}${cy.tile()}${vj.tile()}${suggestionBox()}</div>
        <div class="pw-col pw-b">${sec('Pages')}<div class="feed feed-box">${feed || empty}</div></div>
      </div>`;
  }
  return cover() + `<div class="feed feed-box">${feed || empty}</div>` + vj.tile() + suggestionBox();
}

// Suggestion box: a little slot at the bottom of home for ideas, wishes and app requests
// Posting a suggestion: the note lifts out of the text box at a readable size, folds in half and slides
// into the slot. It lives in its own layer on top of the page, so live redraws don't interrupt it, and it
// follows the box if the page scrolls or the list grows while it plays.
async function postSlip(text, from) {
  const slot0 = document.querySelector('.suggest .sbox-slot');
  if (!slot0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const S = slot0.getBoundingClientRect(), slotY = S.top + S.height / 2;
  const W = Math.round(Math.min(S.width * .86, 300));
  const cx = S.left + S.width / 2 - W / 2;
  const wrap = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'slip-post', ariaHidden: 'true' }));
  wrap.innerHTML = '<div class="slip-free"></div><div class="slip-clip"></div>';
  const free = wrap.firstChild, clip = wrap.lastChild;
  clip.style.height = `${slotY}px`;
  let on = true;
  const track = () => {   // keep lined up with the slot wherever it moves
    if (!on) return;
    const now = document.querySelector('.suggest .sbox-slot')?.getBoundingClientRect();
    if (now) wrap.style.transform = `translate(${now.left - S.left}px, ${now.top - S.top}px)`;
    requestAnimationFrame(track);
  };
  track();
  const tf = (x, y, r = 0, s = 1) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
  const go = (el, frames, ms, easing) => el.animate(frames, { duration: ms, easing, fill: 'forwards' }).finished.catch(() => {});
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const slip = free.appendChild(Object.assign(document.createElement('div'), { className: 'slip-note' }));
  slip.style.width = `${W}px`;
  const txt = Object.assign(document.createElement('div'), { className: 'slip-txt', textContent: text });
  slip.appendChild(txt);
  const H = slip.offsetHeight, half = H / 2, above = slotY - H - 46;
  const sx = from ? from.left + 12 : cx, sy = from ? from.top + (from.height - H) / 2 : slotY + 40;
  // lift out of the text box and up over the slot
  await go(slip, [{ transform: tf(sx, sy, 0, .96), opacity: 0 }, { transform: tf(sx, sy - 8, -1), opacity: 1, offset: .2 }, { transform: tf(cx, above, -3), opacity: 1 }], 650, 'cubic-bezier(.3,.7,.3,1)');
  await wait(450);
  // fold: the bottom half swings up over the top half, showing the back of the paper
  slip.style.height = `${H}px`;
  const top = Object.assign(document.createElement('div'), { className: 'slip-half' });
  top.style.height = `${half}px`; top.appendChild(txt);
  const flap = Object.assign(document.createElement('div'), { className: 'slip-flap' });
  flap.style.top = `${half}px`; flap.style.height = `${half}px`;
  flap.innerHTML = '<div class="slip-face slip-front"></div><div class="slip-face slip-back"></div>';
  const low = txt.cloneNode(true); low.style.cssText = `position:absolute;left:14px;top:${12 - half}px;width:${W - 28}px`;
  flap.firstChild.appendChild(low);
  slip.replaceChildren(top, flap); slip.classList.add('folding');
  await go(flap, [{ transform: 'rotateX(0)' }, { transform: 'rotateX(180deg)' }], 520, 'cubic-bezier(.5,0,.3,1)');
  slip.style.height = `${half}px`;
  // and post it
  await go(slip, [{ transform: tf(cx, above, -3) }, { transform: tf(cx, slotY - half - 4, 0) }], 300, 'ease-out');
  clip.appendChild(slip);
  document.querySelector('.suggest .sbox-lid')?.animate([{ transform: 'none' }, { transform: 'translateY(3px) scaleY(.94)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  await go(slip, [{ transform: tf(cx, slotY - half - 4, 0) }, { transform: tf(cx, slotY + 10, 0) }], 380, 'cubic-bezier(.5,0,.8,.6)');
  on = false; wrap.remove();
}
const suggestRow = (s) => `
          <div class="idea ${s.done_at ? 'is-done' : ''}">
            <span class="idea-t" data-hold="suggest-done" data-id="${s.id}" role="button" aria-label="${s.done_at ? 'Hold to mark not done' : 'Hold to mark done'}">${esc(s.body)}</span>
            <span class="soft">${label(s.added_by)}</span>
            ${isMe(s.added_by) ? `<button class="x" data-action="delete-suggest" data-id="${s.id}" aria-label="Delete">${icon('close')}</button>` : ''}
          </div>`;
function suggestionBox() {
  const list = state.suggestions;
  const open = list.filter((s) => !s.done_at).length;
  return `
    <section class="suggest">
      <div class="sbox-lid" aria-hidden="true">
        <span class="sbox-rest"><span class="sbox-slip"></span></span><span class="sbox-slot"></span>
      </div>
      <div class="sbox-body">
      <div class="suggest-head">
        <b>Suggestion box</b><small>Ideas, wishes, things to add to the app</small>
      </div>
      <form class="add-line" data-form="suggest">
        <input name="body" data-keep="suggest" placeholder="Drop a suggestion in" maxlength="1000" autocomplete="off" required>
        <button class="btn">Send</button>
      </form>
      ${list.length ? `<div class="idea-list suggest-list sug-scroll">
        <p class="sug-count">${open ? `${open} in the box` : 'All read'}${list.length > open ? ` · ${list.length - open} done` : ''}</p>
        ${[...list.filter((s) => !s.done_at), ...list.filter((s) => s.done_at)].map(suggestRow).join('')}
      </div>` : ''}
      </div>
      <span class="sbox-foot l" aria-hidden="true"></span><span class="sbox-foot r" aria-hidden="true"></span>
    </section>`;
}

function nudgeRow(n) {
  if (isNight(n.message)) {
    const you = isMe(n.author), her = esc(nameOf(partnerId())), text = !you ? `${esc(nameOf(n.author))} ${n.message}`
      : n.message === NIGHT.KISS ? `You left ${her} a kiss on the forehead 💋` : n.message === NIGHT.JOIN ? `You got into bed with ${her} 🥄` : 'You went to bed 🌙';
    return `<div class="nudge-row">${mini(n.author, 'loved')}<span>${text}</span>${tag(hhmm(n.created_at))}</div>`;
  }
  if (MISS[n.message] || n.message === PULLED) {
    const her = esc(nameOf(partnerId())), text = n.message === PULLED ? (isMe(n.author) ? `You pulled ${her} in for a hug 🤗` : `${esc(nameOf(n.author))} ${PULLED}`)
      : isMe(n.author) ? `You told ${her} “${MISS[n.message]}” 🥺` : `${esc(nameOf(n.author))} ${n.message}`;
    return `<div class="nudge-row">${mini(n.author, 'loved')}<span>${text}</span>${tag(hhmm(n.created_at))}</div>`;
  }
  if (n.message === HUG || n.message === SNACK) {
    const what = n.message === HUG ? 'a hug 🤗' : 'a snack 🍪';
    const text = isMe(n.author) ? `You sent ${esc(nameOf(partnerId()))} ${what}` : `${esc(nameOf(n.author))} sent you ${what}`;
    return `<div class="nudge-row">${mini(n.author, 'loved')}<span>${text}</span>${tag(hhmm(n.created_at))}</div>`;
  }
  if (n.message) {
    const who = isMe(n.author) ? `You → ${esc(nameOf(partnerId()))}` : `${esc(nameOf(n.author))} → you`;
    return `<div class="nudge-row note-row">${mini(n.author, 'loved')}<span><small>${who}</small>${esc(n.message)}</span>${tag(hhmm(n.created_at))}</div>`;
  }
  const text = isMe(n.author) ? `You sent ${esc(nameOf(partnerId()))} a besito` : `${esc(nameOf(n.author))} sent you a besito`;
  return `<div class="nudge-row">${mini(n.author, 'loved')}<span>${text}</span>${tag(hhmm(n.created_at))}</div>`;
}

function sealedRow(e) {
  const to = isMe(e.author) ? esc(nameOf(partnerId())) : 'ti';
  const days = daysUntil(e.open_at);
  return `
    <article class="card sealed" style="--c:${colorOf(e.author)}">
      <div class="card-head">${mini(e.author, e.mood)}<b>${label(e.author)}</b>${tag(hhmm(e.created_at))}</div>
      <p class="sealed-t">Una carta para ${to}.</p>
      ${tag(`Opens ${new Date(e.open_at).toLocaleDateString([], { day: 'numeric', month: 'short' })} · ${days === 1 ? 'tomorrow' : `in ${days} days`}`)}
      <span class="sealed-lock">${icon('lock')}</span>
    </article>`;
}

function entryRow(e) {
  const reacts = state.reactions[e.id] || [];
  const replies = state.replies[e.id] || [];
  const open = state.openReplies.has(e.id);
  const emojis = [...new Set(reacts.map((r) => r.emoji))];
  const m = moodOf(e.mood);
  return `
    <article class="card ${reacts.length ? 'has-tb' : ''} ${state.reactFor?.id === e.id ? `lifted ${lastReactFor === e.id ? '' : 'enter'}` : ''}" data-entry="${e.id}">
      ${reacts.length ? `<button class="tapback ${isMe(e.author) ? 'left' : 'right'}" data-action="open-react" data-id="${e.id}" aria-label="Reactions">${emojis.map((x) => `<span>${esc(x)}</span>`).join('')}${reacts.length > 1 && emojis.length === 1 ? `<i>${reacts.length}</i>` : ''}</button>` : ''}
      <div class="card-head">
        ${mini(e.author, e.mood)}
        <b>${label(e.author)}</b>
        ${tag(`${hhmm(e.created_at)}${m ? ` · ${m.label}` : ''}${e.open_at ? ' · Letter' : ''}`)}
      </div>
      ${state.editEntry === e.id ? `
        <form class="entry-edit" data-form="entry-edit" data-id="${e.id}">
          <textarea name="body" data-keep="edit-${e.id}" maxlength="20000" required>${esc(e.body)}</textarea>
          <div class="entry-edit-btns">
            <button type="button" class="btn small white" data-action="edit-entry-cancel">Cancel</button>
            <button class="btn small dark">Save</button>
          </div>
        </form>` : `<div class="body">${esc(e.body)}</div>`}
      ${isMe(e.author) && seenByPartner(e.id) ? '<div class="seen">Seen</div>' : ''}
      ${replies.length ? `<div class="thread">${replies.map((r, i) => {
        // iMessage style: hers on the left with her face, yours on the right in blue; the time shows under the last of a run
        const mine = isMe(r.author), last = !replies[i + 1] || replies[i + 1].author !== r.author;
        return `<div class="t-row ${mine ? 'me' : 'her'} ${last ? 'last' : ''}">${last ? mini(r.author) : '<span class="mini-gap"></span>'}<div class="t-b">${esc(r.body)}</div>${mine ? `<button class="x" data-action="delete-reply" data-id="${r.id}" aria-label="Delete reply">${icon('close')}</button>` : ''}</div>${last ? `<div class="t-time ${mine ? 'me' : ''}">${hhmm(r.created_at)}</div>` : ''}`;
      }).join('')}</div>` : ''}
      <span class="swipe-ic" aria-hidden="true">${icon('reply')}</span>
      ${open ? `
        <form class="line-form" data-form="reply" data-id="${e.id}">
          <textarea name="body" data-keep="reply-${e.id}" placeholder="Write a reply" rows="1" autocomplete="off" enterkeyhint="send" maxlength="5000"></textarea>
          <button class="btn small">Send</button>
        </form>` : ''}
    </article>`;
}

// Mood check-in ───────────────────
function moodSheet() {
  const key = state.draftMoodKey || todayMood(state.user.id) || 'happy';
  return `
    <div class="mood-sheet ms-${kindOf(state.user.id)} ${lastMoodSheet ? '' : 'enter'}">
      <header class="top"><span class="tag">${esc(new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }))}</span>
        <button class="menu" data-action="close-mood" aria-label="Close">${icon('close')}</button></header>
      ${headline('¿Cómo estás hoy?')}
      <p class="ms-sub">How are you feeling?</p>
      <div class="chips">${MOODS.map((x) => `<button class="chip ${x.key === key ? 'on' : ''}" data-action="draft-mood" data-mood="${x.key}">${x.label}</button>`).join('')}</div>
      <button class="btn dark ms-save" data-action="save-mood">Save my mood</button>
      <div class="ms-char" data-action="poke" role="button" aria-label="Poke your character">${charFor(state.user.id, state.moodPicked ? key : 'down')}
        <button class="ms-stats" data-action="open-moods" style="top:${kindOf(state.user.id) === 'cloud' ? 87 : 75}%">See our moods 🥧</button></div>
    </div>`;
}

// Loved: the character is the page, with the things inside it ─
const LOVE_KINDS = [
  { key: 'words', label: 'Words' }, { key: 'time', label: 'Time' }, { key: 'touch', label: 'Touch' },
  { key: 'gifts', label: 'Gifts' }, { key: 'acts', label: 'Little things' },
];
function lovedView() {
  const p = partnerId();
  const who = state.lovedFor || p || state.user.id;
  const items = state.loveItems.filter((i) => i.for_user === who);
  const kind = kindOf(who);
  const addForm = `
        <form class="thing add" data-form="love" data-for="${who}">
          <div class="add-line"><input name="title" data-keep="love-title" placeholder="${isMe(who) ? '+ What makes me feel loved' : `+ Something ${esc(nameOf(who))} loves`}" maxlength="400" autocomplete="off" required><button class="btn">Add</button></div>
        </form>`;
  const thingCard = (it) => {
    const doneToday = it.last_done_at && dateKey(new Date(it.last_done_at)) === dateKey();
    return `
          <div class="thing" data-id="${it.id}">
            <p>${esc(it.title)}</p>
            <div class="thing-foot">
              <span>${it.done_count ? `${icon('heart')} ${it.done_count}` : ''}</span>
              ${isMe(who) ? '' : `<button class="${doneToday ? 'done' : ''}" data-action="love-done" data-id="${it.id}">${doneToday ? 'Done today' : 'Did it today'}</button>`}
            </div>
            ${isMe(it.added_by) ? `<button class="x" data-action="delete-love" data-id="${it.id}" aria-label="Delete">${icon('close')}</button>` : ''}
          </div>`;
  };
  const things = `${addForm}
        ${items.map(thingCard).join('') || `<p class="being-empty">Nothing in here yet.</p>`}
`;  const head = `
    ${topbar(true)}
    ${headline(`How to love ${isMe(who) ? 'me' : esc(nameOf(who))}`)}
    ${p ? `<div class="seg">
      ${[p, state.user.id].map((id) => `<button class="${id === who ? 'on' : ''}" data-action="loved-for" data-id="${id}">${isMe(id) ? 'Me' : esc(nameOf(id))}</button>`).join('')}
    </div>` : ''}`;
  // iPad: the character stands big on one side, thinking everything on the list in a bubble beside it
  // (Claudia's cloud on the left, Shuen's arch on the right).
  if (isPad() || isPhoneWide()) return `${head}
    <section class="love-pad love-cards love-${kind}" style="--c:${COLORS[kind]}">
      <div class="love-thought">
        <div class="lv-add">${addForm}</div>
        ${items.map(thingCard).join('') || `<p class="being-empty">Nothing in here yet.</p>`}</div>
      <div class="lv-pages"></div>
      <i class="dot d1"></i><i class="dot d2"></i><i class="dot d3"></i>
      <span class="love-char" data-action="poke" role="button" aria-label="Poke">${character(kind, 'loved')}</span>
    </section>`;
  return `${head}
    <section class="being being-${kind}" data-action="poke" style="--c:${COLORS[kind]}">
      <svg class="being-head" data-action="poke" viewBox="${BEING_VIEW[kind]}" aria-hidden="true"><path d="${headPath(kind, kind === 'cloud')}" fill="${COLORS[kind]}"/></svg>
      <div class="being-eyes">${eyesOnly(kind, 'loved', BEING_EYES_VIEW[kind])}</div>
      <div class="being-body">${things}
      </div>
    </section>`;
}

function reactBar() {
  const { id, top, side, x, below } = state.reactFor;
  const reacts = state.reactions[id] || [];
  const mine = reacts.find((r) => isMe(r.author));
  const own = state.entries.find((e) => e.id === id && isMe(e.author));
  const enter = lastReactFor === id ? '' : 'enter';
  return `
    <div class="scrim ${enter}" data-action="close-react"></div>
    <div class="tapback-pill ${side} ${enter}" style="top:${top}px;${side}:${x}px">
      ${REACTIONS.map((emo) => `<button class="rb ${mine?.emoji === emo ? 'on' : ''}" data-action="react" data-id="${id}" data-emoji="${esc(emo)}">${esc(emo)}</button>`).join('')}
      <button class="rb plus" data-action="react-custom" aria-label="Other emoji">${icon('plus')}</button>
    </div>
    <div class="tapback-menu ${side} ${enter}" style="top:${below}px;${side}:${x}px">
      ${reacts.map((r) => `<div class="tm-row"><span>${esc(r.emoji)}</span>${label(r.author)}</div>`).join('')}
      <button class="tm-row" data-action="reply-from-react" data-id="${id}">${icon('reply')}Reply</button>
      ${own ? `<button class="tm-row" data-action="edit-entry" data-id="${id}">${icon('pen')}Edit page</button>` : ''}
      ${own ? `<button class="tm-row danger" data-action="delete-entry" data-id="${id}">${icon('close')}Delete page</button>` : ''}
    </div>
    ${state.customReact ? emojiSheet(id, mine?.emoji) : ''}`;
}

// + on the react pill: an emoji picker sheet, like the one Messages opens.
const EMOJI_SETS = [
  ['Smileys', '😀 😃 😄 😁 😆 🥹 😅 😂 🤣 🥲 ☺️ 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🫢 🫡 🤫 🫠 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👻 💀 🤡 💩 🙈 🙉 🙊'],
  ['Love', '❤️ 🩷 🧡 💛 💚 💙 🩵 💜 🤎 🖤 🩶 🤍 💔 ❤️‍🔥 ❤️‍🩹 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 💋 💌 💐 🌹 🥀 🌷 🌸 💍 💑 💏 👩‍❤️‍👩 🫶'],
  ['Hands', '👍 👎 👏 🙌 👐 🤲 🤝 🙏 ✌️ 🤞 🫰 🤟 🤘 👌 🤌 🤏 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 🤙 💪 🫵 ✍️ 💅'],
  ['Animals', '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🐤 🦆 🦉 🐝 🦋 🐌 🐞 🐢 🐙 🦑 🦀 🐬 🐳 🦭 🦦 🦥 🐿️ 🦔 🐾 🌵 🌴 🍀 🌈 ☀️ 🌙 ⭐ ✨ ⚡ 🔥 ❄️ ☁️ 🌊'],
  ['Food', '🍓 🍒 🍑 🥭 🍍 🥥 🍉 🍇 🍋 🍌 🍎 🥑 🥐 🥖 🧀 🥚 🍳 🥞 🧇 🥓 🍔 🍟 🍕 🌮 🌯 🥗 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🍤 🍙 🍚 🍰 🎂 🧁 🍩 🍪 🍫 🍬 🍭 🍦 🍨 ☕ 🧋 🍵 🍷 🥂 🍾 🍺 🍹'],
  ['Fun', '🎉 🎊 🎈 🎁 🎀 🪩 🎶 🎵 🎤 🎧 🎬 📸 🎮 🎲 🧩 🎨 📚 ✈️ 🚗 🏖️ 🏝️ 🏔️ ⛺ 🎡 🗼 🏠 🛏️ 🛁 🧸 🕯️ 💡 📍 ⏰ 💤 💯 ✅ ❌ ❓ ❗ 🆗 🔜'],
].map(([name, list]) => [name, list.split(' ')]);
function emojiSheet(id, current) {
  const enter = lastCustomReact ? '' : 'enter';
  return `<div class="emoji-sheet ${enter}" role="dialog" aria-label="Pick an emoji">
    <div class="es-head"><b>React with any emoji</b><button class="x" data-action="close-react" aria-label="Close">${icon('close')}</button></div>
    <div class="es-body">
      ${EMOJI_SETS.map(([name, list]) => `<p class="es-cat">${name}</p><div class="es-grid">${list.map((e) => `<button class="${e === current ? 'on' : ''}" data-action="react" data-id="${id}" data-emoji="${esc(e)}">${e}</button>`).join('')}</div>`).join('')}
    </div>
  </div>`;
}

function composeSheet() {
  const m = moodOf(todayMood(state.user.id));
  return `
    <form class="compose ${lastComposing ? '' : 'enter'}" data-form="entry">
      <div class="compose-head">
        <button type="button" class="menu" data-action="close-compose" aria-label="Cancel">${icon('close')}</button>
        <span>${esc(prettyDate(dateKey()))}</span>
        <button class="btn small" ${state.busy ? 'disabled' : ''}>Save</button>
      </div>
      <div class="compose-who">
        <span class="mini">${charFor(state.user.id)}</span>
        <span>${m ? `Feeling ${m.label.toLowerCase()}` : 'No mood yet today'}</span>
        <label class="seal-chip">${icon('lock')}<span>Seal until</span><input type="date" name="open_on" data-keep="open-on" min="${dateKey(new Date(Date.now() + 86400000))}" aria-label="Keep it sealed until"></label>
      </div>
      <textarea id="entry-body" name="body" data-keep="entry-body" placeholder="Dear ${esc(nameOf(partnerId()))}," maxlength="20000"></textarea>
    </form>`;
}

// Older pages: everything before yesterday, by month, newest first.
function pagesView() {
  const recent = recentDays();
  const items = feedItems().filter((it) => !recent.includes(it.day) && it.kind !== 'act');
  return `${topbar()}
    ${headline('Older pages')}
    <div class="feed feed-box archive">
      ${items.length ? feedHtml(items, { months: true }) : '<p class="empty">No older pages yet.<br><small>Pages from before yesterday will collect here.</small></p>'}
      ${state.entriesMore ? `<button class="btn load-older" data-action="load-older" ${state.busy ? 'disabled' : ''}>${state.busy ? 'Loading…' : 'Load older pages'}</button>` : ''}
    </div>`;
}

// Games ─────────────────────────
// Little games for two. Each new game is one more card here: add it to GAMES and handle its action.
// (The swing game stays a secret: it only opens from the logo.)
const GAMES = [
  { action: 'open-draw', title: 'Dibujitos', note: 'Draw together live, send a drawn notita, or play Dibújalo', bg: '#DCE6EE', icon: 'brush' },
  { action: 'open-ruleta', title: 'La ruleta', note: 'Spin a wheel for the colors you wear today, top and bottom', bg: '#F9D5E5', icon: 'wheel' },
  { action: 'open-conoces', title: '¿Me conoces?', note: 'How well do you know each other? Answer, guess and see who wins', bg: '#DDE5B4', icon: 'question', turn: () => qz.yourTurn() },
];
// Our moods: a baked pie of how you've felt. Every mood you pick counts (from the mood history, mood_log), so a
// tired-then-happy day adds to both slices. The biggest slice is pulled out with its own crust, casting a shadow.
const MOOD_PIE = { neutral: '#C9BFAE', happy: '#F2CF63', excited: '#F4B98E', horny: '#F98DCB', tired: '#C3B0EE', stressed: '#FF8F6B',
  sad: '#8FA8BE', grumpy: '#A99F90', space: '#8E9C4C', disconnected: '#B8C4CF', missing: '#F7A8B8', cuddly: '#F6C1D9', hangry: '#E8A25B', hungry: '#D08A4E', busy: '#9DB0A0', sick: '#B5D3A8' };
const MOOD_EMO = { neutral: '😐', happy: '😊', excited: '🤩', horny: '🔥', tired: '😴', stressed: '😣', sad: '😢', grumpy: '😠',
  space: '🌿', disconnected: '📵', missing: '🥺', cuddly: '🤗', hangry: '🍔', hungry: '🍜', busy: '💼', sick: '🤒' };
async function loadMoodLog() {
  const since = new Date(Date.now() - 400 * 86400000).toISOString();
  const { data, error } = await sb.from('mood_log').select('user_id,mood,at').gte('at', since);
  if (!error && data?.length) { state.moodLog = data; return; }
  // No history yet (or the table isn't there): fall back to one mood per day.
  const r = await sb.from('daily_moods').select('*').gte('day', dateKey(new Date(Date.now() - 400 * 86400000)));
  state.moodLog = (r.data || state.moods || []).map((m) => ({ user_id: m.user_id, mood: m.mood, at: m.updated_at || `${m.day}T12:00:00` }));
}
function moodsRangeStart(range) {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  if (range === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  else if (range === 'month') d.setDate(1);
  else d.setMonth(0, 1);
  return d;
}
let moodPieN = 0;
function moodPie(counts) {
  const cx = 150, cy = 135, r = 100, pop = 22, CR = '#E0A85E', CR2 = '#ECBD78', CRD = '#C98B45';
  const total = counts.reduce((a, [, n]) => a + n, 0);
  const sector = (x, y, rr, a, b) => `M${x} ${y} L${x + rr * Math.cos(a)} ${y + rr * Math.sin(a)} A${rr} ${rr} 0 ${b - a > Math.PI ? 1 : 0} 1 ${x + rr * Math.cos(b)} ${y + rr * Math.sin(b)}Z`;
  let edge = ''; const N = 18;
  for (let i = 0; i <= N * 8; i++) { const t = i / (N * 8) * 2 * Math.PI, rr = r + 12 + 4 * Math.cos(N * t); edge += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(t)).toFixed(1)} ${(cy + rr * Math.sin(t)).toFixed(1)}`; }
  const crust = `<path d="${edge}Z" fill="${CRD}" transform="translate(0 6)"/><path d="${edge}Z" fill="${CR2}" stroke="${CR}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r + 2}" fill="${CRD}"/>`;
  const shadow = `<ellipse class="mp-shadow" cx="${cx}" cy="${cy + 12}" rx="${r + 20}" ry="${r + 12}"/>`;
  if (counts.length === 1) {   // one mood only: a whole pie
    return `<svg class="mood-pie" viewBox="-10 -5 320 280" aria-hidden="true">${shadow}${crust}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${MOOD_PIE[counts[0][0]] || '#C9BFAE'}" stroke="${CR}" stroke-width="4"/></svg>`;
  }
  let a = -Math.PI / 2 + .5;
  const segs = counts.map(([k, n], i) => { const b = a + n / total * 2 * Math.PI, o = { k, i, a, b, m: (a + b) / 2 }; a = b; return o; });
  const big = segs[0], R = r + 30, id = `mp${++moodPieN}`;
  const fills = segs.map((o) => `<path d="${sector(cx, cy, r, o.a, o.b)}" fill="${MOOD_PIE[o.k] || '#C9BFAE'}" stroke="${CR}" stroke-width="4" stroke-linejoin="round"/>`).join('');
  const whole = (clip) => `<g clip-path="url(#${clip})">${crust}${fills}</g>`;
  const dx = pop * Math.cos(big.m), dy = pop * Math.sin(big.m);
  let crumbs = '';
  for (let j = 0; j < 6; j++) { const t = big.a + (big.b - big.a) * ((j * .618 + .1) % 1), q = 25 + 65 * ((j * .37 + .2) % 1); crumbs += `<circle cx="${(cx + q * Math.cos(t)).toFixed(1)}" cy="${(cy + q * Math.sin(t)).toFixed(1)}" r="${1.8 + (j % 3)}" fill="${CR}"/>`; }
  return `<svg class="mood-pie" viewBox="-10 -5 320 280" aria-hidden="true">
    <defs><clipPath id="${id}r"><path d="${sector(cx, cy, R, big.b, big.a + 2 * Math.PI)}"/></clipPath><clipPath id="${id}b"><path d="${sector(cx, cy, R, big.a, big.b)}"/></clipPath></defs>
    ${shadow}<path class="mp-dish" d="${sector(cx, cy, r + 6, big.a, big.b)}"/>${crumbs}
    ${whole(`${id}r`)}
    <g transform="translate(${(dx + 4).toFixed(1)} ${(dy + 10).toFixed(1)})" opacity=".22"><path d="${sector(cx, cy, r + 12, big.a, big.b)}" fill="#000"/></g>
    <g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${whole(`${id}b`)}</g></svg>`;
}
// The page fits on one screen with no scrolling, so the list shows the top few moods and folds the rest into one line.
// Tapping that line opens the whole list in its own little scroller the same height, so the pie stays put.
const moodsK = () => isWide() ? 5 : isPad() ? 7 : innerHeight < 720 ? 3 : 4;   // fewer on a small iPhone
function fitRows(counts) {
  const k = moodsK();
  if (counts.length <= k) return counts;
  if (state.moodsAll) return [...counts, ['-']];
  const rest = counts.slice(k - 1);
  return [...counts.slice(0, k - 1), ['+', { moods: rest.length, times: rest.reduce((a, [, n]) => a + n, 0) }]];
}
function moodsView() {
  if ((state.moodLog === null || state.moodLogStale) && !state.moodLogLoading) {
    state.moodLogStale = false; state.moodLogLoading = true;
    loadMoodLog().finally(() => { state.moodLogLoading = false; if (state.tab === 'moods') render(); });
  }
  const p = partnerId();
  const range = state.moodsRange;
  const from = moodsRangeStart(range);
  const when = range === 'week' ? 'This week' : range === 'month' ? new Date().toLocaleDateString([], { month: 'long' }) : String(new Date().getFullYear());
  const times = (n) => `${n} time${n === 1 ? '' : 's'}`;
  // One person's pie, the line under it and their list.
  const panel = (who, named) => {
    // A mood that's changed again within 10 minutes doesn't count, so tapping through moods quickly (or a mis-tap)
    // doesn't fill the pie: only moods that stuck around do.
    const mine = (state.moodLog || []).filter((m) => m.user_id === who).sort((x, y) => new Date(x.at) - new Date(y.at));
    const picks = mine.filter((m, i) => new Date(m.at) >= from && !(mine[i + 1] && new Date(mine[i + 1].at) - new Date(m.at) < 10 * 60e3));
    const tally = {};
    picks.forEach((m) => { tally[m.mood] = (tally[m.mood] || 0) + 1; });
    const counts = Object.entries(tally).sort((x, y) => y[1] - x[1]);
    const max = counts[0]?.[1] || 1;
    const top = counts[0] && (moodOf(counts[0][0])?.label || counts[0][0]).toLowerCase();
    const tie = counts[1] && counts[1][1] === counts[0][1];
    const line = !counts.length ? 'No moods yet' : tie ? `${moodOf(counts[0][0])?.label || ''} and ${(moodOf(counts[1][0])?.label || '').toLowerCase()}, tied` : `Mostly ${top} ✨`;
    return `
      <div class="moods-pie-wrap">
        ${counts.length ? moodPie(counts) : `<div class="moods-empty">${charFor(who, 'neutral')}</div>`}
        <p class="moods-line"><span class="soft">${named ? `${esc(nameOf(who))} · ` : ''}${esc(when)}</span>${esc(line)}</p>
      </div>
      <div class="moods-list ${state.moodsAll && counts.length > moodsK() ? 'open' : ''}" style="--k:${moodsK()}">${counts.length ? fitRows(counts).map(([k, n]) => k === '+' ? `
        <button class="moods-row moods-more" data-action="moods-more"><span class="mr-e">➕</span><span class="mr-l">${n.moods} more</span><span class="mr-n">${times(n.times)}</span></button>` : k === '-' ? `
        <button class="moods-row moods-more" data-action="moods-less"><span class="mr-e">➖</span><span class="mr-l">Show less</span></button>` : `
        <div class="moods-row"><span class="mr-e">${MOOD_EMO[k] || '🙂'}</span><span class="mr-l">${esc(moodOf(k)?.label || k)}</span>
          <span class="mr-bar"><i style="width:${(n / max * 100).toFixed(1)}%;background:${MOOD_PIE[k] || '#C9BFAE'}"></i></span><span class="mr-n">${times(n)}</span></div>`).join('')
        : `<p class="soft moods-hint">${isMe(who) ? 'Pick a mood from Home and it shows up here.' : `When ${esc(nameOf(who))} picks a mood, it shows up here.`}</p>`}</div>`;
  };
  const seg = (k, l) => `<button class="${range === k ? 'on' : ''}" data-action="moods-range" data-range="${k}">${l}</button>`;
  const head = `${topbar(true)}
    ${headline('Our moods.')}
    <div class="seg moods-seg">${seg('week', 'Week')}${seg('month', 'Month')}${seg('year', 'Year')}</div>`;
  // iPad landscape: both of your pies side by side, no switch.
  if (isWide() && p) {
    return `${head}<div class="moods-both">${[state.user.id, p].map((id) => `<section class="moods-card">${panel(id, true)}</section>`).join('')}</div>`;
  }
  const who = state.moodsWho || state.user.id;
  const person = (id) => `<button class="${who === id ? 'on' : ''}" data-action="moods-who" data-id="${id}">${esc(nameOf(id))}</button>`;
  return `${head}
    <section class="moods-card">
      <div class="moods-who">${person(state.user.id)}${p ? person(p) : ''}</div>
      ${panel(who, false)}
    </section>`;
}

function gamesView() {
  return `${topbar()}
    ${headline('Juegos.')}
    <p class="sub">Little games for the two of you.</p>
    <div class="games">
      ${GAMES.map((g) => `
        <button class="game-card" data-action="${g.action}" style="--gc:${g.bg}">
          <span class="game-ic">${icon(g.icon || 'dice')}</span>
          <span class="go-t">${g.title}</span><span class="go-n">${g.note}</span>
          <span class="game-play">${g.turn?.() ? 'Your turn' : 'Play'}</span>
        </button>`).join('')}
      <div class="game-soon"><span class="go-t">${GAMES.length ? 'More coming soon' : 'Games are on the way'}</span><span class="go-n">New games show up here as we add them.</span></div>
    </div>`;
}

// La ruleta ───────────────────────
// A giant wheel of colors rising from the bottom of the screen. Each spin turns it twice: a color for the top, then
// one for the bottom. Matching: the outfit is for both of you. Just me: yours only, and your partner spins their own.
// Spins are shared (outfit_spins), so you see each other's today and can tap Match to copy theirs. If the table isn't
// there yet, spins stay on this phone.
const RU_COLORS = [['Rosa', '#F98DCB'], ['Marino', '#3D5275'], ['Crema', '#F5E4C0'], ['Rojo', '#E0482F'], ['Celeste', '#A9C8E4'], ['Negro', '#2B2A28'],
  ['Mostaza', '#EDC255'], ['Lila', '#C3B0EE'], ['Oliva', '#8E9C4C'], ['Blanco', '#FFFFFF'], ['Café', '#A47452'], ['Gris', '#ABA7A0'],
  // More for the closet (off until you add them). Only ever add to the end: spins save colors by position.
  ['Denim', '#5B7BA6'], ['Verde', '#4F8A5B'], ['Naranja', '#F08A3C'], ['Morado', '#7D5BA6'], ['Beige', '#D9C3A0'], ['Vino', '#7A2E3A'],
  ['Turquesa', '#4FB3B0'], ['Durazno', '#F6B89A'], ['Caqui', '#B5A26A'], ['Amarillo', '#F7DC5C']];
const RU_BASE = [...Array(12).keys()];
// Your closet: the colors you have, for tops and for bottoms. Saved on your profile (profiles.closet) so Matching can
// use the colors you both have; on this phone too, in case that column isn't there yet.
const RU_CLOSET_KEY = 'us-ruleta-closet';
const ruCleanList = (l) => (Array.isArray(l) ? [...new Set(l.filter((i) => Number.isInteger(i) && RU_COLORS[i]))] : null);
// While you're tapping colors in the closet, your own picks win: the app reloads everything from the server when
// anything changes (your own saves included), and a reload that lands mid-tapping would bring back older picks.
let ruClosetMine = null, ruClosetTimer = 0;
function ruClosetOf(id) {
  let c = isMe(id) && ruClosetMine ? ruClosetMine : state.profiles[id]?.closet;
  if (!c && isMe(id)) { try { c = JSON.parse(localStorage.getItem(RU_CLOSET_KEY)); } catch {} }
  const top = ruCleanList(c?.top), bottom = ruCleanList(c?.bottom);
  return { top: top?.length >= 2 ? top : RU_BASE, bottom: bottom?.length >= 2 ? bottom : RU_BASE };
}
// The colors on the wheel for a top or bottom spin: yours, or on Matching the ones you both have (if at least two).
function ruWheelColors(part, mode = state.ruleta.mode) {
  const mine = ruClosetOf(state.user.id)[part], p = partnerId();
  if (mode !== 'match' || !p) return mine;
  const both = mine.filter((i) => ruClosetOf(p)[part].includes(i));
  return both.length >= 2 ? both : mine;
}
function ruSaveCloset(closet) {
  const me = state.user.id;
  ruClosetMine = closet;
  try { localStorage.setItem(RU_CLOSET_KEY, JSON.stringify(closet)); } catch {}
  if (state.profiles[me]) state.profiles[me].closet = closet;
  // Send only the latest picks, once the tapping stops, then let the server's copy take over again.
  clearTimeout(ruClosetTimer);
  ruClosetTimer = setTimeout(async () => {
    const sent = ruClosetMine;
    try { await sb.from('profiles').update({ closet: sent }).eq('id', me); } catch {}
    setTimeout(() => { if (ruClosetMine === sent) { ruClosetMine = null; if (state.profiles[me]) state.profiles[me].closet = sent; } }, 2500);
  }, 700);
}
const RU_MODES = [['match', 'Matching'], ['me', 'Just me']];
const RU_KEY = 'us-ruleta-spins';
const ruColor = (i) => RU_COLORS[i] || RU_COLORS[0];
const ruLocal = () => { try { return JSON.parse(localStorage.getItem(RU_KEY)) || []; } catch { return []; } };
const ruToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
let ruChannel = null;
async function ruLoad() {
  const r = state.ruleta;
  const { data, error } = await sb.from('outfit_spins').select('*').gte('created_at', ruToday().toISOString()).order('created_at', { ascending: false });
  r.shared = !error;
  r.spins = error ? ruLocal().filter((x) => new Date(x.created_at) >= ruToday()) : data || [];
  if (!error && !ruChannel) {
    // Its own channel, so a missing table can never upset the app's main live feed.
    ruChannel = sb.channel('ruleta').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'outfit_spins' }, (ev) => {
      const row = ev?.new;
      if (!row || r.spins.some((x) => x.id === row.id)) return;
      r.spins.unshift(row);
      if (state.tab === 'ruleta' && !r.spinning) render();
    }).subscribe();
  }
}
async function ruSave(mode, top, bottom) {
  const r = state.ruleta, row = { mode, top, bottom };
  if (r.shared) {
    const { data, error } = await sb.from('outfit_spins').insert(row).select().single();
    if (!error && data) { if (!r.spins.some((x) => x.id === data.id)) r.spins.unshift(data); return; }
  }
  const local = { id: `l${Date.now()}`, author: state.user.id, created_at: new Date().toISOString(), ...row };
  r.spins.unshift(local);
  try { localStorage.setItem(RU_KEY, JSON.stringify([local, ...ruLocal()].slice(0, 30))); } catch {}
}
// Today's outfit for one of you: their own latest spin, or a matching spin by the other, whichever came last.
const ruOutfitOf = (id) => (state.ruleta.spins || []).find((x) => x.author === id || (x.mode === 'match' && x.author !== id && id));
// Little clothes for the closet: a top and a pair of trousers in a color.
const ruTop = (c) => `<svg class="ru-cl" viewBox="0 0 40 40" aria-hidden="true"><path d="M14 5 L5 10 L2 19 L8 21 L10 16 V36 H30 V16 L32 21 L38 19 L35 10 L26 5 Q20 10 14 5Z" fill="${c}"/></svg>`;
const ruBottom = (c) => `<svg class="ru-cl" viewBox="0 0 40 40" aria-hidden="true"><path d="M9 4 H31 L33 37 H23 L20 15 L17 37 H7Z" fill="${c}"/></svg>`;
const ruName = (top, bottom) => (bottom == null ? ruColor(top)[0] : `${ruColor(top)[0]} + ${ruColor(bottom)[0].toLowerCase()}`);
// A character wearing the outfit: a T-shirt over its lower half with little sleeves and hands, and trousers
// on two short legs below its flat bottom, with shoes. Nothing picked yet: just the character on its legs.
let ruClip = 0;
// A darker shade of a clothing color, for its edges (crisper than a see-through gray line).
const ruShade = (hex, f = .78) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const RU_FINGERS = 'M-14 6C-16 0 -20 -9 -17 -13C-14 -17 -9 -14 -7 -9C-8 -15 -8 -23 -2 -23C4 -23 5 -15 4 -9C6 -15 9 -20 13 -18C18 -15 14 -7 13 -1C17 -4 23 -4 24 1C25 7 17 9 13 13C8 20 -10 21 -14 6Z';   // the little hand from the hug (glass.js)
function ruDressed(kind, top, bottom, mood = 'happy', label = '') {
  const id = `ru${++ruClip}`, col = COLORS[kind] || COLORS.arch, cloud = kind === 'cloud';
  let t = top == null ? null : ruColor(top)[1]; const b = bottom == null ? null : ruColor(bottom)[1];
  // A shirt the same color as the body only shows by its edges and looks smudged, so make it a touch deeper.
  const near = (x, y) => [1, 3, 5].reduce((d, i) => d + Math.abs(parseInt(x.slice(i, i + 2), 16) - parseInt(y.slice(i, i + 2), 16)), 0) < 70;
  if (t && near(t, col)) t = ruShade(t, .88);
  const y = cloud ? 184 : 160;                          // where the shirt starts: well under the eyes
  const L = cloud ? 14 : 38, R = cloud ? 190 : 162;      // the body's sides where the sleeves go
  const sy = cloud ? 184 : 162, tl = t && ruShade(t), bl = b && ruShade(b), hem = t ? 214 : 200;
  // T-shirt and jeans: the hem curves round the body, a soft shadow on one side, and the trousers have a stitched seam.
  const mid0 = (y + hem) / 2, shadow = 'rgba(0,0,0,.13)';
  const hemD = `V${hem - 5} Q100 ${hem + 9} -10 ${hem - 5}Z`;
  // Arms and legs drawn the way the hug draws them (glass.js): part of the body, the same colour. An arm curves out
  // and ends in the little-fingered hand; a leg and its foot are one soft shape with the toes turned out, and the jeans go over it.
  const bare = (x) => { const d = x < 100 ? -1 : 1, xi = x - d * 8, xo = x + d * 8, y0 = hem - 6, gy = hem + 32;
    return `<path d="M${xi} ${y0} V${gy - 7} Q${xi} ${gy} ${x - d * 3} ${gy} H${x + d * 10} Q${x + d * 17} ${gy} ${x + d * 16} ${gy - 5} Q${x + d * 15} ${gy - 10} ${xo} ${gy - 11} V${y0}Z" fill="${col}" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`; };
  const leg = (x) => bare(x) + (!b ? '' : `<path d="M${x - 15} ${hem - 6} H${x + 15} L${x + 13} ${hem + 18} H${x - 13}Z" fill="${b}" stroke="${bl}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M${x} ${hem - 4} V${hem + 16}" stroke="${bl}" stroke-width="1.5" stroke-dasharray="3 3"/>`);
  const legs = leg(76) + leg(124);
  const arm = (sx, dir) => {
    const x0 = sx - dir * 6, y0 = sy + 10, cx = sx + dir * 14, cy = sy + 12, ex = sx + dir * 22, ey = sy + 34;
    const ang = Math.atan2(ey - cy, ex - cx) * 180 / Math.PI;
    return `<path d="M${x0} ${y0} Q${cx} ${cy} ${ex} ${ey}" stroke="${col}" stroke-width="11" stroke-linecap="round" fill="none"/>
      <g transform="translate(${ex} ${ey}) rotate(${(ang + 90).toFixed(1)}) scale(${dir < 0 ? .5 : -.5} .5)"><path d="${RU_FINGERS}" fill="${col}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/></g>`;
  };
  const hands = arm(L, -1) + arm(R, 1);
  // Short sleeves, tucked behind the body so only the part past its sides shows, with the arms coming out of them.
  const sleeves = t ? `<path d="M${L + 12} ${sy - 7} L${L - 21} ${sy + 9} L${L - 11} ${sy + 24} L${L + 12} ${sy + 18}Z M${R - 12} ${sy - 7} L${R + 21} ${sy + 9} L${R + 11} ${sy + 24} L${R - 12} ${sy + 18}Z" fill="${t}" stroke="${tl}" stroke-width="3" stroke-linejoin="round"/>` : '';
  // The shirt: the lower part of the body plus a little that hangs below it, with a thin edge.
  const tail = cloud ? `M14 196 H190 V${hem + 10} H14Z` : `M38 196 H162 V${hem + 10} H38Z`;
  const shirt = t ? `<clipPath id="${id}"><path d="${headPath(kind)}"/><path d="${tail}"/></clipPath><clipPath id="${id}s"><path d="M-10 ${y} H210 ${hemD}"/></clipPath>
    <g clip-path="url(#${id})"><path d="M-10 ${y} H210 ${hemD}" fill="${t}" stroke="${tl}" stroke-width="4"/>
      <g clip-path="url(#${id}s)"><path d="M132 ${y} Q150 ${mid0} 140 ${hem + 10} H214 V${y}Z" fill="${shadow}"/><path d="M100 ${y + 4} V${hem}" stroke="${shadow}" stroke-width="2" opacity=".6"/></g></g>` : '';
  // Their name across the shirt (or the body, before there is one), in ink or white, whichever shows better.
  const on = t || col, lum = [1, 3, 5].reduce((a, i, j) => a + parseInt(on.slice(i, i + 2), 16) * [.3, .59, .11][j], 0);
  // Sized to stay inside the shirt: Claudia's is a short band (30 high, about 150 wide inside the cloud's curves).
  const room = t ? (cloud ? [19, 140] : [26, 104]) : (cloud ? [18, 120] : [24, 104]);   // no shirt: Claudia's body ends just under her eyes
  const fs = Math.min(room[0], room[1] / Math.max(1, label.length * .56)), mid = t ? (y + hem) / 2 : (cloud ? 181 : 180), ny = +(mid + fs * .33).toFixed(1);
  const name = label ? `<text x="100" y="${ny}" text-anchor="middle" class="ru-name" transform="rotate(-3 100 ${mid})" font-size="${fs.toFixed(1)}" fill="${lum > 150 ? '#1E1E1E' : '#FFFFFF'}" stroke="${lum > 150 ? '#1E1E1E' : '#FFFFFF'}">${esc(label)}</text>` : '';
  const face = character(kind, mood).match(/<g class="ch-eyes">([\s\S]*)<\/g><\/g><\/svg>\s*$/)?.[1] || '';
  return `<svg class="ch ch-${kind} ru-body" viewBox="-30 30 260 224" role="img" aria-label="${esc(label)}">
    ${legs}<g class="ch-bob">${hands}${sleeves}<path d="${headPath(kind)}" fill="${col}"/>${shirt}${name}<g class="ch-eyes">${face}</g></g></svg>`;
}
// The wheel: flat wedges, one per color, with nothing between them. Only its top shows.
function ruWheel(rot, list) {
  const n = list.length, c = 200, R = 200;
  const at = (deg) => { const a = (deg - 90) * Math.PI / 180; return `${(c + R * Math.cos(a)).toFixed(2)} ${(c + R * Math.sin(a)).toFixed(2)}`; };
  const wedges = list.map((k) => ruColor(k)[1]).map((col, i) => `<path d="M${c} ${c} L${at(i * 360 / n)} A${R} ${R} 0 0 1 ${at((i + 1) * 360 / n)}Z" fill="${col}" stroke="${col}" stroke-width=".6"/>`).join('');
  const spokes = list.map((_, i) => `<path d="M${c} ${c} L${at(i * 360 / n)}" class="ru-spoke"/>`).join('');
  // A dark border round the edge with a string of little lights in it, each with a faint warm glow (they turn with it).
  let glows = '', bulbs = '';
  for (let i = 0; i < 40; i++) {
    const a = (i * 9 - 90) * Math.PI / 180, x = (c + 191 * Math.cos(a)).toFixed(1), y = (c + 191 * Math.sin(a)).toFixed(1), k = i % 2 ? ' b2' : '';
    glows += `<circle cx="${x}" cy="${y}" r="10" class="ru-glow${k}"/>`; bulbs += `<circle cx="${x}" cy="${y}" r="3.6" class="ru-bulb${k}"/>`;
  }
  return `<svg class="ru-wheel" viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="ruGlow"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".75"/><stop offset=".45" stop-color="#FFD27A" stop-opacity=".28"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient></defs>
    <g class="ru-turn" style="transform:rotate(${rot}deg)">${wedges}${spokes}<circle cx="200" cy="200" r="191" class="ru-band"/>${glows}${bulbs}</g></svg>`;
}
// The string wiggles like a noodle: its shape bends through a few poses while the end in the eyelet stays put
// (the front and back halves move together, so the loop stays joined at the top).
const RU_STR_F = ['M38 0 C33 24 56 42 71 64', 'M30 2 C46 20 50 46 71 64', 'M45 1 C24 26 62 40 71 64'];
const RU_STR_B = ['M71 64 C58 72 38 72 33 58 C28 44 44 26 38 0', 'M71 64 C58 73 35 70 34 55 C33 40 22 22 30 2', 'M71 64 C58 71 41 74 31 60 C22 45 54 29 45 1'];
const ruWiggle = (v) => matchMedia('(prefers-reduced-motion: reduce)').matches ? ''
  : `<animate attributeName="d" dur="3.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" values="${[...v, v[0]].join(';')}"/>`;
// The result, as a clothing hang tag on a string (it loops through the eyelet: one end in front, the rest behind the tag): the top and bottom, each with a swatch of its color.
function ruTag(cap, big, top, bottom, spinning) {
  const row = (label, k) => `<div class="ru-row"><dt>${label}</dt><dd>${k == null ? '<i class="ru-sw ru-sw-q"></i>…' : `<i class="ru-sw" style="background:${ruColor(k)[1]}"></i>${ruColor(k)[0]}`}</dd></div>`;
  return `<div class="ru-sign ru-tagc ${spinning ? 'is-spinning' : ''}" aria-label="${esc(cap)}">
    <svg class="ru-string ru-string-back" viewBox="0 0 80 72" aria-hidden="true"><path d="${RU_STR_B[0]}">${ruWiggle(RU_STR_B)}</path></svg>
    <span class="ru-tag-bg"></span><span class="ru-eyelet"></span>
    <svg class="ru-string" viewBox="0 0 80 72" aria-hidden="true"><path d="${RU_STR_F[0]}">${ruWiggle(RU_STR_F)}</path></svg>
    <div class="ru-sign-in">
      ${top == null ? `<p class="ru-cap">${cap}</p><p class="ru-big">${big}</p>` : `<dl class="ru-rows">${row('Top', top)}${row('Bottom', bottom)}</dl>`}
    </div></div>`;
}
function ruletaView() {
  const ru = state.ruleta, me = state.user.id, p = partnerId(), pn = esc(nameOf(p) || 'them');
  if (ru.spins === null && !ru.loading) { ru.loading = true; ruLoad().finally(() => { ru.loading = false; if (state.tab === 'ruleta') render(); }); }
  const mine = ruOutfitOf(me), theirs = p ? ruOutfitOf(p) : null;
  const same = mine && theirs && mine.top === theirs.top && mine.bottom === theirs.bottom;
  const mood = ru.spinning ? 'excited' : 'happy';
  const kp = p ? kindOf(p) : (kindOf(me) === 'arch' ? 'cloud' : 'arch');
  // What each of you is wearing right now: mid-spin, the top picked so far (for both of you on Matching).
  const wearMe = ru.spinning ? [ru.pick?.top ?? null, null] : mine ? [mine.top, mine.bottom] : [null, null];
  const wearThem = ru.spinning && ru.mode === 'match' ? wearMe : theirs ? [theirs.top, theirs.bottom] : [null, null];
  let cap, big;
  if (ru.spinning) {
    const t = ru.pick?.top;
    cap = t == null ? 'Spinning for the top…' : `Top: ${ruColor(t)[0].toLowerCase()}. Now the bottom…`;
    big = t == null ? '¡Va!' : ruColor(t)[0];
  } else if (mine) {
    cap = same ? 'You’re matching today 💞' : mine.mode === 'match' ? 'You both wear' : 'You wear';
    big = ruName(mine.top, mine.bottom);
  } else { cap = 'What are we wearing?'; big = 'Spin to see'; }
  const showMatch = theirs && !same && !ru.spinning;
  return `${topbar()}
    ${headline('La ruleta.')}
    <div class="ru-modes">
      <div class="seg seg-wide ru-seg">${RU_MODES.map(([k, l]) => `<button class="${ru.mode === k ? 'on' : ''}" data-action="ruleta-mode" data-mode="${k}" ${ru.spinning ? 'disabled' : ''}>${l}</button>`).join('')}</div>
      <button class="ru-closet-b" data-action="ruleta-closet" aria-label="My closet" ${ru.spinning ? 'disabled' : ''}>${icon('hanger')}</button>
    </div>
    ${ruTag(cap, big, ru.spinning ? ru.pick?.top ?? null : mine?.top ?? null, ru.spinning ? null : mine?.bottom ?? null, ru.spinning)}
    <div class="ru-pair ${ru.spinning ? 'is-spinning' : ''}">
      <figure class="ru-who-me">${ruDressed(kindOf(me), ...wearMe, mood, nameOf(me))}<figcaption></figcaption></figure>
      <figure class="ru-who-them">${ruDressed(kp, ...wearThem, mood, nameOf(p) || '')}<figcaption>${showMatch ? `<button class="ru-match" data-action="ruleta-match">Match</button>` : ''}</figcaption></figure>
    </div>
    <div class="ru-floor ${ru.spinning ? 'is-spinning' : ''}">
      <div class="ru-disc" data-action="ruleta-spin">${ruWheel(ru.rot, ruWheelColors(ru.spinning && ru.pick?.top != null ? 'bottom' : 'top'))}</div>
      <svg class="ru-pin" viewBox="0 0 40 50" aria-hidden="true"><path d="M7 4 H33 Q39 4 36.5 10 L23.5 43 Q20 50 16.5 43 L3.5 10 Q1 4 7 4Z"/></svg>
      <button class="ru-go" data-action="ruleta-spin" ${ru.spinning ? 'disabled' : ''}><span>${ru.spinning ? '¡Va!' : ru.mode === 'match' ? 'Spin for us' : 'Spin for me'}</span></button>
    </div>
    ${ru.closetOpen ? ruClosetSheet() : ''}`;
}
function ruClosetSheet() {
  const ru = state.ruleta, part = ru.closetPart, have = ruClosetOf(state.user.id)[part];
  return `<div class="sheet-backdrop ru-sheet-bg ${ru.closetFresh ? '' : 'still'}" data-action="ruleta-closet-close"></div>
    <div class="sheet ru-sheet ${ru.closetFresh ? '' : 'still'}" role="dialog" aria-label="My closet">
      <div class="sheet-head"><span></span><b class="ru-sh-t">My closet</b><button class="strong" data-action="ruleta-closet-close">Done</button></div>
      <div class="seg seg-wide ru-sh-seg">${[['top', 'Tops'], ['bottom', 'Bottoms']].map(([k, l]) => `<button class="${part === k ? 'on' : ''}" data-action="ruleta-closet-part" data-part="${k}">${l}</button>`).join('')}</div>
      <p class="ru-sh-note">Tap the colors you have. Only these go on your wheel${partnerId() ? `, and Matching uses the ones you and ${esc(nameOf(partnerId()))} both have` : ''}.</p>
      <div class="ru-sh-grid">${RU_COLORS.map(([n, c], i) => `<button class="ru-chip ${have.includes(i) ? 'on' : ''}" data-action="ruleta-closet-toggle" data-i="${i}" aria-pressed="${have.includes(i)}">
        ${part === 'top' ? ruTop(c) : ruBottom(c)}<span>${n}</span></button>`).join('')}</div>
      <p class="ru-sh-count">${have.length} color${have.length === 1 ? '' : 's'} on your ${part === 'top' ? 'tops' : 'bottoms'} wheel</p>
    </div>`;
}
// Turn the wheel to land on a random color (not `avoid`), a few full turns from where it is. Resolves with the color index.
function ruTurn(list, avoid = -1) {
  return new Promise((done) => {
    const n = list.length, seg = 360 / n;
    let k; do { k = Math.floor(Math.random() * n); } while (list[k] === avoid && n > 1);
    const jitter = (Math.random() - .5) * seg * .6;
    const want = ((360 - (k * seg + seg / 2 + jitter)) % 360 + 360) % 360;
    const cur = state.ruleta.rot, base = cur - ((cur % 360) + 360) % 360;
    let rot = base + 360 * 4 + want; if (rot - cur < 360 * 3.5) rot += 360;
    state.ruleta.rot = rot;
    const g = app.querySelector('.ru-turn');
    const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 3400;
    if (g) { g.style.transition = `transform ${ms}ms cubic-bezier(.15,.7,.15,1)`; g.getBoundingClientRect(); g.style.transform = `rotate(${rot}deg)`; }
    ruFlick(ms + 80);
    setTimeout(() => done(list[k]), ms + 80);
  });
}
// While the wheel turns, the pointer gets pushed aside by each light coming round and springs back once it passes.
function ruFlick(ms) {
  const end = performance.now() + ms;
  let v = 0;
  const step = (t) => {
    const g = app.querySelector('.ru-turn'), pin = app.querySelector('.ru-pin');
    if (!g || !pin) return;
    const m = new DOMMatrix(getComputedStyle(g).transform);
    const a = ((Math.atan2(m.b, m.a) * 180 / Math.PI) % 9 + 9) % 9 / 9;   // how far the next light is (lights sit every 9°)
    const want = a > .6 ? (a - .6) / .4 * 24 : 0;
    v = want >= v ? want : v + (want - v) * .4;
    pin.style.transform = `rotate(${(-v).toFixed(2)}deg)`;
    if (t < end || v > .1) requestAnimationFrame(step); else pin.style.transform = '';
  };
  requestAnimationFrame(step);
}
async function ruletaSpin() {
  const ru = state.ruleta;
  if (ru.spinning) return;
  ru.spinning = true; ru.pick = {};
  const mode = ru.mode;
  render();
  const top = await ruTurn(ruWheelColors('top', mode));
  ru.pick = { top }; if (state.tab === 'ruleta') render();   // the wheel changes to the bottoms colors
  await new Promise((r) => setTimeout(r, 600));
  const bottom = await ruTurn(ruWheelColors('bottom', mode), top);
  await ruSave(mode, top, bottom);
  ru.spinning = false; ru.pick = null;
  if (state.tab === 'ruleta') render();
}
// Match: wear what your partner got today.
async function ruletaMatch() {
  const theirs = ruOutfitOf(partnerId());
  if (!theirs || state.ruleta.spinning) return;
  await ruSave('me', theirs.top, theirs.bottom);
  render();
}

// Question ────────────────────────
// The big question: Shuen can set a day when his own question replaces the question of the day for both of
// you. It's saved as his "answer" for that day with a hidden marker, so it needs nothing new on the server,
// and it never shows anywhere (not even in Earlier) until that day comes. Claudia answers with YES or No;
// No hops away every time she tries it, and YES saves "YES 💗" as her answer and plays the celebration.
const ASK_MARK = '\u2063ask:', ASK_YES = 'YES 💗';
const isAsk = (a) => typeof a?.body === 'string' && a.body.startsWith(ASK_MARK);
function askFor(day, preview = true) {
  if (preview && state.askPreview && day === dateKey()) return state.askPreview;
  const a = state.answers.find((x) => isAsk(x) && x.question_date === day);
  if (!a) return null;
  try { return { ...JSON.parse(a.body.slice(ASK_MARK.length)), author: a.author, date: a.question_date, id: a.id }; } catch { return null; }
}
function questionView() {
  const key = dateKey();
  const ask = askFor(key);
  const q = ask ? ask.q : questionFor(key);
  const todays = ask?.preview ? [] : state.answers.filter((a) => a.question_date === key && !isAsk(a));
  const mine = todays.find((a) => isMe(a.author));
  const theirs = todays.find((a) => !isMe(a.author));
  const partner = partnerId() ? nameOf(partnerId()) : 'Your partner';
  const past = Object.entries(groupBy(state.answers.filter((a) => a.question_date < key && !isAsk(a)), 'question_date'))
    .sort(([a], [b]) => (a < b ? 1 : -1));
  const asker = ask && !ask.preview && isMe(ask.author);
  const saidYes = ask && (ask.preview ? ask.yes : mine);
  const answers = !ask ? `
      ${mine && !state.editingAnswer ? `
        <div class="answer">
          <div class="meta-row"><span class="who me">You</span><button class="link" data-action="edit-answer">Edit</button></div>
          <p>${esc(mine.body)}</p>
        </div>` : `
        <form class="answer" data-form="answer">
          <div class="meta-row"><span class="who me">You</span></div>
          <textarea name="body" data-keep="answer" placeholder="Your answer" maxlength="5000">${esc(mine?.body || '')}</textarea>
          <button class="btn" ${state.busy ? 'disabled' : ''}>${mine ? 'Update' : 'Answer'}</button>
        </form>`}
      <div class="answer">
        <div class="meta-row"><span class="who">${esc(partner)}</span>${theirs && !mine ? '<span>answered</span>' : ''}</div>
        ${theirs
          ? (mine
            ? `<p class="${state.flipAnswer === key ? 'flip-in' : ''}">${esc(theirs.body)}</p>`
            : `<div class="peek-card">
                <span class="peek-char">${charFor(partnerId(), 'peekup')}</span>
                <div class="peek-face">¡No peeking!<small>Answer first, then I’ll flip it</small></div>
              </div>`)
          : `<p class="soft">Not yet.</p>`}
      </div>` : asker ? `
      <div class="answer">
        <div class="meta-row"><span class="who me">You</span><span>asked</span></div>
        <p class="soft">Today’s question is yours 🤫</p>
      </div>
      <div class="answer">
        <div class="meta-row"><span class="who">${esc(partner)}</span></div>
        ${theirs ? `<p class="qa-said">${esc(theirs.body)}</p>` : '<p class="soft">Not yet.</p>'}
      </div>` : `
      <div class="answer qa-card">
        <div class="meta-row"><span class="who me">You</span>${saidYes ? '<button class="link" data-action="ask-replay">Watch it again</button>' : ''}</div>
        ${saidYes ? `<p class="qa-said">${ASK_YES}</p>` : `
          <div class="qa-btns"><button type="button" class="qa-yes" data-action="ask-yes">YES</button><span class="qa-slot"><button type="button" class="qa-no">No</button></span></div>`}
      </div>
      <div class="answer">
        <div class="meta-row"><span class="who">${esc(ask.preview ? nameOf(state.user.id) : partner)}</span><span>asked</span></div>
        <p class="soft">${saidYes ? 'Official 💗' : 'Waiting for your answer 💗'}</p>
      </div>`;
  return `
    ${ask?.preview ? '<div class="qa-preview">Preview · how she’ll see it <button type="button" data-action="ask-exit">Done</button></div>' : ''}
    ${topbar()}
    ${tag('Question of the day')}
    <div class="q-hl"><span class="side-peek">${charFor(ask?.preview ? state.user.id : partnerId() || state.user.id, 'peekup')}</span>${headline(esc(q))}</div>
    ${ask?.note ? `<p class="sub qa-note">${esc(ask.note)}</p>` : ''}
    <section class="answers">${answers}
    </section>
    ${past.length ? sec('Earlier', `${past.length} question${past.length === 1 ? '' : 's'}`) : ''}
    ${isPad() ? `<div class="q-corners" aria-hidden="true">
      <span class="qc qc-l" data-action="poke">${charFor(state.user.id, 'peek')}</span>
      ${partnerId() ? `<span class="qc qc-r" data-action="poke">${charFor(partnerId(), 'peek')}</span>` : ''}
    </div>` : ''}
    ${past.map(([d, rows]) => `
      <section class="past">
        <div class="meta-row"><span>${esc(prettyDate(d))}</span></div>
        <h3>${esc(askFor(d, false)?.q || questionFor(d))}</h3>
        ${rows.map((a) => `<div class="past-answer"><span class="who ${isMe(a.author) ? 'me' : ''}">${label(a.author)}</span><p>${esc(a.body)}</p></div>`).join('')}
      </section>`).join('')}`;
}
// YES: save it as her answer for today (or, in Shuen's preview, just pretend) and play the celebration.
async function askYes() {
  const day = dateKey(), ask = askFor(day);
  if (!ask) return;
  navigator.vibrate?.([20, 40, 20]);
  if (ask.preview) { state.askPreview = { ...ask, yes: true }; render(); yayScene(); return; }
  const prev = state.answers;
  const draft = { id: `tmp-${Date.now()}`, question_date: day, author: state.user.id, body: ASK_YES, created_at: new Date().toISOString() };
  state.answers = [...prev.filter((a) => !(a.question_date === day && a.author === state.user.id)), draft];
  render(); yayScene();
  const { data: row, error } = await sb.from('answers').upsert({ question_date: day, author: state.user.id, body: ASK_YES }, { onConflict: 'question_date,author' }).select().single();
  if (error) { state.answers = prev; render(); throw error; }
  if (row) state.answers = state.answers.map((a) => (a === draft ? row : a));
  notify('answer', row?.id);
}
// No: hops somewhere else on the screen every time she goes for it, clear of YES and the question, saying
// something new each time. Keep at it long enough and it gives up and turns into a YES.
const ASK_NO = ['Are you sure?', 'I think the button you’re looking for is over there POINT', 'Really?? 🥺', 'Wrong button 🙃',
  'Try the big one', 'Nice try 😝', 'Error 404: No not found', 'Pretty please?', 'You missed. It’s right there POINT',
  'Ok now you’re just being mean', 'Think about it…', 'Last chance to say yes'];
function askDodge(e) {
  const no = e.target.closest?.('.qa-no');
  if (!no) return;
  if (no.classList.contains('gave-up')) { no._eat = false; return; }   // a fresh tap on the new YES counts
  e.preventDefault();
  const yes = app.querySelector('.qa-yes');
  if (!yes) return;
  const tries = Number(no.dataset.tries || 0);
  if (tries >= ASK_NO.length) {
    // the tap that turns it into a YES mustn't also press it: she has to tap it again
    no.classList.add('gave-up'); no.textContent = 'Fine… YES 💗'; no.dataset.action = 'ask-yes'; no._eat = true; return;
  }
  no.dataset.tries = tries + 1;
  const line = ASK_NO[tries], text = line.replace(' POINT', '');
  no.classList.add('free'); no.textContent = text;
  // where it sits now without the hop, so the hop can be worked out in screen space
  const cur = new DOMMatrix(getComputedStyle(no).transform), r = no.getBoundingClientRect();
  const baseX = r.left - cur.e, baseY = r.top - cur.f, nw = r.width, nh = r.height;
  const avoid = [yes, app.querySelector('.q-hl'), app.querySelector('.qa-preview'), document.querySelector('.nav')].filter(Boolean).map((x) => x.getBoundingClientRect());
  const hits = (x, y) => avoid.some((a) => x < a.right + 12 && x + nw > a.left - 12 && y < a.bottom + 12 && y + nh > a.top - 12);
  let x, y, n = 0;
  const vr = no.closest('.view')?.getBoundingClientRect() || { left: 0, width: innerWidth };   // the page clips anything wider
  do { x = vr.left + 12 + Math.random() * (vr.width - nw - 24); y = 70 + Math.random() * (innerHeight - nh - 170); n++; } while (n < 150 && hits(x, y));
  no.style.transform = `translate(${(x - baseX).toFixed(0)}px, ${(y - baseY).toFixed(0)}px) rotate(${(Math.random() * 14 - 7).toFixed(0)}deg)`;
  if (line.includes('POINT')) {   // the hand is there from the start, pointing from where No is going to land
    const a = yes.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (x + nw / 2), dy = a.top + a.height / 2 - (y + nh / 2);
    no.textContent = `${text} ${Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '👉' : '👈') : (dy > 0 ? '👇' : '👆')}`;
  }
  yes.style.setProperty('--grow', Math.min(1.08, 1 + (tries + 1) * .01).toFixed(3));
}
document.addEventListener('pointerdown', askDodge);
document.addEventListener('click', (e) => {
  const no = e.target.closest?.('.qa-no');
  if (no?._eat) { no._eat = false; e.stopPropagation(); e.preventDefault(); }
}, true);

// Watch list: movies and shows to watch together ─
// The watch list is a roll of tickets. Tearing one off picks what to watch tonight.
// Watch list: a popcorn bucket; every film is a kernel heaped above the rim ─
const KERNEL_COLORS = ['#FFFDF6', '#FFF6DE', '#FDEDB8', '#FFFFFF', '#FBE6A2'];
// A puffy popcorn kernel: a few overlapping blobs around a centre, seeded per film.
function kernel(id, x, y, s, rot) {
  const n = 4 + seeded(id + 'n', 3), r = s * .3;
  let d = `M${-r} 0 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  for (let k = 0; k < n; k++) {
    const a = (Math.PI * 2 * k) / n + seeded(id + 'a' + k, 60) / 100, br = r * (.72 + seeded(id + 'b' + k, 30) / 100), dist = r * .9;
    const cx = (Math.cos(a) * dist).toFixed(1), cy = (Math.sin(a) * dist).toFixed(1);
    d += `M${(cx - br).toFixed(1)} ${cy} a${br.toFixed(1)} ${br.toFixed(1)} 0 1 0 ${(2 * br).toFixed(1)} 0 a${br.toFixed(1)} ${br.toFixed(1)} 0 1 0 ${(-2 * br).toFixed(1)} 0Z`;
  }
  const col = KERNEL_COLORS[seeded(id + 'k', KERNEL_COLORS.length)];
  const hull = seeded(id + 'h', 3) === 0 ? `<ellipse cx="${(r * .25).toFixed(1)}" cy="${(r * .35).toFixed(1)}" rx="${(r * .32).toFixed(1)}" ry="${(r * .22).toFixed(1)}" fill="#E9B457"/>` : '';
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"><path d="${d}" fill="${col}" stroke="${col}" stroke-width="${(s * .06).toFixed(1)}" stroke-linejoin="round"/>${hull}</g>`;
}
const POP_RIM = 236;
function popcornArt(films) {
  // Kernels heap up above the rim in a dome: each row a little narrower than the last.
  const n = Math.min(films.length, 60);
  // On iPad on its side the bucket is drawn wide, so the kernels are smaller there: the heap stays low and the bucket shows.
  const size = (n > 36 ? 40 : n > 18 ? 48 : n > 8 ? 56 : 66) * (isWide() ? .7 : 1);
  let pop = '', i = 0, high = POP_RIM - 20;   // high: the top of the heap, so the picture ends just above it
  for (let row = 0; i < n && row < 12; row++) {
    const half = 172 - row * size * .5, y = POP_RIM - size * .18 - row * size * .6, step = size * .84;
    const cap = Math.floor((2 * half - size * .2) / step);
    if (cap < 1) break;
    const cnt = Math.min(cap, n - i);
    // Centre each row so a few kernels sit in the middle of the bucket, not off to one side.
    for (let c = 0; c < cnt; c++, i++) {
      const id = films[i].id, x = 195 + (c - (cnt - 1) / 2) * step + (row % 2 ? step * .2 : 0);
      high = Math.min(high, y - size * .62);
      pop += kernel(id, x + seeded(id + 'x', 10) - 5, y + seeded(id + 'y', 8) - 4, size * (.9 + seeded(id + 's', 4) * .05), seeded(id + 'r', 360));
    }
  }
  // Red and white stripes that taper with the bucket.
  const top = [14, 376], bot = [48, 342], k = 9;
  let stripes = '';
  for (let j = 0; j < k; j += 2) {
    const t0 = top[0] + ((top[1] - top[0]) * j) / k, t1 = top[0] + ((top[1] - top[0]) * (j + 1)) / k;
    const b0 = bot[0] + ((bot[1] - bot[0]) * j) / k, b1 = bot[0] + ((bot[1] - bot[0]) * (j + 1)) / k;
    stripes += `<path d="M${t0.toFixed(1)} ${POP_RIM} L${t1.toFixed(1)} ${POP_RIM} L${b1.toFixed(1)} 420 L${b0.toFixed(1)} 420Z" fill="#E8574B"/>`;
  }
  const vy = Math.floor(high - 6);
  // --below: how much of the picture is the bucket under the rim, so iPad on its side can stand the rim at a set height
  return `<svg class="pop-art" style="--below: ${((420 - POP_RIM) / (420 - vy)).toFixed(4)}" preserveAspectRatio="xMidYMax meet" viewBox="0 ${vy} 390 ${420 - vy}" aria-hidden="true">
    ${pop}
    <path d="M${top[0]} ${POP_RIM} L${top[1]} ${POP_RIM} L${bot[1]} 420 L${bot[0]} 420Z" fill="#FFF9F1"/>
    ${stripes}
    <rect x="${top[0] - 8}" y="${POP_RIM - 14}" width="${top[1] - top[0] + 16}" height="30" rx="15" fill="#E8574B"/>
    <rect x="${top[0] - 8}" y="${POP_RIM - 14}" width="${top[1] - top[0] + 16}" height="12" rx="6" fill="#F07A6E"/>
  </svg>`;
}
// Where a show is up to: still in the bucket, on the TV shelf, caught up and waiting for the next season, or done.
// Shows from before the shelf existed count as started once they're past S1 E1.
function showStatus(w) {
  if (w.kind !== 'show') return null;
  if (w.watched_at) return 'done';
  if (w.status === 'waiting') return 'waiting';
  return w.status === 'watching' || (w.season || 1) > 1 || (w.episode || 1) > 1 ? 'watching' : 'todo';
}
const onShelf = (w) => ['watching', 'waiting'].includes(showStatus(w));
// A little flat TV whose screen shows the season and the next episode (or "soon" while you wait for a season).
function tvArt(w) {
  const wait = showStatus(w) === 'waiting', s = w.season || 1, e = w.episode || 1;
  return `<svg class="tv-art" viewBox="0 0 84 78" aria-hidden="true">
    <path d="M30 4l12 10 12-10" fill="none" stroke="#C9A878" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 66l-5 9M66 66l5 9" stroke="#C9A878" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="2" y="13" width="80" height="55" rx="14" fill="#E8C99A"/>
    <rect x="9" y="20" width="55" height="41" rx="9" fill="${wait ? '#4A5160' : '#2E3440'}"/>
    <circle cx="73" cy="31" r="3.5" fill="#C9A878"/><circle cx="73" cy="44" r="3.5" fill="#C9A878"/>
    <text x="36.5" y="36" text-anchor="middle" font-size="11" font-weight="800" fill="#FCE9B8" fill-opacity=".7">S${s}</text>
    <text x="36.5" y="53" text-anchor="middle" font-size="${wait ? 13 : e > 99 ? 14 : 17}" font-weight="800" fill="#FCE9B8">${wait ? 'soon' : 'E' + e}</text>
  </svg>`;
}
function shelfItem(w) {
  const wait = showStatus(w) === 'waiting', s = w.season || 1, e = w.episode || 1, open = state.shelfOpen === w.id;
  return `
    <div class="shelf-item ${wait ? 'waiting' : ''}">
      ${tvArt(w)}
      <div class="shelf-main">
        <span class="watch-t">${esc(w.title)}</span>
        <span class="watch-m"><span class="m-long">${wait ? `Waiting for season ${s}` : `Next up: season ${s}, episode ${e}`}</span><span class="m-short">${wait ? `Waiting for S${s}` : `Next: S${s} E${e}`}</span></span>
        <div class="shelf-btns">
          ${wait
            ? `<button class="btn dark small" data-action="show-out" data-id="${w.id}">It's out!</button>`
            : `<button class="btn dark small hold-btn" data-hold="show-plus" data-id="${w.id}" aria-label="Hold to count one more episode of ${esc(w.title)}"><span>+1<span class="ep-word"> episode</span></span></button>`}
          <button class="btn white small shelf-more ${open ? 'on' : ''}" data-action="shelf-more" data-id="${w.id}" aria-expanded="${open}" aria-label="More for ${esc(w.title)}">•••</button>
        </div>
      </div>
      ${open ? `
      <div class="shelf-menu">
        ${epSteppers(w, 'ep-mini', `<span class="ep-l">${wait ? 'Waiting for' : 'Next up'}</span>`)}
        <div class="shelf-acts">
          ${wait || s >= 99 ? '' : `<button data-action="show-wait" data-id="${w.id}">Caught up · waiting for season ${s + 1}</button>`}
          <button data-action="watch-toggle" data-id="${w.id}">We finished the whole show</button>
        </div>
      </div>` : ''}
    </div>`;
}
// Saves a show's progress. If the database doesn't have the status column yet, say so instead of a scary error.
async function saveShow(id, row) {
  const { error } = await sb.from('watch_items').update(row).eq('id', id);
  if (error && 'status' in row && /status/i.test(error.message || '')) return flash('The TV shelf needs its one-line database update first 😕');
  if (error) throw error;
}
function watchSection(head = '') {
  const todo = state.watch.filter((w) => !w.watched_at);
  const done = state.watch.filter((w) => w.watched_at).sort((a, b) => new Date(b.watched_at) - new Date(a.watched_at));
  // Shows you've started live on the TV shelf; the bucket holds what you haven't started yet.
  const shelf = todo.filter(onShelf).sort((a, b) => (showStatus(a) === 'waiting') - (showStatus(b) === 'waiting'));
  const bucket = todo.filter((w) => !onShelf(w));
  const pick = bucket.find((w) => w.id === state.watchPick);
  const inBucket = bucket.filter((w) => w.id !== state.watchPick);
  return `
    <section class="pop-page">${head}
      <div class="pop-over">
        ${shelf.length && !pick ? `<div class="tv-shelf"><h3 class="shelf-h">Watching now</h3>${shelf.map(shelfItem).join('')}</div>` : ''}
        ${pick ? `
          <div class="pick-card ${pick.id === lastPicked ? 'still' : ''}">
            <svg viewBox="-30 -30 60 60" aria-hidden="true">${kernel(pick.id, 0, 0, 56, 0)}</svg>
            <p>${esc(pick.title)}</p>
            <small class="soft">${pick.kind === 'show' ? 'TV show' : 'Movie'}</small>
          </div>
          <div class="jar-btns">
            ${pick.kind === 'show'
              ? `<button class="btn dark" data-action="show-start" data-watched="1" data-id="${pick.id}">We watched E1</button>`
              : `<button class="btn dark" data-action="watch-toggle" data-id="${pick.id}">We watched it</button>`}
            <button class="btn white" data-action="watch-pick" ${inBucket.length ? '' : 'disabled'}>Another</button>
          </div>
          ${pick.kind === 'show' ? `<button class="link ep-done" data-action="show-start" data-id="${pick.id}">We're already partway in</button>` : ''}` : `
          <p class="jar-n"><b>${bucket.length}</b>${shelf.length ? 'in the bucket' : 'to watch'}</p>
          <button class="btn dark" data-action="watch-pick" ${bucket.length ? '' : 'disabled'}>Pick one for us</button>`}
        <form class="jar-add watch-add" data-form="watch">
          <input name="title" data-keep="watch-title" placeholder="+ Add a movie or show" maxlength="120" autocomplete="off" required>
          <button class="btn dark small">Add</button>
          <div class="watch-kind-row"><span>It's a</span><div class="pop-kind" role="radiogroup" aria-label="What you're adding is a movie or a TV show">${[['movie', 'Movie'], ['show', 'TV show']].map(([k, l]) =>
          `<button type="button" class="${state.watchKind === k ? 'on' : ''}" data-action="watch-kind" data-kind="${k}" role="radio" aria-checked="${state.watchKind === k}">${l}</button>`).join('')}</div></div>
        </form>
        <div class="pop-lists">
        ${bucket.length ? `<details class="idea-list jar-list" data-open="bucket" ${state.openLists.bucket ? 'open' : ''}>
          <summary>See all ${bucket.length} in the bucket</summary>
          <div class="watch-list">${bucket.map(watchRow).join('')}</div>
        </details>` : ''}
        ${done.length ? `<details class="idea-list jar-list" data-open="watched" ${state.openLists.watched ? 'open' : ''}>
          <summary>Watched · ${done.length}</summary>
          <div class="watch-list">${done.map(watchRow).join('')}</div>
        </details>` : ''}
        </div>
      </div>
      ${popcornArt(inBucket)}
    </section>`;
}
// Season and episode steppers for a show (in the ⋯ menu on the TV shelf).
function epSteppers(w, cls = '', lead = '') {
  const step = (f, d, lbl) => `<button data-action="watch-step" data-id="${w.id}" data-field="${f}" data-d="${d}" aria-label="${lbl}">${d < 0 ? '−' : '+'}</button>`;
  return `<div class="ep ${cls}">${lead}
    <span class="ep-s">${step('season', -1, 'Previous season')}<b>S${w.season || 1}</b>${step('season', 1, 'Next season')}</span>
    <span class="ep-s">${step('episode', -1, 'Previous episode')}<b>E${w.episode || 1}</b>${step('episode', 1, 'Next episode')}</span>
  </div>`;
}
function watchRow(w) {
  return `
    <div class="watch ${w.watched_at ? 'done' : ''}">
      <button class="check" data-action="watch-toggle" data-id="${w.id}" aria-label="Watched">${icon('check')}</button>
      <div class="watch-main">
        <span class="watch-t">${esc(w.title)}</span>
        <span class="watch-m">${w.kind === 'show' ? 'TV show' : 'Movie'}${w.watched_at ? ` · watched ${shortDay(new Date(w.watched_at))}` : ''}</span>
        ${w.kind === 'show' && !w.watched_at ? `<button class="link start-show" data-action="show-start" data-id="${w.id}">Start watching</button>` : ''}
      </div>
      <button class="x" data-action="delete-watch" data-id="${w.id}" aria-label="Delete">${icon('close')}</button>
    </div>`;
}

// Date jar: a hand-drawn cup that fills with a heart for every idea ─
const HEART_COLORS = ['#F98DCB', '#8FA8BE', '#F2CF63', '#B9C77A', '#C3B0EE', '#F4B98E'];
function seeded(id, n) { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % n; }
const heartColor = (id) => HEART_COLORS[seeded(id, HEART_COLORS.length)];
const ROUGH = '<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>';
// A heart with a colour fill printed slightly off its black outline.
const inkHeart = (x, y, size, rot, color) => {
  const t = (dx, dy) => `translate(${x + dx} ${y + dy}) rotate(${rot}) scale(${size / 24}) translate(-12 -12)`;
  return `<path d="${HEART_D}" fill="${color}" transform="${t(4, 3)}"/><path d="${HEART_D}" fill="none" stroke="#1E1E1E" stroke-width="${48 / size}" stroke-linejoin="round" transform="${t(0, 0)}"/>`;
};
// Each idea becomes a little shape in the jar: circle, star, triangle, blob…
function ideaShape(kind, x, y, s, rot, color) {
  const r = s / 2;
  const star = (n, inner) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2, rr = i % 2 ? r * inner : r;
    return `${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' L');
  const d = [
    `M${-r} 0 a${r} ${r} 0 1 0 ${s} 0 a${r} ${r} 0 1 0 ${-s} 0Z`,                                        // circle
    `M${-r * .8} ${-r * .8} H${r * .8} Q${r} ${-r} ${r} ${-r * .8} V${r * .8} Q${r} ${r} ${r * .8} ${r} H${-r * .8} Q${-r} ${r} ${-r} ${r * .8} V${-r * .8} Q${-r} ${-r} ${-r * .8} ${-r}Z`, // soft square
    `M0 ${-r} Q${r * .2} ${-r * .9} ${r} ${r * .7} Q${r} ${r * .9} ${r * .8} ${r * .9} H${-r * .8} Q${-r} ${r * .9} ${-r} ${r * .7} Q${-r * .2} ${-r * .9} 0 ${-r}Z`, // triangle
    `M${star(5, .5)}Z`,                                                                                     // star
    `M${-r} ${r * .4} A${r} ${r} 0 0 1 ${r} ${r * .4}Z`,                                                     // half circle
    `M${-r} ${-r * .45} H${r * .55} A${r * .45} ${r * .45} 0 0 1 ${r * .55} ${r * .45} H${-r * .55} A${r * .45} ${r * .45} 0 0 1 ${-r} ${-r * .45}Z`, // pill
    `M${star(8, .78)}Z`,                                                                                    // scalloped flower
    `M0 ${-r} L${r} 0 L0 ${r} L${-r} 0Z`,                                                                    // diamond
  ][kind % 8];
  // A thick stroke in the same colour, with round joins, softens every corner.
  return `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${(s * .2).toFixed(1)}" stroke-linejoin="round" transform="translate(${x} ${y}) rotate(${rot}) scale(.84)"/>`;
}
const SHAPE_COLORS = ['#F98DCB', '#8E9C4C', '#F2CF63', '#C3B0EE', '#F4B98E', '#FF6FA8', '#8FA8BE', '#FFFFFF'];
// Shapes used for ideas: circle, triangle, star, half-circle and flower (no squares, diamonds or pills).
const SHAPE_KINDS = [0, 2, 3, 4, 6];
const shapeOf = (id) => ({ kind: SHAPE_KINDS[seeded(id, SHAPE_KINDS.length)], color: SHAPE_COLORS[seeded(id + 'c', SHAPE_COLORS.length)] });
// The jar's glass: pale blue, or a deep blue-grey in dark mode.
const glass = () => isDark() ? { body: '#3C4B59', neck: '#4E5E6D' } : { body: '#DCE6EE', neck: '#C8D6E2' };
function jarArt(ideas) {
  // On iPad the jar is the same picture, just stretched wider to fill the screen.
  // iPad landscape keeps the jar to the left half, with the list of ideas beside it.
  let W = isPad() ? Math.max(390, Math.round(574 * innerWidth * (isWide() ? .48 : 1) / Math.max(400, innerHeight - (isWide() ? 200 : 168)))) : 390;
  // iPhone on its side: the same jar as upright, just wider (a short, wide jar under the title).
  if (isPhoneWide()) W = Math.max(390, Math.round(574 * (innerWidth - 100) / 310));
  // Beside the list, the whole jar shows with a little room around it; elsewhere its sides run off the screen.
  const inset = isWide() ? 28 : -20;
  const L = inset, R = W - inset, cx = W / 2;
  // Beside the list the jar also shows its rounded bottom, with the same room under it as at its sides.
  const B = isWide() ? 600 - inset : 600, k = isWide() ? 44 : 0;
  const body = `M${L} ${B - k} V196 C${L} 132 ${L + 60} 112 ${L + 130} 112 H${R - 130} C${R - 60} 112 ${R} 132 ${R} 196 V${B - k} Q${R} ${B} ${R - k} ${B} H${L + k} Q${L} ${B} ${L} ${B - k} Z`;
  // The jar shows roughly how full it is, not one shape per idea; shapes pile up from the very bottom of the screen.
  const n = ideas.length ? Math.round(Math.min(40, 26 + Math.round(ideas.length * .4)) * W / 390) : 0;
  const size = 52;
  let shapes = '', i = 0;
  for (let row = 0; i < n && row < 14; row++) {
    const y = B - size * .38 - row * size * .8;
    for (let x = size * .45 + (row % 2) * size * .48; x < W && i < n; x += size * .96, i++) {
      const id = 'jar' + i, sh = shapeOf(id);
      shapes += ideaShape(sh.kind, x + seeded(id + 'x', 10) - 5, y + seeded(id + 'y', 8) - 4, size * (.86 + seeded(id + 's', 4) * .06), seeded(id + 'r', 70) - 35, sh.color);
    }
  }
  const lid = Math.min(1.6, Math.max(1, W / 560));   // a bigger lid on the wide jar
  return `<svg class="jar-art" viewBox="0 26 ${W} 574" preserveAspectRatio="${isWide() ? 'xMidYMax meet' : 'xMidYMax slice'}" aria-hidden="true">
    <defs><clipPath id="jar-in"><path d="${body}"/></clipPath></defs>
    <rect x="${cx - 99 * lid}" y="82" width="${198 * lid}" height="40" rx="10" fill="${glass().neck}"/>
    <rect x="${cx - 115 * lid}" y="36" width="${230 * lid}" height="58" rx="22" fill="#8FA8BE"/>
    <path d="${body}" fill="${glass().body}"/>
    <g clip-path="url(#jar-in)">${shapes}</g>
  </svg>`;
}
// Below the jar picture (when the list makes the page longer), the jar keeps going, packed with shapes.
// One tile, repeated downwards; shapes that cross the tile's edges are drawn on both sides so it joins up.
let jarTileUrl = '', jarTileFor = '';
function jarTile() {
  if (jarTileUrl && jarTileFor === glass().body) return jarTileUrl;
  jarTileFor = glass().body;
  const W = 390, H = 336, size = 52;
  let out = '';
  for (let row = 0; row < 8; row++) {
    const y = row * 42 + 21;
    for (let x = size * .45 + (row % 2) * size * .48, k = 0; x < W + size; x += size * .96, k++) {
      const id = `tile${row}-${k}`, sh = shapeOf(id);
      const dx = seeded(id + 'x', 10) - 5, dy = seeded(id + 'y', 8) - 4, sz = size * (.86 + seeded(id + 's', 4) * .06), rot = seeded(id + 'r', 70) - 35;
      for (const oy of [0, -H, H]) out += ideaShape(sh.kind, x + dx, y + dy + oy, sz, rot, sh.color);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${glass().body}"/>${out}</svg>`;
  return (jarTileUrl = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}
function jarView() {
  const ideas = state.ideas.filter((i) => !i.done_at);
  const pick = state.ideas.find((i) => i.id === state.jarPick);
  const sh = pick ? shapeOf(pick.id) : null;
  return `
    ${topbar()}
    ${headline('Date jar.')}
    <section class="jar-page" style='--jar-tile:${jarTile()}${state.jarH ? `;--jar-h:${state.jarH}px` : ''}'>
      ${jarArt(ideas.filter((i) => i.id !== state.jarPick))}
      <div class="jar-over">
        <div class="jar-top">
        ${pick ? `
          <div class="pick-card ${pick.id === lastPicked ? 'still' : ''}">
            <svg viewBox="-30 -30 60 60" aria-hidden="true">${ideaShape(sh.kind, 0, 0, 52, 0, sh.color === '#FFFFFF' ? '#F2CF63' : sh.color)}</svg>
            <p>${esc(pick.title)}</p>
          </div>
          <div class="jar-btns">
            <button class="btn dark hold-btn" data-hold="jar-done" data-id="${pick.id}" aria-label="Hold to mark it done"><span>We did it</span><small>hold</small></button>
            <button class="btn white" data-action="jar-pick">Another</button>
          </div>` : `
          <p class="jar-n"><b>${ideas.length}</b>${ideas.length === 1 ? 'idea' : 'ideas'} inside</p>
          <div class="jar-btns">
            <button class="btn dark" data-action="jar-pick" ${ideas.length ? '' : 'disabled'}>Pick one for us</button>
          </div>`}
        </div>
        <form class="jar-add" data-form="idea">
          <input name="title" data-keep="idea" placeholder="+ Add an idea" maxlength="400" autocomplete="off" required>
          <button class="btn dark small">Add</button>
        </form>
    ${ideas.length ? `<details class="idea-list jar-list" data-open="jar" ${state.openLists.jar || isWide() ? 'open' : ''}>
      <summary>${isWide() ? `${ideas.length} ideas in the jar` : 'See all ideas'}</summary>
      <p class="list-hint">Tap an idea to change it</p>
      <div class="ideas">${ideas.map((i) => state.editIdea === i.id ? `
        <form class="idea idea-edit" data-form="idea-edit" data-id="${i.id}">
          <textarea name="title" maxlength="400" rows="1" required>${esc(i.title)}</textarea>
          <button class="btn small">Save</button>
          <button type="button" class="x" data-action="edit-cancel" aria-label="Cancel">${icon('close')}</button>
        </form>` : `
        <div class="idea" style="--sc:${shapeOf(i.id).color === '#FFFFFF' ? '#F2CF63' : shapeOf(i.id).color}">
          <svg class="idea-shape" viewBox="-30 -30 60 60" aria-hidden="true">${ideaShape(shapeOf(i.id).kind, 0, 0, 48, 0, shapeOf(i.id).color === '#FFFFFF' ? '#F2CF63' : shapeOf(i.id).color)}</svg>
          <button class="idea-t" data-action="edit-idea" data-id="${i.id}">${esc(i.title)}</button>
          <span class="soft">${label(i.added_by)}</span>
          <button class="x" data-action="delete-idea" data-id="${i.id}" aria-label="Delete">${icon('close')}</button>
        </div>`).join('')}</div>
      <button class="to-top" data-action="to-top">
        <svg viewBox="-30 -30 60 60" aria-hidden="true">${ideaShape(3, 0, 0, 44, 0, '#F2CF63')}</svg>
        <span>Back to the top</span>
      </button>
    </details>` : ''}
      </div>
    </section>`;
}

// Countdowns: a desk tear-off calendar. Extra countdowns show as pages underneath; yesterday's page lies torn off beside it ─
// Countdowns: a departures board. Every countdown is a row of flap tiles (a long name wraps onto more rows of
// tiles), the days in marker numbers, the date and a little status, with the two of you peeking over the top.
// The tiles flap into place, slowly, when you open the page, and again (just the ones that change) when a day
// passes or a countdown is added. The board fills the page and scrolls inside once there are more than fit.
const DEP_W = 13;
const depLines = (t) => {
  const out = []; let line = '';
  for (const w of t.toUpperCase().replace(/\s+/g, ' ').trim().split(' ')) {
    for (let word = w; word; ) {
      const room = line ? DEP_W - line.length - 1 : DEP_W;
      if (word.length <= room) { line = line ? `${line} ${word}` : word; word = ''; }
      else if (!line) { out.push(word.slice(0, DEP_W)); word = word.slice(DEP_W); }
      else { out.push(line); line = ''; }
    }
  }
  if (line || !out.length) out.push(line);
  return out.map((l) => l.padEnd(DEP_W, ' '));
};
const depTiles = (str, key) => [...str].map((ch, i) => `<span class="ft" data-k="${key}-${i}" data-to="${esc(ch)}"><b>${ch === ' ' ? '' : esc(ch)}</b></span>`).join('');
function depBoard(cds) {
  const me = state.user.id, p = partnerId();
  const st = (n) => n === 0 ? ['today', '¡Hoy! Boarding'] : n === 1 ? ['', 'Tomorrow'] : n <= 7 ? ['', 'This week'] : ['', 'On time'];
  return `
    <div class="dep">
      <div class="dep-peek" aria-hidden="true"><span>${charFor(me, 'excited')}</span><span>${charFor(p, 'happy')}</span></div>
      <div class="dep-board">
        <div class="dep-head"><b>Departures</b><small>${new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })}</small></div>
        <div class="dep-cols" aria-hidden="true"><span>Going to</span><span>Days</span></div>
        <div class="dep-rows">
          ${cds.length ? cds.map((c) => {
            const n = cdDays(c), [k, s] = st(n), lines = depLines(c.title);
            return `<div class="dep-row" aria-label="${esc(c.title)}, ${n === 0 ? 'today' : `${n} ${n === 1 ? 'day' : 'days'} to go`}">
              <div class="dep-name">${lines.map((l, j) => `<div class="ftl">${depTiles(l, `${c.id}-t${j}`)}</div>`).join('')}</div>
              <div class="ftl dep-days">${n === 0 ? `<span class="ft"><b>${icon('heart')}</b></span>` : depTiles(String(n).padStart(2, ' '), `${c.id}-d`)}</div>
              <div class="dep-meta"><span>${cdDate(c).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                <span class="dep-st ${k}"><i></i>${s}</span>
                <button class="x dep-x" data-action="delete-cd" data-id="${c.id}" aria-label="Delete ${esc(c.title)}">${icon('close')}</button></div>
            </div>`;
          }).join('') : `<div class="dep-row dep-none"><div class="dep-name">${depLines('Nada todavía').map((l, j) => `<div class="ftl">${depTiles(l, `none-${j}`)}</div>`).join('')}</div>
            <div class="dep-meta"><span>Add something to look forward to</span></div></div>`}
        </div>
      </div>
    </div>`;
}
// Flap the tiles: each one goes through a few random letters at its own unhurried pace, then lands on its own.
// Tiles that already show the right letter (from the last time you saw the board) stay still.
const DEP_ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+&';
let depSeen = new Map();
const depFlap = () => {
  if (state.tab !== 'plans') { depSeen = new Map(); return; }
  const tiles = [...app.querySelectorAll('.dep .ft[data-k]')].filter((f) => !f.closest('.dt-ghost'));
  if (!tiles.length) return;
  const slow = depSeen.size === 0, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  tiles.forEach((f, i) => {
    const to = f.dataset.to, was = depSeen.get(f.dataset.k), b = f.querySelector('b');
    depSeen.set(f.dataset.k, to);
    if (calm || was === to || (was === undefined && !slow && to === ' ')) return;
    let left = slow ? 6 + ((i * 7) % 8) : 3 + (i % 4);
    if (to === ' ' && slow) left = 2 + (i % 3);
    const tick = () => {
      if (!f.isConnected) return;
      f.classList.remove('flip'); void f.offsetWidth; f.classList.add('flip');
      b.textContent = left-- > 0 ? DEP_ABC[(i * 13 + left * 7) % DEP_ABC.length] : (to === ' ' ? '' : to);
      if (left >= 0) setTimeout(tick, slow ? 150 + (i % 5) * 22 : 90);
      else setTimeout(() => f.classList.remove('flip'), 120);
    };
    b.textContent = was && was !== ' ' ? was : '';
    setTimeout(tick, slow ? (i % DEP_W) * 70 + Math.floor(i / DEP_W) * 160 : (i % DEP_W) * 30);
  });
};
// The board reaches down to just above the dock (iPhone) or the bottom of its column (iPad on its side), and never so
// far that what sits under it (page padding) makes the page itself scroll: only the rows scroll. Worked out for the
// top of the page, so it comes out the same wherever you'd scrolled to. from: the page, or the copy sliding in.
const depSize = (b, page, from = page) => {
  const main = page.parentElement, was = main.className; main.classList.remove('view-pop');
  const pad = parseFloat(getComputedStyle(main).paddingBottom); main.className = was;
  const br = b.getBoundingClientRect(), top = page.offsetTop + br.top - from.getBoundingClientRect().top, nav = document.querySelector('.nav');
  const bottom = isPad() ? innerHeight - 24 : (nav ? nav.getBoundingClientRect().top - 14 : innerHeight - 100);
  const under = pad + b.closest('section').getBoundingClientRect().bottom - br.bottom;
  // At least down to the dock, and longer when there are more countdowns: the page scrolls then, not the board.
  b.style.height = ''; b.style.minHeight = `${Math.max(260, Math.min(bottom, innerHeight - under) - top)}px`;
};
const depFit = () => {
  if (isWide()) return;
  const page = app.querySelector('.dt-page'), b = page?.querySelector(':scope > section .dep-board');
  if (b) depSize(b, page);
};
// While the board slides in beside another section it's already the size it will have once it lands, and tiles that
// will flap into place on arrival wait blank.
const depGhost = (g, page) => {
  const b = g.querySelector('.dep-board'); if (!b) return;
  depSize(b, page, g);
  if (depSeen.size === 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) g.querySelectorAll('.ft[data-k] b').forEach((t) => { t.textContent = ''; });
};

// Been on: a polaroid camera prints each date; the newest hangs out of the slot ─
const POLA = [['#FCD6EC', '#F98DCB', '#9C3A72'], ['#E6EBCF', '#B9C77A', '#4F5A22'], ['#DCE6EE', '#8FA8BE', '#3E5870'],
  ['#F8E1CF', '#F4B98E', '#8C4A22'], ['#E9E2F4', '#C3B0EE', '#5B4596'], ['#FBEFC4', '#F2CF63', '#8A6A12']];
function polaroid(i, extra = '') {
  const [pl, mid, deep] = POLA[seeded(i.id + 'p', POLA.length)];
  const d = new Date(i.done_at);
  return `
    <div class="pola ${extra}" style="--pl:${pl};--mid:${mid};--deep:${deep};--rot:${seeded(i.id + 'rot', 9) - 4}deg">
      <div class="pola-photo"><svg viewBox="-30 -30 60 60" aria-hidden="true">${ideaShape(seeded(i.id, 8), 0, 0, 40, seeded(i.id + 'r', 50) - 25, pl)}</svg></div>
      <b>${esc(i.title)}</b>
      <small>${d.toLocaleDateString([], { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })}</small>
      <button class="x pola-x" data-action="delete-idea" data-id="${i.id}" aria-label="Delete ${esc(i.title)}">${icon('close')}</button>
    </div>`;
}
function polaroidCamera(been) {
  const [first] = been;
  // The print keeps going even if the screen redraws midway: pick it up where it left off.
  const PRINT_MS = 18000;
  if (state.camPrint) { state.printStart = Date.now(); state.camPrint = false; }
  const elapsed = Date.now() - (state.printStart || 0);
  const printing = elapsed < PRINT_MS;
  const months = groupBy(been.map((i) => ({ ...i, month: new Date(i.done_at).toLocaleDateString([], { month: 'long', year: 'numeric' }) })), 'month');
  const stripe = ['#F98DCB', '#F2CF63', '#F4B98E', '#8FA8BE'];
  return `
    <div class="cam-wrap">
      <svg class="cam ${first && !state.camOpen ? 'cam-tempt' : ''}" viewBox="0 0 320 250" ${first ? 'data-action="cam-click" role="button" aria-label="Print our dates"' : 'aria-hidden="true"'}>
        <rect x="206" y="2" width="84" height="44" rx="14" fill="#EFDCBD"/>
        <rect x="222" y="12" width="52" height="24" rx="8" fill="#56627A"/>
        <rect x="6" y="24" width="308" height="150" rx="28" fill="#EFDCBD"/>
        <path d="M22 168 H298 L310 222 a12 12 0 0 1 -12 14 H22 a12 12 0 0 1 -12 -14Z" fill="#DFC59C"/>
        ${stripe.map((col, i) => `<rect x="${136 + i * 12}" y="100" width="12" height="136" fill="${col}"/>`).join('')}
        <circle cx="160" cy="96" r="60" fill="#56627A"/><circle cx="160" cy="96" r="42" fill="#3F4A5E"/><circle cx="160" cy="96" r="22" fill="#6E7D96"/><circle cx="178" cy="78" r="7" fill="#FFF3E2"/>
        <rect x="30" y="48" width="64" height="26" rx="9" fill="#56627A"/><text x="62" y="67" font-family="Figtree" font-size="15" font-weight="900" fill="#FFF3E2" text-anchor="middle" letter-spacing="1">CLIC</text>
        <circle cx="56" cy="122" r="17" fill="#E46A72"/>
        <circle cx="262" cy="118" r="11" fill="none" stroke="#56627A" stroke-width="4"/><circle cx="262" cy="118" r="3.5" fill="#56627A"/>
        <rect x="22" y="208" width="276" height="16" rx="8" fill="#56627A"/>
      </svg>
      ${first && !state.camOpen ? '<p class="cam-hint">Tap the camera ✨</p>' : ''}
      ${first && state.camOpen ? `<div class="cam-out">
        <div class="long-print ${printing ? 'printing' : ''}" ${printing ? `style="animation-delay:-${elapsed}ms"` : ''}>
          ${been.map((i) => {
            const [pl, mid, deep] = POLA[seeded(i.id + 'p', POLA.length)];
            const d = new Date(i.done_at);
            return `<div class="lp-row">
              <span class="lp-photo" style="background:${mid}"><svg viewBox="-30 -30 60 60" aria-hidden="true">${ideaShape(shapeOf(i.id).kind, 0, 0, 34, seeded(i.id + 'r', 50) - 25, pl)}</svg></span>
              <span class="lp-t">${esc(i.title)}<small>${d.toLocaleDateString([], { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })}</small></span>
              <button class="x lp-x" data-action="delete-idea" data-id="${i.id}" aria-label="Delete ${esc(i.title)}">${icon('close')}</button>
            </div>`;
          }).join('')}
          <p class="lp-foot">${been.length} ${been.length === 1 ? 'date' : 'dates'} together ♡</p>
        </div>
      </div>` : first ? '' : '<p class="cam-empty">Add a date and the camera prints it.</p>'}
    </div>`;
}

// Pizza: every pizza place you try on a date, rated in slices out of 5 ─
// The open box holds the score: one slice for each point, with crumbs and grease where the missing ones were.
// The rest stack up underneath as closed boxes, best first; tapping one opens it.
const PZ_MAX = 5;
// Each of you gives a place your own score; the place's score is the two together (the average).
// Places from before both scores existed count the one score as whoever added it.
const pzScores = (p) => (p.scores && Object.keys(p.scores).length ? p.scores : p.added_by ? { [p.added_by]: p.slices } : {});
const pzAvg = (p) => { const v = Object.values(pzScores(p)).map(Number); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : p.slices; };
const pzMine = (p) => Number(pzScores(p)[state.user?.id]) || 0;
const pzFmt = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1));
const pizzaRanked = () => [...(state.pizza || [])].sort((a, b) => pzAvg(b) - pzAvg(a)
  || String(b.ate_on || '').localeCompare(String(a.ate_on || '')) || new Date(b.created_at) - new Date(a.created_at));
const pzWhen = (p) => { if (!p.ate_on) return ''; const [y, m, d] = p.ate_on.split('-').map(Number); const t = new Date(y, m - 1, d);
  return t.toLocaleDateString([], { day: 'numeric', month: 'short', year: y === new Date().getFullYear() ? undefined : 'numeric' }); };
const pzSub = (p) => [p.ordered, pzWhen(p)].filter(Boolean).map(esc).join(' · ');
// A slice drawn like the cookie: flat, a darker rim, light flecks and blobby pepperoni. An empty slot is a dashed outline.
function pzSlice(on) {
  return on
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 23 L3.6 5.4 Q12.6 .8 21.6 5.4Z" fill="#C98E52"/><path d="M12 22 L3 5 Q12 .4 21 5Z" fill="#E8B26A"/><path d="M12 21 L5.2 7.6 Q12 4.4 18.8 7.6Z" fill="#E0663F"/><path d="M12 20.4 L5.9 8.4 Q12 5.4 18.1 8.4Z" fill="#F6CF6B"/><circle cx="10.6" cy="11" r="2.2" fill="#C8443A"/><circle cx="10.3" cy="10.7" r="1.8" fill="#E05A47"/><circle cx="13.6" cy="15" r="1.7" fill="#C8443A"/><circle cx="13.4" cy="14.8" r="1.35" fill="#E05A47"/><rect x="4.5" y="3.6" width="3" height="1.1" rx=".55" fill="#F3D3A0" transform="rotate(-20 6 4.2)"/><rect x="14" y="2.4" width="3" height="1.1" rx=".55" fill="#F3D3A0" transform="rotate(10 15.5 3)"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22 L3 5 Q12 .4 21 5Z" fill="none" stroke="rgba(150,110,60,.45)" stroke-width="1.6" stroke-dasharray="2.4 2.2" stroke-linejoin="round"/></svg>`;
}
const pzSlices = (n) => `<span class="pz-slices" role="img" aria-label="${n} out of ${PZ_MAX} slices">${Array.from({ length: PZ_MAX }, (_, i) => pzSlice(i < n)).join('')}</span>`;
// Toppings follow what you typed in "What did you get?" (English, Spanish or Italian words). Nothing typed gives the
// classic pepperoni and basil; words it doesn't know give a plain cheese pizza.
const PZ_WORDS = [
  ['pep', /pepperoni|salami|diavola|chorizo|calabres/],
  ['mush', /mush|fung|champi|seta|hongo/],
  ['basil', /basil|albahaca|margh?er|pesto/],
  ['mozz', /margh?er|mozz|burrata|bufala|fior di latte/],
  ['olive', /olive|olivo|aceitun|oliva/],
  ['pine', /pine|hawai|piña|pina|ananas/],
  ['ham', /\bham\b|jam[oó]n|prosciutto|cotto|hawai|york/],
  ['pepper', /pepper(?!oni)|pimient|peperon(?!i\b)|capsicum/],
  ['onion', /onion|cebolla|cipoll/],
  ['saus', /sausage|salsicc|salchich|butifarra|meat|carne/],
  ['chili', /chil[ie]|jalape|spicy|picante|diavola|nduja|piccant|guindilla/],
  ['anch', /anchov|anchoa|acciug|alici/],
  ['cheese', /cheese|formagg|queso|gorgonz|parmes|ricotta|feta|cheddar|4 q|quattro/],
  ['bacon', /bacon|panceta|pancetta|tocino|guanciale/],
  ['chick', /chicken|pollo/],
  ['green', /spinach|espinac|spinac|rucola|rocket|arugula|r[uú]cula|kale/],
  ['tom', /tomato|tomate|pomodor|cherry/],
  ['egg', /\begg|huevo|uovo/],
  ['corn', /corn|ma[ií]z|elote/],
  ['truff', /truff|tartuf|trufa/],
];
function pzToppings(text) {
  const t = String(text || '').toLowerCase();
  if (!t.trim()) return { kinds: ['pep', 'basil'], sauce: '#E0663F' };
  const kinds = PZ_WORDS.filter(([, re]) => re.test(t)).map(([k]) => k);
  const sauce = /bianca|white|blanca|alfredo/.test(t) ? '#F3E6CC' : /pesto/.test(t) ? '#7E9A45' : /bbq|barbacoa/.test(t) ? '#9A4A2A' : '#E0663F';
  return { kinds: kinds.length ? kinds : ['cheese'], sauce };
}
// Each topping in the cookie's style (flat shapes, a darker shadow, a light fleck), drawn at x, y in cookie units.
const PZ_DRAW = {
  pep: (x, y) => `<circle cx="${x + .4}" cy="${y + .4}" r="3.3" fill="#B53A31"/><circle cx="${x}" cy="${y}" r="3" fill="#E05A47"/><circle cx="${x - 1}" cy="${y - .8}" r=".55" fill="#F59A86"/><circle cx="${x + 1}" cy="${y + .6}" r=".45" fill="#F59A86"/>`,
  mush: (x, y, a) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - .9}" y="${y - .2}" width="1.8" height="2.6" rx=".8" fill="#EEDCC0"/><path d="M${x - 2.8} ${y + .3} a2.8 2.6 0 0 1 5.6 0z" fill="#B98C62"/><path d="M${x - 2.2} ${y} a2.2 1.9 0 0 1 4.4 0z" fill="#D2A77C"/></g>`,
  basil: (x, y, a) => `<path d="M${x - 2.6} ${y} q2.6 -2.8 5.2 0 q-2.6 2.8 -5.2 0z" fill="#6F8436" transform="rotate(${a} ${x} ${y})"/><path d="M${x - 2} ${y} q2 -1.8 4 0" fill="none" stroke="#93A858" stroke-width=".35" transform="rotate(${a} ${x} ${y})"/>`,
  mozz: (x, y, a) => `<path d="M${x - 3} ${y} q.6 -2.6 3 -2.4 q2.8 .2 2.8 2.4 q-.2 2.4 -2.8 2.4 q-2.6 0 -3 -2.4z" fill="#FFF8E8" transform="rotate(${a} ${x} ${y})"/>`,
  olive: (x, y) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#3B3330"/><circle cx="${x}" cy="${y}" r=".75" fill="#F6CF6B"/>`,
  pine: (x, y, a) => `<rect x="${x - 1.6}" y="${y - 1.6}" width="3.2" height="3.2" rx=".9" fill="#E9C94E" transform="rotate(${a} ${x} ${y})"/><rect x="${x - 1.2}" y="${y - 1.3}" width="2.4" height="2.2" rx=".7" fill="#F9E58A" transform="rotate(${a} ${x} ${y})"/>`,
  ham: (x, y, a) => `<path d="M${x - 3} ${y - 1} q1.5 -1.4 3 0 t3 0 l0 2 q-1.5 1.4 -3 0 t-3 0z" fill="#EF9AA2" transform="rotate(${a} ${x} ${y})"/>`,
  pepper: (x, y, a) => `<path d="M${x - 2.6} ${y + 1} a2.8 2.8 0 0 1 5.2 0" fill="none" stroke="${a % 2 ? '#D94A3A' : '#5E9A3E'}" stroke-width="1.2" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`,
  onion: (x, y, a) => `<path d="M${x - 2.4} ${y + .8} a2.5 2.5 0 0 1 4.8 0" fill="none" stroke="#B27BB5" stroke-width=".8" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`,
  saus: (x, y, a) => `<path d="M${x - 1.8} ${y} q.2 -1.8 1.9 -1.7 q1.8 .2 1.6 1.8 q-.3 1.7 -1.9 1.6 q-1.7 -.1 -1.6 -1.7z" fill="#8E4A2C" transform="rotate(${a} ${x} ${y})"/><circle cx="${x - .5}" cy="${y - .5}" r=".4" fill="#B8714A"/>`,
  chili: (x, y, a) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#4F8A35"/><circle cx="${x}" cy="${y}" r=".9" fill="#9CC46A"/><rect x="${x + 2}" y="${y + 1.4}" width="1.2" height=".6" rx=".3" fill="#C8341F" transform="rotate(${a} ${x} ${y})"/>`,
  anch: (x, y, a) => `<path d="M${x - 3.2} ${y} q3.2 -1.4 6 0 l.8 -.8 l0 1.6 l-.8 -.8 q-2.8 1.4 -6 0z" fill="#8C8178" transform="rotate(${a} ${x} ${y})"/>`,
  cheese: (x, y, a) => `<path d="M${x - 2.6} ${y} q.5 -2.2 2.6 -2 q2.4 .2 2.4 2 q-.2 2 -2.4 2 q-2.2 0 -2.6 -2z" fill="${['#FFFDF5', '#E3AE3E', '#FFFDF5', '#EADFC2'][Math.abs(a) % 4]}" transform="rotate(${a} ${x} ${y})"/>`,
  bacon: (x, y, a) => `<rect x="${x - 2.8}" y="${y - .9}" width="5.6" height="1.8" rx=".7" fill="#B9584A" transform="rotate(${a} ${x} ${y})"/><rect x="${x - 2.6}" y="${y - .25}" width="5.2" height=".5" rx=".25" fill="#F2B7A6" transform="rotate(${a} ${x} ${y})"/>`,
  chick: (x, y, a) => `<rect x="${x - 1.7}" y="${y - 1.3}" width="3.4" height="2.6" rx="1" fill="#E7C79A" transform="rotate(${a} ${x} ${y})"/><rect x="${x - 1.1}" y="${y - .9}" width="1.6" height=".5" rx=".25" fill="#C79A63" transform="rotate(${a} ${x} ${y})"/>`,
  green: (x, y, a) => `<path d="M${x - 2.4} ${y} q2.4 -2.4 4.8 0 q-2.4 2.4 -4.8 0z" fill="#4E7A35" transform="rotate(${a} ${x} ${y})"/>`,
  tom: (x, y) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#D8412F"/><circle cx="${x}" cy="${y}" r="1.4" fill="#F07A5E"/><circle cx="${x - .4}" cy="${y - .3}" r=".35" fill="#FCE2A6"/>`,
  egg: (x, y, a) => `<path d="M${x - 3} ${y} q.4 -2.8 3 -2.6 q2.8 .3 2.8 2.6 q-.3 2.6 -2.8 2.6 q-2.8 0 -3 -2.6z" fill="#FFFDF6" transform="rotate(${a} ${x} ${y})"/><circle cx="${x + .2}" cy="${y}" r="1.25" fill="#F4B33A"/>`,
  corn: (x, y) => `<circle cx="${x}" cy="${y}" r=".85" fill="#F2C531"/><circle cx="${x + 1.6}" cy="${y + .6}" r=".75" fill="#F2C531"/>`,
  truff: (x, y) => `<circle cx="${x}" cy="${y}" r=".7" fill="#3E2C22"/><circle cx="${x + 1.2}" cy="${y - .8}" r=".5" fill="#3E2C22"/><circle cx="${x - .9}" cy="${y + .9}" r=".45" fill="#3E2C22"/>`,
};
// Spots on the cheese (cookie units, centre 26.3), spread so mixed toppings don't pile up.
const PZ_SPOTS = [[20, 16], [35, 15], [40, 29], [32, 39], [17, 36], [13, 25], [26, 27], [27, 18.5], [33.5, 24], [22, 31], [29, 33], [19, 22.5], [36.5, 34], [24.5, 39.5], [40, 21], [14, 31]];
function pzToppingArt(text, seed = '') {
  const { kinds } = pzToppings(text);
  const per = kinds.length === 1 ? 10 : kinds.length === 2 ? 7 : kinds.length <= 4 ? 4 : 3;
  const spots = [...PZ_SPOTS];
  // the same pizza always looks the same, a different one is scattered a little differently
  for (let i = spots.length - 1; i > 0; i--) { const j = seeded(seed + i, i + 1); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  let out = '', n = 0;
  for (let r = 0; r < per; r++) for (const k of kinds) { if (n >= spots.length) break; const [x, y] = spots[n++]; out += PZ_DRAW[k](x, y, seeded(seed + k + n, 180) - 90); }
  return out;
}
// The whole pizza from above, in the cookie's style, with `keep` of its five slices left.
let pzMaskN = 0;
function pzPie(cx, cy, r, keep, ordered = '', seed = '') {
  const id = `pzm${++pzMaskN}`;
  const P = (a, rr) => `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  const A = (i) => -Math.PI / 2 + (i / PZ_MAX) * 2 * Math.PI;
  let mask = '', cuts = '', crumbs = '';
  for (let i = 0; i < PZ_MAX; i++) {
    if (i >= keep) {
      mask += `<path d="M${cx} ${cy} L${P(A(i) - .02, r * 1.2)} A${r * 1.2} ${r * 1.2} 0 0 1 ${P(A(i + 1) + .02, r * 1.2)}Z" fill="#000"/>`;
      const m = (A(i) + A(i + 1)) / 2, at = (d, o = 0) => [(cx + r * d * Math.cos(m + o)).toFixed(1), (cy + r * d * Math.sin(m + o)).toFixed(1)];
      const [gx, gy] = at(.5);
      crumbs += `<ellipse cx="${gx}" cy="${gy}" rx="${(r * .26).toFixed(1)}" ry="${(r * .18).toFixed(1)}" fill="#E2C38E" opacity=".6"/>`;
      for (const [d, o] of [[.3, .15], [.72, -.2], [.62, .3]]) { const [x, y] = at(d, o); crumbs += `<circle cx="${x}" cy="${y}" r="${(r * .035).toFixed(1)}" fill="#D9A15C"/>`; }
    }
    const [x2, y2] = P(A(i), r * .99).split(' ');
    cuts += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#B9783E" stroke-width="${(r * .025).toFixed(1)}" stroke-linecap="round" opacity=".55"/>`;
  }
  const k = r / 24;
  const dash = (x, y, a, w, h, c) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
  const pie = `<g transform="translate(${(cx - 27 * k).toFixed(1)} ${(cy - 27 * k).toFixed(1)}) scale(${k.toFixed(3)})">
    <circle cx="27.6" cy="27.6" r="24" fill="#C98E52"/><circle cx="26.6" cy="26.6" r="22" fill="#E8B26A"/>
    ${[[27, 4.6, 0], [47, 15, 60], [49, 37, 120], [27, 49.6, 0], [6, 38, 60], [5, 16, 120], [38, 6.6, 20], [14, 7.6, -30]].map(([x, y, a]) => dash(x, y, a, 4.4, 1.4, '#F3D3A0')).join('')}
    <circle cx="26.6" cy="26.6" r="18.6" fill="${pzToppings(ordered).sauce}"/><circle cx="26.3" cy="26.3" r="17.4" fill="#F6CF6B"/>
    ${[[14, 22, -30], [24, 40, 20], [33, 29, 60], [41, 19, -10], [30, 21, 80], [16, 36, 40], [42, 39, -50]].map(([x, y, a]) => dash(x, y, a, 3.6, 1.2, '#FCE7A8')).join('')}
    ${pzToppingArt(ordered, seed)}
  </g>`;
  return `<defs><mask id="${id}"><rect x="${cx - r * 1.3}" y="${cy - r * 1.3}" width="${r * 2.6}" height="${r * 2.6}" fill="#fff"/>${mask}</mask></defs>${crumbs}<g mask="url(#${id})">${pie}${cuts}</g>`;
}
// Each slice of the pizza in the open box is a button: tap the 3rd one and it gets 3 out of 5.
function pzTaps(p) {
  const cx = 150, cy = 217, r = 104, A = (i) => -Math.PI / 2 + (i / PZ_MAX) * 2 * Math.PI;
  const P = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  return Array.from({ length: PZ_MAX }, (_, i) => `<path class="pz-tap" role="button" tabindex="0" d="M${cx} ${cy} L${P(A(i))} A${r} ${r} 0 0 1 ${P(A(i + 1))}Z"
    ${p.draft ? 'data-action="pz-pick"' : `data-action="pz-rate" data-id="${p.id}"`} data-n="${i + 1}" aria-label="${i + 1} out of ${PZ_MAX} slices"/>`).join('');
}
// A long name goes onto two rows on the lid, a little smaller, so it always fits inside it.
const pzLidSize = (name) => (name.length > 24 ? 'two tiny' : name.length > 11 ? 'two' : '');
// Two rows break at the space nearest the middle of the name.
function pzLidName(name) {
  const up = name.toUpperCase();
  if (!pzLidSize(name)) return esc(up);
  const mid = up.length / 2, spaces = [...up.matchAll(/ /g)].map((m) => m.index);
  if (!spaces.length) return esc(up);
  const at = spaces.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
  return `${esc(up.slice(0, at))}<br>${esc(up.slice(at + 1))}`;
}
// The open box: a square kraft box, its lid leaning back with the place's name printed on the inside.
function pizzaBox(p, best) {
  return `
    <div class="pz-open"><div class="pz-in">
      <div class="pz-hw">
        <div class="pz-lid"><b class="${pzLidSize(p ? p.name : '')}">${pzLidName(p ? p.name : 'Tu pizzería')}</b><i>★ PIZZA ★</i></div>
        <svg class="pz-box-art" viewBox="0 0 300 350" role="group" aria-label="Tap the pizza to score it">
          <path d="M6 4 H294 L280 90 H20Z" fill="#E7CB9C"/><path d="M18 13 H282 L271 83 H29Z" fill="#F2DDB6"/>
          <circle cx="50" cy="70" r="6" fill="#E9CD9B"/><circle cx="58" cy="76" r="3.5" fill="#E9CD9B"/>
          <rect x="20" y="90" width="260" height="260" rx="8" fill="#D9B98A"/><rect x="20" y="88" width="260" height="6" rx="3" fill="#C7A470"/>
          <rect x="33" y="104" width="234" height="226" rx="3" fill="#EFD9B0"/>
          <line x1="28" y1="342" x2="272" y2="342" stroke="#C7A470" stroke-width="2" stroke-dasharray="3 4"/>
          <rect x="44" y="334" width="26" height="5" rx="2.5" fill="#B8955F"/><rect x="230" y="334" width="26" height="5" rx="2.5" fill="#B8955F"/>
          ${p ? pzPie(150, 217, 100, p.draft ? p.slices : (pzMine(p) || Math.round(pzAvg(p))), p.ordered, p.id) : '<circle cx="150" cy="217" r="96" fill="#E2C38E" opacity=".35"/>'}
          ${p ? pzTaps(p) : ''}
        </svg>
        ${p ? '' : `<ol class="pz-steps"><li><b>1</b>Type the pizza place above</li><li><b>2</b>Tap a slice to give it your score</li><li><b>3</b>Tap Add and it goes in the box</li></ol>`}
        ${p && !p.draft ? `<button class="x pz-x" data-action="delete-pizza" data-id="${p.id}" aria-label="Delete ${esc(p.name)}">${icon('close')}</button>` : ''}
      </div>
      ${p?.draft ? `<div class="pz-crown">${state.pzPick ? `<b>${p.slices} out of ${PZ_MAX} slices</b><small>Tap Add to put it in the stack</small>` : '<b>Tap a slice to score it</b><small>Slices count clockwise from the top</small>'}</div>`
      : p ? `<div class="pz-crown">
        <b>${pzFmt(pzAvg(p))} out of ${PZ_MAX} slices</b>
        <small>${best ? '👑 Our best so far' : esc(p.name)}</small>${pzSub(p) ? `<small>${pzSub(p)}</small>` : ''}
        <span class="pz-two">${[state.user?.id, partnerId()].filter(Boolean).map((u) => { const n = Number(pzScores(p)[u]) || 0;
          return `<span class="${u === state.user?.id ? 'me' : ''}"><em>${esc(nameOf(u))}</em>${n ? pzSlices(n) : '<i>no score yet</i>'}</span>`; }).join('')}</span>
        <small class="pz-tap-hint">${pzMine(p) ? 'Tap the pizza to change your score' : 'Tap the pizza to give your score'}</small>
      </div>` : '<p class="pz-empty">Your first pizza place goes in this box.</p>'}
    </div></div>`;
}
// While you type a new place, the open box shows it: the name on the lid and the toppings you typed.
const pzDraftPizza = () => { const d = state.pzDraft; if (!d || !(d.name.trim() || d.ordered.trim())) return null;
  return { id: 'draft', name: d.name.trim() || 'Tu pizzería', ordered: d.ordered.trim(), slices: state.pzPick || PZ_MAX, draft: true }; };
function pizzaSection(head = '') {
  const ranked = pizzaRanked();
  const open = ranked.find((p) => p.id === state.pzOpen) || ranked[0];
  const draft = pzDraftPizza();
  return `
    <section class="part dock-page pz">${head}
    <form class="jar-add dated-add pz-form" data-form="pizza">
      <input name="title" data-keep="pz-name" placeholder="+ Pizza place" maxlength="60" autocomplete="off" required>
      ${dateChip('pz-date', `max="${dateKey()}"`, dateKey())}
      <button class="btn dark small">Add</button>
      <input name="ordered" data-keep="pz-ordered" class="pz-ordered" placeholder="What did you get? (it draws the toppings)" maxlength="60" autocomplete="off">
    </form>
    ${draft ? pizzaBox(draft) : pizzaBox(open, open && open === ranked[0])}
    ${ranked.length > 1 ? `<p class="pz-hint">Tap a box to open it</p>
    <div class="pz-stack">${ranked.map((p, i) => [p, i]).filter(([p]) => p !== open).map(([p, i], j) => `
      <button class="pz-box" style="--x:${[0, 10, -8, 6, -4, 8][j % 6]}px" data-action="pz-open" data-id="${p.id}">
        <span class="n">${i + 1}</span><span class="t">${esc(p.name)}${pzSub(p) ? `<small>${pzSub(p)}</small>` : ''}</span>${pzSlices(Math.round(pzAvg(p)))}
      </button>`).join('')}</div>` : ''}
    </section>`;
}

// Book club: read the same book, each at your own speed ─
// One book is open at a time. Each of you has a bookmark (how many chapters you've read), a note stays folded shut
// until you've read as far as the chapter it's about, and your stars stay hidden until you've both given them.
const BK_COVERS = [['#C8553D', '#F6D9B8'], ['#4F6D9A', '#F6E7C4'], ['#5B7F6E', '#F4E3BF'], ['#8A5A83', '#F9D9E6'], ['#D29B3C', '#3F2E1C'], ['#3F4A63', '#F9C5DE']];
const bkCover = (b) => BK_COVERS[seeded(b.id + 'cover', BK_COVERS.length)];
const bkMark = (b, uid) => state.bookMarks.find((m) => m.book_id === b.id && m.user_id === uid);
const bkAt = (b, uid) => Math.min(b.chapters, bkMark(b, uid)?.chapter || 0);
const bkStars = (b, uid) => bkMark(b, uid)?.stars || 0;
const bkDone = (b, uid) => bkAt(b, uid) >= b.chapters;
const bkNotes = (b) => state.bookNotes.filter((n) => n.book_id === b.id);
const bkBoth = (b) => !!(bkStars(b, state.user.id) && bkStars(b, partnerId()));
const bkAvg = (b) => (bkStars(b, state.user.id) + bkStars(b, partnerId())) / 2;
const bkReading = () => state.books.find((b) => b.started_at && !b.finished_at);
const bkShown = () => state.books.find((b) => b.id === state.bkOpen && b.finished_at) || bkReading();
const BK_STAR = 'M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z';
const bkStar = (on) => `<svg class="bk-star ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${BK_STAR}"/></svg>`;
const bkStarRow = (n) => `<span class="bk-stars" role="img" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => bkStar(i <= n)).join('')}</span>`;
// The cover: a flat hardback with its title on the front, and a ribbon in each of your colours hanging out at the bottom.
function bkArt(b) {
  const [bg, fg] = b ? bkCover(b) : ['#D9B98A', '#5A4225'], t = b ? b.title : 'Nuestro libro';
  const size = t.length > 48 ? 'xs' : t.length > 26 ? 's' : t.length > 14 ? 'm' : '';
  return `<div class="bk-cover ${b && bkLevel(b) ? 'level' : ''}" style="--bg:${bg};--fg:${fg}">
    ${b ? `<i class="bk-rib" style="--c:${colorOf(state.user.id)}"></i><i class="bk-rib two" style="--c:${colorOf(partnerId())}"></i>` : ''}
    <div class="bk-front"><b class="${size}">${esc(t)}</b>${b?.author ? `<small>${esc(b.author)}</small>` : ''}</div>
    ${b ? `<button class="x bk-x" data-action="delete-book" data-id="${b.id}" aria-label="Delete ${esc(b.title)}">${icon('close')}</button>` : ''}
  </div>`;
}
// Your two bookmarks along one line, first chapter to last. Close together, the bubbles overlap; on the same chapter
// they melt into one bubble with both of you in it (it plays once, when one of you catches up with the other).
const bkLevel = (b) => { const her = partnerId(); return !!her && bkAt(b, state.user.id) === bkAt(b, her); };   // from the very start, too
let bkWasLevel = {}, bkMergeAt = 0;
function bkTrack(b) {
  const me = state.user.id, her = partnerId(), a = bkAt(b, me), z = bkAt(b, her), level = bkLevel(b);
  const pos = (n) => n / b.chapters * 100, near = Math.abs(pos(a) - pos(z)) < 11, first = a > z ? 1 : -1;
  if (level && bkWasLevel[b.id] === false) bkMergeAt = Date.now();
  bkWasLevel[b.id] = level;
  const merging = level && Date.now() - bkMergeAt < 1100;
  const head = (u, n, side) => `<span class="bk-head" style="left:${pos(n)}%;--nudge:${near ? side * 9 : 0}px">${mini(u, 'none')}</span>`;
  const say = (u, n) => `<span><em>${u === me ? 'You' : esc(nameOf(u))}</em>${n >= b.chapters ? 'Finished' : n ? `Read to ch. ${n}` : 'Not started'}</span>`;
  // In the shared bubble Shuen's arch is always on the left and Claudia's cloud on the right, like the logo.
  const pair = [me, her].sort((x, y) => (kindOf(x) === 'arch' ? 0 : 1) - (kindOf(y) === 'arch' ? 0 : 1));
  return `<div class="bk-track" aria-hidden="true"><i class="bk-line"></i><i class="bk-fill" style="width:${pos(Math.min(a, her ? z : a))}%"></i>
      ${level ? `<span class="bk-duo ${merging ? 'merge' : ''}" style="left:${pos(a)}%;--d:${Math.min(0, bkMergeAt - Date.now())}ms"><i class="b l"></i><i class="b r"></i><i class="b m"></i>${pair.map((u, i) => `<span class="f ${i ? 'r' : 'l'}">${charFor(u, 'none')}</span>`).join('')}</span>`
        : `${her ? head(her, z, -first) : ''}${head(me, a, first)}`}</div>
    <div class="bk-says">${level ? `<span class="bk-same">${a >= b.chapters ? 'You’ve both finished it' : !a ? `You’re both at the start · ${b.chapters} chapters` : `Both of you have read to chapter ${a}`}</span>`
      : `${say(me, a)}<span class="bk-of">of ${b.chapters}</span>${her ? say(her, z) : ''}`}</div>`;
}
function bkRate(b) {
  const me = state.user.id, her = partnerId(), mine = bkStars(b, me), theirs = bkStars(b, her), p = esc(nameOf(her));
  if (!bkDone(b, me)) return '';
  if (bkBoth(b)) return `<div class="bk-rate both"><b>${pzFmt(bkAvg(b))} out of 5</b>
      <div class="bk-two">${[me, her].map((u) => `<span><em>${esc(nameOf(u))}</em>${bkStarRow(bkStars(b, u))}</span>`).join('')}</div>
      ${b.finished_at ? '' : `<button class="btn dark small" data-action="bk-shelve" data-id="${b.id}">Put it on our shelf</button>`}</div>`;
  return `<div class="bk-rate"><b>${mine ? 'Your stars are in' : 'You finished it! How was it?'}</b>
      <div class="bk-pick" role="group" aria-label="Your stars">${[1, 2, 3, 4, 5].map((i) => `<button data-action="bk-star" data-id="${b.id}" data-n="${i}" aria-label="${i} ${i === 1 ? 'star' : 'stars'}" aria-pressed="${i === mine}">${bkStar(i <= mine)}</button>`).join('')}</div>
      <small>${mine ? `You'll see each other's when ${p} rates it too` : theirs ? `${p} has rated it. Add yours to see both.` : `${p} won't see yours until you've both rated it`}</small></div>`;
}
function bkNotesBox(b) {
  const me = state.user.id, her = partnerId(), at = bkAt(b, me), p = esc(nameOf(her));
  const all = bkNotes(b), open = (n) => isMe(n.author) || n.chapter <= at || !!b.finished_at;
  const shut = all.filter((n) => !open(n)).sort((x, y) => x.chapter - y.chapter);
  const seen = all.filter(open).sort((x, y) => y.chapter - x.chapter || new Date(y.created_at) - new Date(x.created_at));
  return `<div class="bk-notes">
    <h3 class="bk-h">Notes</h3>
    ${b.finished_at ? '' : at ? `<form class="bk-note-add" data-form="book-note" data-id="${b.id}">
      <input name="body" data-keep="bk-note" placeholder="+ A note on chapter ${at}" maxlength="500" autocomplete="off" required><button class="btn dark small">Add</button></form>`
      : '<p class="bk-quiet">Read your first chapter and you can leave notes here.</p>'}
    ${shut.length ? `<div class="bk-shut">${mini(her, 'none')}<span><b>${p} left ${shut.length === 1 ? 'a note' : `${shut.length} notes`} further on</b><small>${shut.length === 1 ? 'It opens' : 'The next one opens'} when you finish chapter ${shut[0].chapter}</small></span></div>` : ''}
    ${seen.map((n) => `<div class="bk-note">${mini(n.author, 'none')}<span><small>${isMe(n.author) ? 'You' : esc(nameOf(n.author))} · Chapter ${n.chapter}${isMe(n.author) && n.chapter > bkAt(b, her) ? ` · ${p} isn't there yet` : ''}</small>${esc(n.body)}</span>
      ${isMe(n.author) ? `<button class="x" data-action="delete-book-note" data-id="${n.id}" aria-label="Delete note">${icon('close')}</button>` : ''}</div>`).join('')}
    ${!all.length && at ? `<p class="bk-quiet">${p} only sees a note after reading that chapter, so no spoilers.</p>` : ''}
  </div>`;
}
function booksSection(head = '') {
  const b = bkShown(), now = bkReading(), me = state.user.id;
  const next = state.books.filter((x) => !x.started_at).sort((x, y) => new Date(x.created_at) - new Date(y.created_at));
  const shelf = state.books.filter((x) => x.finished_at).sort((x, y) => new Date(y.finished_at) - new Date(x.finished_at));
  const left = b ? b.chapters - bkAt(b, me) : 0;
  return `
    <section class="part dock-page bk">${head}
    <form class="pz-add bk-add" data-form="book">
      <input name="title" data-keep="bk-title" placeholder="+ Which book?" maxlength="80" autocomplete="off" required>
      <div class="pz-r"><input name="author" data-keep="bk-author" class="pz-ordered" placeholder="Who wrote it?" maxlength="60" autocomplete="off"><label class="bk-ch"><input name="chapters" data-keep="bk-chapters" type="number" inputmode="numeric" min="1" max="200" placeholder="24" required aria-label="How many chapters">chapters</label><button class="btn dark small">Add</button></div>
    </form>
    <div class="bk-cols ${b ? '' : 'none'}">
      <div class="bk-main">
        ${b && b.finished_at && now ? `<button class="link bk-back" data-action="bk-open" data-id="">Back to ${esc(now.title)}</button>` : ''}
        ${bkArt(b)}
        ${!b ? `<p class="bk-quiet">${next.length ? 'Pick your next book from the pile.' : 'Add a book and you can start reading it together.'}</p>` : ''}
        ${b && !b.finished_at ? `${bkTrack(b)}
        <div class="bk-btns">${left ? `<button class="btn dark hold-btn" data-hold="book-plus" data-id="${b.id}" aria-label="Hold to count one more chapter"><span>${left === 1 ? 'I finished it' : '+1 chapter'}</span></button>` : ''}
          ${bkAt(b, me) && !bkStars(b, me) ? `<button class="btn white small" data-action="bk-minus" data-id="${b.id}" aria-label="Go back one chapter">−1</button>` : ''}</div>` : ''}
        ${b ? bkRate(b) : ''}
      </div>
      ${b ? bkNotesBox(b) : ''}
    </div>
    ${next.length ? `<h3 class="bk-h">Up next</h3><div class="bk-next">${next.map((x) => { const [bg, fg] = bkCover(x); return `
      <div class="bk-lie" style="--bg:${bg};--fg:${fg}"><span><b>${esc(x.title)}</b><small>${[x.author, `${x.chapters} chapters`].filter(Boolean).map(esc).join(' · ')}</small></span>
        ${now ? '' : `<button class="btn small" data-action="bk-start" data-id="${x.id}">Start</button>`}<button class="x" data-action="delete-book" data-id="${x.id}" aria-label="Delete ${esc(x.title)}">${icon('close')}</button></div>`; }).join('')}</div>` : ''}
    ${shelf.length ? `<h3 class="bk-h">Our shelf</h3><div class="bk-shelf">${shelf.map((x) => { const [bg, fg] = bkCover(x); return `
      <button class="bk-spine ${x === b ? 'on' : ''}" style="--bg:${bg};--fg:${fg};--h:${150 + seeded(x.id + 'h', 4) * 8}px" data-action="bk-open" data-id="${x.id}" aria-label="${esc(x.title)}, ${pzFmt(bkAvg(x))} out of 5"><b>${esc(x.title)}</b><span>${bkStar(true)}${pzFmt(bkAvg(x))}</span></button>`; }).join('')}</div>` : ''}
    </section>`;
}
async function saveMark(id, change) {
  const me = state.user.id, was = state.bookMarks.find((m) => m.book_id === id && m.user_id === me);
  const row = { book_id: id, user_id: me, chapter: 0, stars: null, ...was, ...change };
  state.bookMarks = [...state.bookMarks.filter((m) => m !== was), row]; render();
  const { error } = await sb.from('book_marks').upsert({ book_id: id, user_id: me, chapter: row.chapter, stars: row.stars }, { onConflict: 'book_id,user_id' });
  if (error) throw error;
}
// One more chapter read (press and hold, like +1 episode). Says so when it opens a note.
async function bookPlus(id) {
  const b = state.books.find((x) => x.id === id); if (!b) return;
  const ch = Math.min(b.chapters, bkAt(b, state.user.id) + 1);
  const n = bkNotes(b).filter((x) => !isMe(x.author) && x.chapter === ch).length;
  const level = bkAt(b, partnerId()) === ch;
  flash(n ? `${nameOf(partnerId())}'s ${n === 1 ? 'note' : 'notes'} on chapter ${ch} just opened 📖` : ch === b.chapters ? (level ? 'You both finished it! 🎉' : 'You finished it! 🎉') : level ? `Chapter ${ch} done. You're on the same chapter! 📖` : `Chapter ${ch} done 📖`);
  await saveMark(id, { chapter: ch });
}

// La cuenta: split what a day out cost ─
// One receipt per outing, with a line for the food, an activity or the parking, each with its own payer. You settle up
// after each one. Amounts are kept in cents. A bill is halved, or it's a treat and nobody owes anything.
const BILL_CUR = 'HK$';
const BILL_KINDS = { food: 'Food', activity: 'Activity', parking: 'Parking' };
const money = (c) => `${BILL_CUR}${(Math.abs(c) / 100).toLocaleString('en', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
const plainMoney = (c) => (c % 100 ? (c / 100).toFixed(2) : String(c / 100));
const cents = (t) => { const n = Number(String(t).replace(/[^\d.]/g, '')); return Number.isFinite(n) ? Math.round(n * 100) : 0; };
const billPaid = (b, uid) => b.lines.reduce((n, l) => n + (l.paid_by === uid ? l.amount : 0), 0);
const billTotal = (b) => b.lines.reduce((n, l) => n + l.amount, 0);
// Above zero: your partner owes you. Below: you owe them. A stray cent stays with whoever paid more.
const billNet = (b) => (b.split === 'treat' ? 0 : Math.trunc((billPaid(b, state.user.id) - billPaid(b, partnerId())) / 2));
const billsOpen = () => state.bills.filter((b) => !b.settled_at);
const billShown = () => state.bills.find((b) => b.id === state.billOpen) || billsOpen()[0];
const billDay = (b) => new Date(`${b.ate_on}T12:00:00`).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
function billSays(b) {
  const n = b && !b.settled_at ? billNet(b) : 0, her = partnerId(), p = esc(nameOf(her));
  if (n) return n > 0 ? `${p} owes you ${money(n)}` : `You owe ${p} ${money(n)}`;
  if (b && !b.settled_at && b.split === 'treat') return !billPaid(b, her) ? 'This one’s on you' : !billPaid(b, state.user.id) ? `This one’s on ${p}` : 'You treated each other';
  return 'You’re even';
}
function billSettle(b) {
  if (!b || b.settled_at) return '';
  const n = billNet(b), p = esc(nameOf(partnerId()));
  return `<button class="btn dark hold-btn" data-hold="bill-settle" data-id="${b.id}" aria-label="Hold to settle this bill"><span>${n > 0 ? `${p} paid me back` : n < 0 ? `I paid ${p} back` : 'Put it away'}</span><small>hold</small></button>`;
}
// The printed bits that make it a receipt: a number, who served you, a tip nobody has to split, a thank-you and a barcode.
const BILL_TIPS = ['1 besito', '2 besitos', '1 abrazo largo', '1 beso de esquimal', 'Besos infinitos'];
const BILL_BYES = ['¡Gracias por venir, bebé!', 'Vuelvan pronto, tortolitos', 'Mesa para dos, siempre', 'Contigo hasta el postre', 'No se aceptan devoluciones de besos'];
const billNo = (b) => [...state.bills].sort((x, y) => new Date(x.created_at) - new Date(y.created_at)).indexOf(b) + 1;
function billBars(id) {
  let x = 0, d = '';
  for (let i = 0; x < 196; i++) { const w = 1 + seeded(`${id}b${i}`, 4); d += `M${x} 0h${w}v40h-${w}z`; x += w + 1 + seeded(`${id}g${i}`, 3); }
  return `<svg class="bl-bars" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
let billPrinted = { id: null, at: 0 };   // a new bill prints out, once
// The receipt machine. The end of the paper always says La cuenta: with no bill that's the bit left sticking out of the
// slot, and a new bill feeds out from there.
const BILL_TAIL = '<div class="bl-tail"><b>La cuenta</b></div>';
const billMachine = (paper, cls = '') => `<div class="bl-rc ${cls}">
    <div class="bl-machine" aria-hidden="true"><i class="bl-lid"></i><i class="bl-led"></i><i class="bl-keys"></i><i class="bl-slot"></i></div>
    <div class="bl-out"><div class="bl-feed"><div class="bl-paper ${cls}">${paper}</div></div></div></div>`;
// Printing: the paper comes out one text line at a time with a tiny jerk, rests between the parts of the receipt, and
// the machine buzzes only while it feeds. Each redraw picks the animation up where it was.
const FEED_LINE = 14, FEED_MS = 34, FEED_REST = 90, FEED_WAIT = 320;
function billFeed() {
  const rc = app.querySelector('.bl-rc'), at = billPrinted.at, gone = Date.now() - at;
  if (!rc || !at || billShown()?.id !== billPrinted.id || gone > 9000 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (isWide()) return;   // iPad on its side lays the receipt across two columns, which the line-by-line feed can't follow
  const paper = rc.querySelector('.bl-paper'), feed = rc.querySelector('.bl-feed'), box = rc.querySelector('.bl-machine');
  const start = paper.querySelector('.bl-tail').offsetTop;   // this much is still inside
  const stops = [...paper.children].map((el) => el.offsetTop).filter((y) => y > 0 && y < start).concat(0).sort((x, y) => y - x);
  const y = [[0, start], [FEED_WAIT, start]], buzz = [[0, 0], [FEED_WAIT, 0]];   // [ms, px]
  let t = FEED_WAIT, from = start;
  for (const to of new Set(stops)) {
    const n = Math.max(1, Math.round((from - to) / FEED_LINE)), step = (from - to) / n;
    for (let i = 1; i <= n; i++) {
      y.push([t + FEED_MS * .55, from - step * i], [t + FEED_MS, from - step * i]);
      buzz.push([t + FEED_MS * .4, i % 2 ? 1.2 : -.6], [t + FEED_MS, 0]);
      t += FEED_MS;
    }
    from = to; t += to ? FEED_REST : 0; y.push([t, from]); buzz.push([t, 0]);
  }
  if (gone > t) return;
  // Glide to the machine so you see it come out. A redraw right after adding (the save coming back) stops a glide, so it starts again.
  if (gone < 1200) requestAnimationFrame(() => {
    if (!rc.isConnected) return;
    const own = isWide() && rc.closest('.plans-cols > section');   // iPad on its side: only the box scrolls, never the page
    if (own) own.scrollTo({ top: own.scrollTop + rc.getBoundingClientRect().top - own.getBoundingClientRect().top - 12, behavior: 'smooth' });
    else rc.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  const play = (el, frames, css) => { const a = el.animate(frames.map(([ms, v]) => ({ offset: Math.min(1, ms / t), transform: css(v) })), { duration: t, fill: 'backwards' }); a.currentTime = gone; return a; };
  play(feed, y, (v) => `translateY(${-v.toFixed(2)}px)`);
  rc.classList.add('printing');
  play(box, buzz, (v) => `translateY(${v}px)`).onfinish = () => rc.classList.remove('printing');
}
function billReceipt(b) {
  const me = state.user.id, her = partnerId(), p = esc(nameOf(her)), id = b.id, done = !!b.settled_at, dis = done ? 'disabled' : '', n = billNet(b), sum = billTotal(b);
  const shareOf = (u) => (b.split === 'treat' ? billPaid(b, u) : billPaid(b, u) - (u === me ? n : -n));
  const line = (l, i) => { const k = BILL_KINDS[l.kind] || 'Other'; return `<div class="bl-ln ${l.amount >= 1e6 ? 'big' : ''}"><span>${k}</span>
      <label>${BILL_CUR}<input data-bill-amount="${i}" data-id="${id}" ${l.id === billTyping ? 'data-keep="bl-amount"' : ''} value="${l.amount ? plainMoney(l.amount) : ''}" placeholder="0" size="4" inputmode="decimal" maxlength="9" autocomplete="off" aria-label="${k} amount" ${dis}></label>
      <div class="bl-seg faces" role="group" aria-label="Who paid for ${k.toLowerCase()}">${[me, her].map((u) => `<button data-action="bill-paid" data-id="${id}" data-n="${i}" data-u="${u}" aria-pressed="${l.paid_by === u}" aria-label="${u === me ? 'You' : esc(nameOf(u))}" ${dis}>${mini(u, 'none')}</button>`).join('')}</div>
      ${done || b.lines.length < 2 ? '' : `<button class="x" data-action="bill-unline" data-id="${id}" data-n="${i}" aria-label="Remove ${k.toLowerCase()}">${icon('close')}</button>`}</div>`; };
  const seg = (k, t) => `<button data-action="bill-split" data-id="${id}" data-k="${k}" aria-pressed="${b.split === k}" ${dis}>${t}</button>`;
  return billMachine(`
    <button class="x bl-x" data-action="delete-bill" data-id="${id}" aria-label="Delete ${esc(b.place)}">${icon('close')}</button>
    <div class="bl-logo" aria-hidden="true">${[me, her].sort((x) => (kindOf(x) === 'arch' ? -1 : 1)).map((u) => `<span>${charFor(u, 'none')}</span>`).join('')}</div>
    <h3>${esc(b.place)}</h3>
    <div class="bl-meta"><span>Recibo Nº ${String(billNo(b)).padStart(4, '0')}</span><span>${billDay(b)}</span><span>Mesa para 2</span><span>Te atendió: ${esc(nameOf(b.added_by || me))}</span></div>
    ${done ? '<p class="bl-stamp">¡Pagado!</p>' : ''}
    <div class="bl-lines ${done || b.lines.length < 2 ? '' : 'more'}"><small class="bl-by">Paid by</small>${b.lines.map(line).join('')}</div>
    ${done ? '' : `<div class="bl-adds">${Object.entries(BILL_KINDS).map(([k, t]) => `<button data-action="bill-line" data-id="${id}" data-k="${k}">+ ${t}</button>`).join('')}</div>`}
    <p class="bl-tip"><span>Propina</span><i></i><span>${BILL_TIPS[seeded(id + 'tip', BILL_TIPS.length)]}</span></p>
    <p class="bl-sum"><span>Total</span><b>${money(sum)}</b></p>
    <div class="bl-seg" role="group" aria-label="How to split it">${seg('half', 'Half and half')}${seg('treat', 'A treat')}</div>
    <div class="bl-shares ${sum >= 2e6 ? 'big' : ''}">${[me, her].map((u) => `<span>${mini(u, 'none')}<span><small>${u === me ? 'Your share' : `${p}’s share`}</small><b>${money(shareOf(u))}</b></span></span>`).join('')}</div>
    <div class="bl-end"><b>${billSays(b)}</b>${billSettle(b)}</div>
    ${done ? `<button class="link bl-undo" data-action="bill-unsettle" data-id="${id}">Not settled after all</button>` : ''}
    <div class="bl-bye"><p>${BILL_BYES[seeded(id + 'bye', BILL_BYES.length)]}</p>${billBars(id)}<small>${String(id).replace(/\W/g, '').slice(0, 12).toUpperCase().split('').join(' ')}</small></div>
    ${BILL_TAIL}`);
}
function billsSection(head = '') {
  const b = billShown(), open = billsOpen(), done = state.bills.filter((x) => x.settled_at), kind = state.billKind || 'food';
  const row = (x) => { const o = billNet(x); return `<button class="bl-slip ${x === b ? 'on' : ''}" data-action="bill-open" data-id="${x.id}" ${x === b ? 'aria-current="true"' : ''}><span><b>${esc(x.place)}</b><small>${billDay(x)} · ${money(billTotal(x))}</small></span><em>${x.settled_at || !o ? '' : `${o > 0 ? '+' : '−'}${plainMoney(Math.abs(o))}`}</em></button>`; };
  return `
    <section class="part dock-page bl">${head}
    <form class="pz-add bl-add" data-form="bill">
      <input name="place" data-keep="bl-place" placeholder="+ Where did you go?" maxlength="60" autocomplete="off" required>
      <div class="pop-kind bl-kind" role="radiogroup" aria-label="What it was for">${Object.entries(BILL_KINDS).map(([k, t]) => `<button type="button" role="radio" class="${k === kind ? 'on' : ''}" aria-checked="${k === kind}" data-action="bill-kind" data-k="${k}">${t}</button>`).join('')}</div>
      <div class="pz-r"><label class="bl-amt">${BILL_CUR}<input name="total" data-keep="bl-total" inputmode="decimal" placeholder="Total" maxlength="9" autocomplete="off" required aria-label="Total paid"></label>${dateChip('bl-date', `max="${dateKey()}"`, dateKey())}<button class="btn dark small">Add</button></div>
    </form>
    <div class="bl-cols ${state.bills.length > 1 ? '' : 'one'}">
      ${b ? billReceipt(b) : `${billMachine(BILL_TAIL, 'none')}<p class="bl-how">Add where you went and what it cost, and it prints here. You can put food, an activity and parking on the same bill, even if you each paid for some of it.</p>`}
      <div class="bl-lists">${open.length > 1 || (open.length && b?.settled_at) ? `<div class="bl-list"><h3 class="bk-h">Not paid back yet</h3>${open.map(row).join('')}</div>` : ''}
        ${done.length ? `<details class="bl-list" data-open="bills" ${state.openLists.bills ? 'open' : ''}><summary>Settled · ${done.length}</summary>${done.map(row).join('')}</details>` : ''}</div>
    </div>
    </section>`;
}
async function saveBill(id, change) {
  const b = state.bills.find((x) => x.id === id); if (!b) return;
  Object.assign(b, change); render();
  const { error } = await sb.from('bills').update(change).eq('id', id); if (error) throw error;
}
const saveBillLine = (id, n, change) => { const b = state.bills.find((x) => x.id === id); return b && saveBill(id, { lines: b.lines.map((l, i) => (i === n ? { ...l, ...change } : l)) }); };
async function settleBill(id) {
  state.billOpen = id; flash('Settled. You’re even! 💸');   // stays open, so you see it land
  await saveBill(id, { settled_at: new Date().toISOString() });
  notify('paid', id);
}
// Typing an amount: it saves when you leave the box. The redraw waits a moment, so a tap that ended the typing (say on a
// face) still lands, and the box you moved on to keeps the cursor.
let billTyping = null;   // the line whose amount you're in
const billLineOf = (el) => state.bills.find((b) => b.id === el.dataset.id)?.lines[Number(el.dataset.billAmount)];
app.addEventListener('focusin', (ev) => {
  if (!ev.target.matches?.('[data-bill-amount]')) return;
  billTyping = billLineOf(ev.target)?.id ?? null; ev.target.dataset.keep = 'bl-amount';
});
app.addEventListener('focusout', (ev) => {
  const el = ev.target; if (!el.matches?.('[data-bill-amount]')) return;
  const l = billLineOf(el), amount = Math.min(cents(el.value), 99999999); if (!l || !el.isConnected) return;
  billTyping = null; delete el.dataset.keep;
  if (amount === l.amount) return;
  l.amount = amount; setTimeout(render, 300);
  const b = state.bills.find((x) => x.id === el.dataset.id);
  sb.from('bills').update({ lines: b.lines }).eq('id', b.id).then(({ error }) => { if (error) fail(error); }, fail);
});
app.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.matches?.('[data-bill-amount]')) ev.target.blur(); });

// Our dates has a row of tabs that scrolls sideways, so more sections can join later. On iPhone (and iPad upright)
// you tap a tab or swipe the page left and right; on iPad on its side the sections sit side by side as cards,
// three on screen with the next peeking in, and you swipe the row along (a tab scrolls to its card).
const DATE_TABS = [['bills', 'La cuenta', '🧾'], ['coming', 'Countdowns', '🗓️'], ['been', 'Been on', '📸'], ['pizza', 'Pizza', '🍕'], ['watch', 'Watch list', '🍿'], ['books', 'Book club', '📚']];
function goSeg(seg, dir) {
  state.seg = seg; state.slideDir = dir; state.message = '';
  history.replaceState(null, '', `#plans/${seg}`);
  render(); window.scrollTo(0, 0);
}
// The arrows either side (the round ones on the screen edge, and the little ones in the tab bar) spring out when
// there's a section that way and snap back in at the end of the row, with the same twang as the scroll bar, so on
// iPhone the bar and the arrow it bends around move as one. Kept outside the page, so a redraw picks up mid-spring.
const dtSpring = (k) => (k > .7 ? 0 : Math.exp(-k / .11) * Math.cos(k * 2 * Math.PI / .3));   // 1 → 0, a touch past, settles
let dtEnds = null;
function dtArrows(left, right) {
  const now = performance.now(), want = { l: left ? 1 : 0, r: right ? 1 : 0 };
  if (!dtEnds) dtEnds = { l: { to: want.l, from: want.l, t0: 0 }, r: { to: want.r, from: want.r, t0: 0 }, raf: 0 };
  const at = (e, t) => e.to + (e.from - e.to) * dtSpring(Math.max(0, t - e.t0) / 1000);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const k of ['l', 'r']) { const e = dtEnds[k]; if (e.to !== want[k]) { e.from = still ? want[k] : at(e, now); e.to = want[k]; e.t0 = now; } }
  const draw = (t) => {
    if (!dtEnds) return;
    let moving = false;
    for (const k of ['l', 'r']) {
      const e = dtEnds[k], v = at(e, t); moving ||= e.from !== e.to && t - e.t0 < 700;
      app.querySelectorAll(`.dt-edges .dt-edge.${k}, .view-plans .dt-wrap .dt-arrow.${k}`).forEach((el) => { el.style.setProperty('--v', Math.max(0, v).toFixed(3)); el.toggleAttribute('hidden', !e.to); });
    }
    cancelAnimationFrame(dtEnds.raf);
    if (moving) dtEnds.raf = requestAnimationFrame(draw);
  };
  draw(now);
}
// After each redraw: keep the tabs and the iPad row where they were, and bring the open tab into view.
function setupDateTabs(prev) {
  const strip = app.querySelector('.dtabs'); if (!strip) return;
  if (!isWide()) dtArrows(PLAN_SEGS.indexOf(state.seg) > 0, PLAN_SEGS.indexOf(state.seg) < PLAN_SEGS.length - 1);
  const row = app.querySelector('.plans-cols');
  if (row && prev.row != null) row.scrollLeft = prev.row;
  // Opened fresh on iPad on its side (say from a link to the Book club): start at the box you asked for.
  else if (row && isWide()) { const c = row.querySelectorAll(':scope > section')[PLAN_SEGS.indexOf(state.seg)]; if (c) { row.style.scrollBehavior = 'auto'; row.scrollLeft = wideStopFor(row, PLAN_SEGS.indexOf(state.seg)); } }
  // The lighter bubble behind the open section slides over from where it was.
  const hi = strip.querySelector('.dt-hi');
  const place = (b, anim) => { if (!b || !hi) return; hi.style.transition = anim ? '' : 'none';
    hi.style.width = `${b.offsetWidth}px`; hi.style.transform = `translateX(${b.offsetLeft}px)`; lastDateHi = b.dataset.go; };
  const mark = (k) => strip.querySelectorAll('button').forEach((b) => { const on = b.dataset.go === `plans/${k}`; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) place(b, true); });
  const was = lastDateHi && strip.querySelector(`[data-go="${lastDateHi}"]`);
  place(was || strip.querySelector('.on'), false);
  if (was && was !== strip.querySelector('.on') && !(row && isWide())) requestAnimationFrame(() => requestAnimationFrame(() => place(strip.querySelector('.on'), true)));
  if (prev.strip != null) strip.scrollLeft = prev.strip;
  const on = strip.querySelector('.on');
  if (on && prev.seg !== state.seg) {
    const left = on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2;
    prev.strip == null ? (strip.scrollLeft = left) : strip.scrollTo({ left, behavior: 'smooth' });
  }
  // iPhone: the first few visits the page gives a small nudge sideways, so you know it swipes.
  const page = app.querySelector('.dt-page');
  if (page && prev.seg == null && state.seg !== 'watch') {   // not on the Watch list: a moving page would drag the pinned bucket about
    const seen = Number(localStorage.getItem('us-dt-nudge') || 0);
    if (seen < 3) { localStorage.setItem('us-dt-nudge', String(seen + 1)); page.classList.add('dt-nudge'); }
  }
  if (!row) return;
  if (isWide()) { wideDates(row, strip, hi); return; }
  // iPad: the tab of the card at the left edge is the lit one.
  const cards = [...row.children];
  cards.forEach((c, i) => { c.dataset.seg = PLAN_SEGS[i]; });
  // At the end of the row the last cards can't reach the left edge, so a fully visible open tab stays lit.
  const lit = () => {
    if (Date.now() < (row._jumpUntil || 0)) return;
    const x = row.scrollLeft, base = cards[0].offsetLeft;
    const seen = (c) => c.offsetLeft - base >= x - 4 && c.offsetLeft - base + c.offsetWidth <= x + row.clientWidth + 4;
    const cur = cards.find((c) => c.dataset.seg === state.seg);
    const atEnd = x >= row.scrollWidth - row.clientWidth - 4;
    const c = atEnd && cur && seen(cur) ? cur : cards.reduce((a, el) => (Math.abs(el.offsetLeft - base - x) < Math.abs(a.offsetLeft - base - x) ? el : a), cards[0]);
    const k = c.dataset.seg; if (k && k !== state.seg) { state.seg = k; history.replaceState(null, '', `#plans/${k}`); } mark(state.seg);
  };
  row.addEventListener('scroll', () => { clearTimeout(row._t); row._t = setTimeout(lit, 120); }, { passive: true });
  row._mark = mark;
}
// iPad on its side: two boxes side by side under one long tab bar (the iPhone's pill, stretched across both). The
// bubble covers the tabs of the two boxes on screen and slides along as the row scrolls; the arrows at the pill's
// ends step the row over by one. The page itself doesn't scroll: the boxes fill the screen and scroll inside.
// iPad on its side: where the row of Our dates boxes can rest. Never with half a full-width box (La cuenta, Book club)
// cut off at the right edge of the screen.
function wideStops(row) {
  const cards = [...row.querySelectorAll(':scope > section')], base = cards[0].offsetLeft, W = row.clientWidth, max = row.scrollWidth - W;
  const rights = cards.map((c) => c.offsetLeft - base + c.offsetWidth);
  return cards.map((c) => Math.min(c.offsetLeft - base, max)).filter((v) => v >= max - 4 || rights.some((r) => Math.abs(r - v - W) < 6));
}
// the resting place that shows box i whole
function wideStopFor(row, i) {
  const c = row.querySelectorAll(':scope > section')[i]; if (!c) return 0;
  const l = c.offsetLeft - row.firstElementChild.offsetLeft, r = l + c.offsetWidth;
  const stops = wideStops(row), fit = stops.filter((v) => v <= l + 4 && v + row.clientWidth >= r - 4);
  return fit.length ? fit[fit.length - 1] : stops.reduce((a, v) => (Math.abs(v - l) < Math.abs(a - l) ? v : a), stops[0]);
}
function wideDates(row, strip, hi) {
  const cards = [...row.querySelectorAll(':scope > section')], tabs = [...strip.querySelectorAll('button')];
  cards.forEach((c, i) => { c.dataset.seg = PLAN_SEGS[i]; });
  // --z: how much taller the boxes are than on an 11" iPad, so the pictures in them grow into the room on bigger ones
  const fit = () => { const h = Math.max(360, Math.floor(innerHeight - row.getBoundingClientRect().top - scrollY - 24));
    row.style.height = `${h}px`; row.style.setProperty('--z', Math.min(1.5, Math.max(.8, h / 546)).toFixed(3)); };
  fit();
  // Boxes can be one or two screen-halves wide (La cuenta and Book club take the whole width), so the bubble follows
  // the actual boxes: its left end tracks the box at the left edge of the screen, its right end the one at the right.
  let lastX = null, ends = null;
  const span = (anim) => {
    const x = row.scrollLeft, W = row.clientWidth, max = Math.max(0, row.scrollWidth - W), base = cards[0].offsetLeft;
    const L = cards.map((c) => c.offsetLeft - base), R = cards.map((c, n) => L[n] + c.offsetWidth);
    const at = (edges, v) => { let i = 0; while (i < edges.length - 2 && edges[i + 1] <= v) i++; const f = Math.min(1, Math.max(0, (v - edges[i]) / Math.max(1, edges[i + 1] - edges[i]))); return [i, f]; };
    const [i, fi] = at(L, x), [j, fj] = at(R, x + W);
    const tl = (n) => tabs[n].offsetLeft, tr = (n) => tabs[n].offsetLeft + tabs[n].offsetWidth;
    const left = tl(i) + (tl(Math.min(tabs.length - 1, i + 1)) - tl(i)) * fi;
    const right = tr(j) + (tr(Math.min(tabs.length - 1, j + 1)) - tr(j)) * fj;
    if (hi) { hi.style.transition = anim ? '' : 'none'; hi.style.width = `${right - left}px`; hi.style.transform = `translateX(${left}px)`; }
    // lit: the boxes that are mostly on screen
    const seen = cards.map((c, n) => Math.min(R[n], x + W) - Math.max(L[n], x) > c.offsetWidth * .5);
    tabs.forEach((t, n) => { const on = !!seen[n]; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    // An arrow tucks away as the row sets off on its last step to that end, and is back as soon as it leaves.
    const dx = lastX == null ? 0 : x - lastX, stops = wideStops(row), toL = .85 * stops[1], toR = .85 * (stops.at(-1) - stops.at(-2)); lastX = x;
    ends = [dx < 0 ? x < toL : dx > 0 ? x < 8 : x < 4 || (ends?.[0] && x < toL), dx > 0 ? max - x < toR : dx < 0 ? max - x < 8 : max - x < 4 || (ends?.[1] && max - x < toR)];
    dtArrows(!ends[0], !ends[1]);
    const k = Math.max(0, seen.indexOf(true)), seg = PLAN_SEGS[k];
    if (seg && seg !== state.seg) { state.seg = seg; history.replaceState(null, '', `#plans/${seg}`); }
  };
  span(false);
  row.addEventListener('scroll', () => { cancelAnimationFrame(row._raf); row._raf = requestAnimationFrame(() => span(false)); }, { passive: true });
  row._mark = () => {};
  if (!wideDates.bound) { wideDates.bound = true; addEventListener('resize', () => { const r = app.querySelector('.plans-cols'); if (r && isWide()) { r.style.height = ''; setupDateTabs({}); } }); }
}
// iPhone (and iPad upright): the sections sit side by side like a carousel. Swipe and the page follows your finger
// with the next section already there beside it; let go past a third of the way, or with a flick, and it carries
// on across; otherwise it springs back. Tapping a tab or an edge arrow glides across the same way.
// It only takes over once the move is clearly sideways, so scrolling up and down works as before.
const DT_GAP = 24;
// The edge arrows' bubble: one smooth bump out of the screen edge, round like the arrow's 20px circle at its tip and
// easing out into the edge above and below with no corners (a bell curve). The scroll bar follows the same curve at
// an even gap (see pageBarPath). Drawn for the right edge, in a 32×150 box; the left one is mirrored.
const BUMP_H = 150, BUMP_BASE = 33, BUMP_TIP = 6, BUMP_S2 = 20 * (33 - 6);   // base sits just off screen; the tip's curve matches the 20px circle
const bumpX = (y) => BUMP_BASE - (BUMP_BASE - BUMP_TIP) * Math.exp(-((y - BUMP_H / 2) ** 2) / (2 * BUMP_S2));
const bumpSlope = (y) => (BUMP_BASE - BUMP_TIP) * Math.exp(-((y - BUMP_H / 2) ** 2) / (2 * BUMP_S2)) * (y - BUMP_H / 2) / BUMP_S2;
const DT_BUMP = (() => {
  const pts = [];
  for (let y = 0; y <= BUMP_H; y += 2) pts.push(`${bumpX(y).toFixed(2)} ${y}`);
  return `<svg class="dt-bump" viewBox="0 0 32 ${BUMP_H}" aria-hidden="true"><path d="M44 0L${pts.join('L')}L44 ${BUMP_H}Z"/></svg>`;
})();
let dsw = null;
// The next section always opens at its top. If you've scrolled down, it has to be there already while it slides in,
// or the page would jump up the moment it lands:
// - scrolled past the tabs: the next section waits beside you at its top, with its own copy of the heading and tabs,
//   so a whole fresh page slides in and nothing moves when it lands;
// - scrolled only a little (the tabs are still in sight): the page eases back up to the top as it glides across.
const dtHead = (page) => [...page.parentElement.children].slice(0, [...page.parentElement.children].indexOf(page)).filter((el) => el.matches('.top, .hl, .dt-wrap'));
function dtGhostHead(g, page, j) {
  dtHead(page).forEach((el) => {
    const c = el.cloneNode(true), cs = getComputedStyle(el);
    c.style.cssText += `;position:absolute;box-sizing:border-box;margin:0;right:auto;bottom:auto;padding:${cs.padding};width:${el.offsetWidth}px;height:${el.offsetHeight}px;left:${el.offsetLeft - page.offsetLeft}px;top:${el.offsetTop - page.offsetTop}px`;
    g.appendChild(c);
    if (!el.matches('.dt-wrap')) return;
    // Its tabs already show the section you're going to (dtArrows springs its arrows along with the real ones).
    const strip = c.querySelector('.dtabs'), hi = c.querySelector('.dt-hi'), b = strip.querySelector(`[data-go="plans/${PLAN_SEGS[j]}"]`);
    strip.querySelectorAll('button').forEach((t) => { t.style.transition = 'none'; t.classList.toggle('on', t === b); });
    hi.style.transition = 'none'; hi.style.width = `${b.offsetWidth}px`; hi.style.transform = `translateX(${b.offsetLeft}px)`;
    strip.scrollLeft = b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2;
  });
}
// Draw section j beside the page (side -1 = left, 1 = right), moving with it.
function dtGhost(page, j, side) {
  const g = document.createElement('div');
  g.className = 'dt-page dt-ghost';   // laid out as a page of its own, so it's the same width and shape as when it lands
  g.setAttribute('aria-hidden', 'true'); g.inert = true;
  g.style.left = `calc(${side * 100}% + ${side * DT_GAP}px)`;
  g.innerHTML = planSection(PLAN_SEGS[j]);
  page.appendChild(g);
  depGhost(g, page);
  const tabs = app.querySelector('.dt-wrap');
  if (scrollY > 0 && tabs.getBoundingClientRect().bottom < 70) { g.classList.add('dt-top'); g.style.top = `${scrollY}px`; dtGhostHead(g, page, j); }
  return g;
}
// The popcorn bucket is pinned to the bottom of the screen, which a moving page would break, so while the page
// moves it waits just outside it and is slid along by hand.
function dtLiftArt(page, side) {
  return [...page.querySelectorAll('.pop-art')].map((el) => {
    const home = [el.parentNode, el.nextSibling], off = el.closest('.dt-ghost') ? side * (page.offsetWidth + DT_GAP) : 0;
    app.insertBefore(el, app.firstChild);   // before the page, so the popcorn stays behind the add box as it does at rest
    return { el, home, off };
  });
}
// The lighter bubble in the tab bar slides between the two tabs as far as the page has moved.
function dtHi(d, x, ease) {
  const strip = app.querySelector('.dtabs'), hi = strip?.querySelector('.dt-hi'); if (!hi) return;
  const i = PLAN_SEGS.indexOf(state.seg), a = strip.querySelector(`[data-go="plans/${PLAN_SEGS[i]}"]`);
  const b = d.side && strip.querySelector(`[data-go="plans/${PLAN_SEGS[d.to ?? i + d.side]}"]`) || a; if (!a) return;
  const f = Math.min(1, Math.abs(x) / (d.page.offsetWidth + DT_GAP));
  hi.style.transition = ease ? `transform ${ease}, width ${ease}` : 'none';
  hi.style.width = `${a.offsetWidth + (b.offsetWidth - a.offsetWidth) * f}px`;
  hi.style.transform = `translateX(${a.offsetLeft + (b.offsetLeft - a.offsetLeft) * f}px)`;
  strip.querySelectorAll('button').forEach((el) => el.classList.toggle('on', el === (f > .5 ? b : a)));
  // The strip itself scrolls along with the page too, so it's already where the new tab wants it when you land
  // (instead of shifting over after the page has stopped).
  const max = strip.scrollWidth - strip.clientWidth;
  const aim = (el) => Math.min(max, Math.max(0, el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2));
  const to = aim(a) + (aim(b) - aim(a)) * f;
  cancelAnimationFrame(strip._glide);
  const ms = ease ? parseFloat(ease) * (/^[\d.]+ms/.test(ease) ? 1 : 1000) : 0;
  if (!ms) { strip.scrollLeft = to; return; }
  const from = strip.scrollLeft, t0 = performance.now();
  const step = (now) => { const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3;
    strip.scrollLeft = from + (to - from) * e; if (k < 1) strip._glide = requestAnimationFrame(step); };
  strip._glide = requestAnimationFrame(step);
}
function dtMove(d, x, ease = '') {
  dtHi(d, x, ease);
  d.page.style.transition = ease ? `transform ${ease}` : 'none';
  d.page.style.transform = `translate(${x}px, ${d.up || 0}px)`;
  const g = d.page.querySelector('.dt-top'); if (g) g.style.top = `${Math.max(0, scrollY)}px`;   // in case the page was still coasting
  d.arts.forEach((a) => { a.el.style.transition = ease ? `transform ${ease}` : 'none'; a.el.style.transform = `translateX(calc(-50% + ${a.off + x}px))`; });
}
// Glide across to section j (the page and the one beside it move together), then show it for real.
function dtGlide(d, j, ms = 340) {
  const w = d.page.offsetWidth + DT_GAP;
  const ease = `${ms}ms cubic-bezier(.2,.75,.25,1)`, g = d.page.querySelector('.dt-ghost');
  navigator.vibrate?.(8);
  // The arrows (and the scroll bar's bend round the right one) set off with the glide, not once it's landed.
  dtArrows(j > 0, j < PLAN_SEGS.length - 1);
  const bar = document.querySelector('.page-bar'); if (bar) pageBarBend(bar);
  if (scrollY > 0) {
    if (!g?.matches('.dt-top')) { d.up = scrollY; dtHead(d.page).forEach((el) => { el.style.transition = `transform ${ease}`; el.style.transform = `translateY(${d.up}px)`; }); }
    const now = d.page.querySelector(':scope > section'), next = g?.querySelector(':scope > section');
    // The Watch list page has its own room at the bottom, so measure that too (put straight back, before anything's drawn).
    const main = d.page.parentElement, was = main.className, foot = () => parseFloat(getComputedStyle(main).paddingBottom), f0 = foot();
    main.classList.toggle('view-pop', PLAN_SEGS[j] === 'watch'); const df = foot() - f0; main.className = was;
    if (now && next) pageBarHome(next.offsetHeight - now.offsetHeight + df, ms);
  }
  dtMove(d, -d.side * w, ease);
  // Swap in the real section once the glide has truly stopped, even if the phone was busy and it started late.
  let landed = false;
  const land = () => { if (landed) return; landed = true;
    pageBarHome(0, 0); d.arts.forEach((a) => a.el.remove()); state.dtGlided = true; lastDateHi = `plans/${PLAN_SEGS[j]}`; goSeg(PLAN_SEGS[j], null); };
  d.page.addEventListener('transitionend', (ev) => { if (ev.target === d.page && ev.propertyName === 'transform') land(); });
  setTimeout(land, ms + 250);
}
function dtGo(j) {
  const page = app.querySelector('.dt-page'), i = PLAN_SEGS.indexOf(state.seg);
  if (!page || j === i || j < 0 || j >= PLAN_SEGS.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { goSeg(PLAN_SEGS[j], null); return; }
  const side = j > i ? 1 : -1;
  page.querySelector('.dt-ghost')?.remove();
  dtGhost(page, j, side);
  const d = { page, side, to: j, arts: dtLiftArt(page, side) };
  dtMove(d, 0);
  requestAnimationFrame(() => dtGlide(d, j, 380));
}
app.addEventListener('touchstart', (ev) => {
  dsw = null;
  if (state.tab !== 'plans' || isWide() || ev.touches.length > 1) return;
  if (ev.target.closest('.dtabs, input, textarea, select, [data-hold], .x.armed')) return;
  const page = app.querySelector('.dt-page'); if (!page) return;
  const t = ev.touches[0]; dsw = { x: t.clientX, y: t.clientY, dx: 0, on: false, page, side: 0, ghost: null, arts: [], v: 0, lx: t.clientX, lt: ev.timeStamp };
}, { passive: true });
app.addEventListener('touchmove', (ev) => {
  if (!dsw) return;
  const t = ev.touches[0], dx = t.clientX - dsw.x, dy = t.clientY - dsw.y;
  if (!dsw.on) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { dsw = null; return; }
    if (Math.abs(dx) < 10) return;
    dsw.on = true; dsw.x += Math.sign(dx) * 10;   // start from here, so the page doesn't jump when the swipe is recognised
    dsw.page.classList.remove('dt-nudge', 'slide-l', 'slide-r');
    dsw.page.classList.add('dt-held');
  }
  const x = t.clientX - dsw.x, side = x < 0 ? 1 : -1, j = PLAN_SEGS.indexOf(state.seg) + side;
  const has = j >= 0 && j < PLAN_SEGS.length;
  // Changing direction mid-swipe swaps which neighbour waits beside the page.
  if (has && side !== dsw.side) {
    dsw.arts.forEach((a) => { if (a.el.closest('.dt-ghost') || a.off) a.el.remove(); else a.home[0].insertBefore(a.el, a.home[1]); });
    dsw.ghost?.remove(); dsw.side = side; dsw.ghost = dtGhost(dsw.page, j, side); dsw.arts = dtLiftArt(dsw.page, side);
  }
  // Past the first or last section it only gives a little, like a rubber band.
  dsw.dx = has ? x : x / 4;
  const dt = ev.timeStamp - dsw.lt; if (dt > 0) { dsw.v = (t.clientX - dsw.lx) / dt; dsw.lx = t.clientX; dsw.lt = ev.timeStamp; }
  dtMove(dsw, dsw.dx);
}, { passive: true });
const endDateSwipe = () => {
  if (!dsw) return;
  const d = dsw; dsw = null;
  if (!d.on) return;
  const side = d.dx < 0 ? 1 : -1, j = PLAN_SEGS.indexOf(state.seg) + side, w = d.page.offsetWidth + DT_GAP;
  const flick = Math.abs(d.v) > .35 && Math.sign(d.v) === -side;
  if (j >= 0 && j < PLAN_SEGS.length && d.ghost && d.side === side && (Math.abs(d.dx) > w / 3 || flick)) {
    // The faster the flick, the quicker it finishes, so it keeps the speed of your finger.
    const left = w - Math.abs(d.dx), ms = Math.round(Math.max(170, Math.min(380, left / Math.max(Math.abs(d.v), .9))));
    dtGlide(d, j, ms); return;
  }
  dtMove(d, 0, '.32s cubic-bezier(.2,.9,.3,1.15)');
  setTimeout(() => { if (dsw) return; d.ghost?.remove(); d.arts.forEach((a) => { if (a.off) a.el.remove(); else { a.el.style.transform = ''; a.el.style.transition = ''; a.home[0].insertBefore(a.el, a.home[1]); } }); d.page.style.transform = ''; d.page.style.transition = ''; }, 340);
};
app.addEventListener('touchend', endDateSwipe);
app.addEventListener('touchcancel', endDateSwipe);

// One section of Our dates. Also used to draw the next section beside the page while you swipe.
function planSection(k, pcHead = () => '') {
  const cds = upcomingCountdowns();
  const been = state.ideas.filter((i) => i.done_at).sort((a, b) => new Date(b.done_at) - new Date(a.done_at));
  if (k === 'coming') return `
    <section class="part dock-page">${pcHead('Countdowns')}
    <form class="jar-add dated-add" data-form="countdown">
      <input name="title" data-keep="cd-title" placeholder="+ Add a countdown" maxlength="60" autocomplete="off" required>
      ${dateChip('cd-date', `min="${dateKey()}"`, dateKey())}
      <button class="btn dark small">Add</button>
    </form>
    <button class="link cal-link" data-action="calendar">${icon('calendar')} Show these in ${isPad() ? '' : 'iPhone '}Calendar</button>
    ${depBoard(cds)}
    </section>`;
  if (k === 'been') return `
    <section class="part dock-page">${pcHead('Been on')}
    <form class="jar-add dated-add" data-form="log-date">
      <input name="title" data-keep="log-title" placeholder="+ Where did you go?" maxlength="400" autocomplete="off" required>
      ${dateChip('log-date', `max="${dateKey()}"`, dateKey())}
      <button class="btn dark small">Add</button>
    </form>
    ${polaroidCamera(been)}
    </section>`;
  if (k === 'pizza') return pizzaSection(pcHead('Pizza'));
  if (k === 'books') return booksSection(pcHead('Book club'));
  if (k === 'bills') return billsSection(pcHead('La cuenta'));
  return watchSection(isWide() ? pcHead('Watch list') : '');
}

// Dates: what's coming, the jar, and every date you've been on ─
function plansView() {
  const cds = upcomingCountdowns();
  const ideas = state.ideas.filter((i) => !i.done_at);
  const been = state.ideas.filter((i) => i.done_at).sort((a, b) => new Date(b.done_at) - new Date(a.done_at));
  const pick = state.ideas.find((i) => i.id === state.jarPick);
  const byMonth = groupBy(been.map((i) => ({ ...i, month: new Date(i.done_at).toLocaleDateString([], { month: 'long', year: 'numeric' }) })), 'month');
  // iPad landscape: all three side by side instead of switching between them.
  const show = (k) => isWide() || state.seg === k;
  const pcHead = (t) => (isWide() ? `<h3 class="pc-h">${t}</h3>` : '');
  const slide = state.slideDir; state.slideDir = null;   // a swipe slides the next section in from that side, once
  return `
    ${topbar()}
    ${headline('Our dates.')}
    <div class="dt-wrap ${state.seg === PLAN_SEGS[0] ? 'first' : state.seg === PLAN_SEGS.at(-1) ? 'last' : ''}"><div class="dtabs" role="tablist"><i class="dt-hi" aria-hidden="true"></i>${DATE_TABS.map(([k, l]) =>
      `<button role="tab" class="${state.seg === k ? 'on' : ''}" aria-selected="${state.seg === k}" data-action="${isWide() ? 'dt-jump' : 'go'}" data-go="plans/${k}">${l}</button>`).join('')}</div>${(() => { const i = PLAN_SEGS.indexOf(state.seg);
      return `<button class="dt-arrow l" data-action="dt-step" data-n="-1" aria-label="Previous section">${icon('chevL')}</button><button class="dt-arrow r" data-action="dt-step" data-n="1" aria-label="Next section">${icon('chevR')}</button>`; })()}</div>
    <div class="dt-edges" aria-hidden="true"><button class="dt-edge l" data-action="dt-step" data-n="-1" tabindex="-1">${DT_BUMP}${icon('chevL')}</button><button class="dt-edge r" data-action="dt-step" data-n="1" tabindex="-1">${DT_BUMP}${icon('chevR')}</button></div>
    ${isWide() ? '<div class="plans-cols">' : `<div class="dt-page ${slide ? `slide-${slide}` : ''}">`}
    ${PLAN_SEGS.filter(show).map((k) => planSection(k, pcHead)).join('')}
    </div>
`;
}

function remindersSection() {
  const p = partnerId();
  const now = Date.now();
  const open = state.reminders.filter((r) => !r.done);
  const byDue = (a, b) => new Date(a.due_at) - new Date(b.due_at);
  const late = open.filter((r) => r.due_at && new Date(r.due_at) < now).sort(byDue);
  const soon = open.filter((r) => r.due_at && new Date(r.due_at) >= now).sort(byDue);
  const someday = open.filter((r) => !r.due_at);
  const done = state.reminders.filter((r) => r.done).sort((a, b) => new Date(b.done_at) - new Date(a.done_at)).slice(0, 30);
  return `
    ${sec('Reminders', late.length ? `${late.length} overdue` : `${open.length} open`, late.length ? 'late' : '')}
    <form class="rem-form" data-form="reminder">
      <input name="title" id="rem-title" data-keep="rem-title" placeholder="Add a reminder" maxlength="200" autocomplete="off" required>
      <div class="rem-opts">
        <input type="datetime-local" name="due" data-keep="rem-due" aria-label="When">
        <select name="who" data-keep="rem-who" aria-label="For">
          <option value="both">Both</option>
          <option value="me">Me</option>
          ${p ? `<option value="them">${esc(nameOf(p))}</option>` : ''}
        </select>
        <button class="btn">Add</button>
      </div>
    </form>
    ${[...late, ...soon, ...someday].map(remItem).join('')}
    ${done.length ? `<button class="toggle-done" data-action="toggle-done">Done · ${done.length} ${state.showDone ? '−' : '+'}</button>
      ${state.showDone ? done.map(remItem).join('') : ''}` : ''}`;
}

function remItem(r) {
  const late = !r.done && r.due_at && new Date(r.due_at) < Date.now();
  const who = !r.assignee ? 'Both' : isMe(r.assignee) ? 'You' : nameOf(r.assignee);
  return `
    <div class="rem ${r.done ? 'done' : ''} ${late ? 'late' : ''}">
      <button class="check" data-action="toggle-rem" data-id="${r.id}" aria-label="Done">${r.done ? icon('check') : ''}</button>
      <div class="rem-main">
        <div class="rem-title">${esc(r.title)}</div>
        <div class="meta-row">${r.due_at ? `<span class="due">${esc(when(r.due_at))}</span>` : ''}<span>${esc(who)}</span></div>
      </div>
      <button class="x" data-action="delete-rem" data-id="${r.id}" aria-label="Delete">${icon('close')}</button>
    </div>`;
}

// Doodles ─────────────────────────
// Drawn notes that go to their phone, a canvas you draw on together live, and Dibújalo:
// one of you names something, you both draw it, and the drawings flip over once you've both finished.
const drawnFor = (r) => state.doodles.filter((d) => d.round_id === r.id);
const roundMine = (r) => drawnFor(r).find((d) => isMe(d.author));
const roundTheirs = (r) => drawnFor(r).find((d) => !isMe(d.author));
const roundDone = (r) => !!(roundMine(r) && roundTheirs(r));
const seenReveals = () => { try { return new Set(JSON.parse(localStorage.getItem('us-seen-reveals') || '[]')); } catch { return new Set(); } };
function markRevealSeen(id) {
  const s = seenReveals(); if (s.has(id)) return;
  s.add(id); try { localStorage.setItem('us-seen-reveals', JSON.stringify([...s].slice(-200))); } catch {}
}

function doodleRow(d) {
  const p = esc(nameOf(partnerId()));
  const who = d.kind === 'together'
    ? `You & ${isMe(d.author) ? p : esc(nameOf(d.author))} drew this together`
    : isMe(d.author) ? `You drew ${p} something` : `${esc(nameOf(d.author))} drew you something ✏️`;
  return `
    <button class="card doodle-card" data-action="view-doodle" data-id="${d.id}">
      <span class="card-head">${mini(d.author, 'loved')}<b>${who}</b>${tag(hhmm(d.created_at))}</span>
      <span class="doodle-paper">${doodleImg(d)}</span>
    </button>`;
}

function revealPair(r, flip) {
  const side = (d) => `
    <div class="reveal-side ${flip ? 'flip-in' : ''}">
      <span class="reveal-who">${mini(d.author, 'loved')}<b>${label(d.author)}</b></span>
      <button class="doodle-paper" data-action="view-doodle" data-id="${d.id}">${doodleImg(d)}</button>
    </div>`;
  const mine = roundMine(r), theirs = roundTheirs(r);
  return `<div class="reveal">${side(mine)}${side(theirs)}</div>`;
}

function newRoundForm(first) {
  return `
    <div class="round-new">
      <p class="round-ask">${first ? 'Get a random idea, then you both draw it. The drawings stay hidden until you’ve both finished.' : 'Another one?'}</p>
      <button class="btn dark round-dice" data-action="surprise-round">🎲 ${first ? 'Give us an idea' : 'New idea'}</button>
    </div>`;
}

function gameSection() {
  const p = esc(nameOf(partnerId()));
  const cur = state.rounds[0];
  if (!cur) return newRoundForm(true);
  const head = `<div class="round-head"><small>Dibuja…</small><h3>${esc(cur.prompt)}</h3></div>`;
  if (roundDone(cur)) {
    const flip = !seenReveals().has(cur.id);
    if (flip) setTimeout(() => markRevealSeen(cur.id), 0);
    return `<section class="round done">${head}${revealPair(cur, flip)}</section>${newRoundForm(false)}`;
  }
  const mine = roundMine(cur), theirs = roundTheirs(cur);
  return `
    <section class="round">
      ${head}
      <div class="round-slots">
        <div class="round-slot">
          <span class="reveal-who">${mini(state.user.id)}<b>You</b></span>
          ${mine
            ? `<div class="round-card is-in">Yours is in ✓<small>Waiting for ${p}</small></div>`
            : `<button class="round-card is-go" data-action="draw-round" data-id="${cur.id}">${icon('pen')}<span>Draw it</span></button>`}
          ${mine || theirs ? '' : `<button class="link round-reroll" data-action="reroll-round" data-id="${cur.id}">🎲 Different idea</button>`}
        </div>
        <div class="round-slot">
          <span class="reveal-who">${mini(partnerId())}<b>${p}</b></span>
          ${theirs
            ? `<div class="round-card is-hidden">¡No peeking!<small>${mine ? '' : 'Draw yours, then both flip'}</small></div>`
            : `<div class="round-card is-wait">Not yet</div>`}
        </div>
      </div>
    </section>`;
}

function drawView() {
  const p = esc(nameOf(partnerId()));
  const past = state.rounds.slice(1);
  const gallery = state.doodles.filter((d) => d.kind !== 'game');
  return `
    ${topbar()}
    ${headline('Dibujitos')}
    <div class="draw-top">
    <div class="dmodes">
      <button class="dmode dm-live" data-action="draw-live">
        <span class="go-ic">${icon('pen')}</span>
        <b>Dibujemos juntos</b>
        <small>${state.partnerDrawing ? `<i class="live-dot"></i>${p} is drawing right now` : 'Draw on the same page, live'}</small>
      </button>
      <button class="dmode dm-note" data-action="draw-note">
        <span class="go-ic">${icon('send')}</span>
        <b>Notita dibujada</b>
        <small>Draw something for ${p}’s phone</small>
      </button>
    </div>
    <div class="draw-game">
    ${sec('Dibújalo', 'One idea, two drawings, then the reveal')}
    ${gameSection()}
    </div>
    </div>
    ${past.length ? sec('Earlier rounds') : ''}
    ${past.map((r) => `
      <section class="round past-round">
        <div class="round-head"><h3>${esc(r.prompt)}</h3></div>
        ${roundDone(r) ? revealPair(r, false)
          : roundMine(r) ? `<p class="soft">Yours is in. Waiting for ${p}.</p>`
          : `<button class="btn small" data-action="draw-round" data-id="${r.id}">Draw it</button>`}
      </section>`).join('')}
    ${gallery.length ? `${sec('Our drawings', `${gallery.length}`)}
      <div class="doodle-grid">${gallery.map((d) => `<button class="doodle-paper" data-action="view-doodle" data-id="${d.id}" aria-label="Open drawing">${doodleImg(d)}</button>`).join('')}</div>` : ''}`;
}

// The pads and viewers open over the app, so live updates underneath never wipe a drawing.
function drawNotePad() {
  const p = nameOf(partnerId());
  openPad({
    title: 'Notita dibujada', sub: `It lands on ${esc(p)}’s phone`, action: 'Send', draftKey: 'note',
    onDone: async (strokes, ctl) => {
      const { data: row, error } = await sb.from('doodles').insert({ kind: 'note', strokes }).select().single();
      if (error) return ctl.setSub(esc(error.message));
      ctl.clearDraft(); ctl.close();
      state.doodles.unshift(row);
      flash(`Dibujito enviado a ${p} ✏️`, false, iSent('Dibujito enviado', `a ${p}`, '✏️'));
      notify('doodle', row.id);
    },
  });
}
function drawRoundPad(r) {
  if (!r) return;
  if (roundMine(r)) { flash('You’ve already drawn this one ✏️'); return; }
  const p = esc(nameOf(partnerId()));
  const ctl = openPad({
    title: r.prompt,
    sub: roundTheirs(r) ? `${p} has drawn hers. Finish yours to see it` : `${p} won’t see it until she’s drawn hers too · <button class="dpad-invite dpad-reroll">🎲 Different idea</button>`,
    action: 'Done', draftKey: `round-${r.id}`,
    onDone: async (strokes, ctl) => {
      const { data: row, error } = await sb.from('doodles').insert({ kind: 'game', round_id: r.id, strokes }).select().single();
      if (error) return ctl.setSub(esc(error.message));
      ctl.clearDraft(); ctl.close();
      state.doodles.unshift(row);
      if (state.tab !== 'draw') { state.tab = 'draw'; history.replaceState(null, '', '#draw'); }
      render(); window.scrollTo(0, 0);
      notify('drawn', row.id);
    },
  });
  ctl.root.addEventListener('click', (e) => { if (e.target.closest('.dpad-reroll')) { ctl.clearDraft(); ctl.close(); rerollRound(r); } });
}
// A different idea: drop the untouched round (if it's ours) and start a fresh one, never an idea we've had before
async function rerollRound(r) {
  try {
    if (r && !roundTheirs(r) && !roundMine(r) && r.created_by === state.user.id) {
      await sb.from('doodle_rounds').delete().eq('id', r.id);
      state.rounds = state.rounds.filter((x) => x.id !== r.id);
    }
    await newRound(randomPrompt([...(r ? [r.prompt] : []), ...state.rounds.map((x) => x.prompt)]), true);
  } catch (err) { fail(err); }
}
async function newRound(prompt, surprise = false) {
  const { data: row, error } = await sb.from('doodle_rounds').insert({ prompt, surprise }).select().single();
  if (error) throw error;
  state.rounds.unshift(row); render();
  notify('round', row.id);
  drawRoundPad(row);
}
function drawLive() {
  const p = nameOf(partnerId());
  openLive({
    sb, me: { id: state.user.id, name: nameOf(state.user.id) }, partnerName: p,
    onInvite: () => notify('live'),
    onSave: async (strokes, ctl) => {
      const { data: row, error } = await sb.from('doodles').insert({ kind: 'together', strokes }).select().single();
      if (error) return ctl.setSub(esc(error.message));
      state.doodles.unshift(row); render();
      ctl.setSub('Saved to your diary ♥');
      notify('doodle', row.id);
    },
  });
}
async function viewDoodle(id) {
  let d = state.doodles.find((x) => x.id === id);
  if (!d) {   // opened from a notification before the list caught up
    const { data } = await sb.from('doodles').select('*').eq('id', id).maybeSingle();
    if (!data) return;
    d = data; state.doodles.unshift(d);
  }
  const p = esc(nameOf(partnerId()));
  const r = d.round_id && state.rounds.find((x) => x.id === d.round_id);
  if (r && !roundMine(r) && !isMe(d.author)) { drawRoundPad(r); return; }   // no peeking at their round drawing
  const title = r ? r.prompt
    : d.kind === 'together' ? 'Drawn together'
    : isMe(d.author) ? `For ${nameOf(partnerId())}` : `From ${nameOf(d.author)}`;
  const sub = `${r ? `${label(d.author)} · ` : ''}${esc(when(d.created_at))}`;
  const actions = [];
  if (d.kind === 'note' && !isMe(d.author)) actions.push({ label: `${icon('pen')} Draw back`, cls: 'btn dark', run: (v) => { v.close(); drawNotePad(); } });
  if (isMe(d.author) && d.kind !== 'game') actions.push({ label: 'Delete', cls: 'btn ghost', run: async (v) => {
    v.close();
    state.doodles = state.doodles.filter((x) => x.id !== d.id); render();
    const { error } = await sb.from('doodles').delete().eq('id', d.id);
    if (error) fail(error);
  } });
  openViewer({ title, sub, strokes: d.strokes, actions });
}
// #draw/live and #draw/<id> come from notifications.
function openDeepLink() {
  const [t, what] = location.hash.slice(1).split('/');
  if (t !== 'draw' || !what || !state.user) return;
  history.replaceState(null, '', '#draw');
  if (what === 'live') drawLive();
  else if (/^[0-9a-f-]{36}$/i.test(what)) viewDoodle(what);
}


// Me / settings ───────────────────
// The app's Home Screen icon, drawn on the spot (a white tile with the two of us), so it shows straight away
const usIcon = () => `<span class="us-ic">${mark()}</span>`;
// Settings: a little lock-screen style banner showing what a notification from Us looks like
function pushBanner(p) {
  const on = state.push === 'on';
  return `<div class="push-demo ${on ? 'on' : ''}" aria-hidden="true">
    <div class="pd-card">${usIcon()}<span class="pd-t"><b>Us</b><small>now</small></span><span class="pd-m">${esc(p)} sent you a besito 💋</span></div>
    <div class="pd-card pd-back"></div>
  </div>`;
}
// Settings: Add to Home Screen as three little pictures (Share, Add to Home Screen, then open Us from the Home Screen)
function homeSteps() {
  const share = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10H16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  if (standalone()) return `<div class="home-done">${usIcon()}<p><b>It’s on your Home Screen</b><br>Us opens like a normal app from there.</p></div>`;
  const pad = deviceName() === 'iPad';
  const bar = `<span class="hs-bar ${pad ? 'top' : 'bottom'}"><i></i><i></i><b>${share}</b><i></i></span>`;
  return `<ol class="home-steps" aria-label="In Safari, tap Share, then Add to Home Screen, then open Us from your Home Screen">
    <li><span class="hs-pic hs-safari">${pad ? bar + '<span class="hs-page"></span>' : '<span class="hs-page"></span>' + bar}</span><span class="hs-cap"><em>1</em>Tap Share in Safari</span></li>
    <li><span class="hs-pic hs-menu"><span class="hs-row"></span><span class="hs-row"></span><span class="hs-row hs-add">Add to Home Screen ${plus}</span><span class="hs-row"></span></span><span class="hs-cap"><em>2</em>Add to Home Screen</span></li>
    <li><span class="hs-pic hs-home">${'<i></i>'.repeat(5)}<span class="hs-us">${usIcon()}<small>Us</small></span>${'<i></i>'.repeat(2)}</span><span class="hs-cap"><em>3</em>Open Us from there</span></li>
  </ol>`;
}
// Settings, laid out like the iOS Settings app (Shuen's pick): your name on a card, then short grouped rows.
// Notifications, Add to Home Screen and Secrets open their own page (on iPad, beside the list).
function meView() {
  const found = secretsFound();
  const p = nameOf(partnerId());
  const dev = deviceName() === 'device' ? 'device' : deviceName();
  const pad = isPad();
  const page = state.setPage || (pad ? 'secrets' : '');
  const me = state.user.id, kind = kindOf(me);
  const chev = '<svg class="ic set-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const star = '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0 -10C0 -3 3 0 10 0C3 0 0 3 0 10C0 3 -3 0 -10 0C-3 0 0 -3 0 -10Z"/></svg>';
  const tog = (on, action) => `<button class="set-tog ${on ? 'on' : ''}" data-action="${action}" role="switch" aria-checked="${on}" aria-label="Notifications"></button>`;
  const pushVal = { on: tog(true, 'push-off'), off: tog(false, 'push-on'), denied: '<span class="set-v">Blocked</span>', 'install-first': '<span class="set-v">Set up</span>', 'off-config': '<span class="set-v">Not available</span>' }[state.push] || '<span class="set-v">…</span>';
  const pushNote = {
    'on': `On for this ${dev}. You’ll get a buzz when ${esc(p)} writes, answers, checks in, sends a besito or adds a date, idea or film, plus a heads-up the morning before a countdown.`,
    'off': `Off on this ${dev}. Each device needs its own switch. Get a buzz when ${esc(p)} writes, answers, checks in, sends a besito or adds a date, idea or film, plus a heads-up the morning before a countdown.`,
    'denied': `They’re blocked for this app. Turn them on in ${dev} Settings → Notifications → Us.`,
    'install-first': `Your ${dev} only allows notifications once the app is on your Home Screen. Add it first, open it from there, then come back here.`,
    'off-config': 'Not available here.',
  }[state.push] || 'Checking…';
  const row = (key, ico, color, label, val, opens = true) => `<div class="set-row ${page === key ? 'sel' : ''}" ${opens ? `data-action="set-page" data-page="${key}" role="button"` : ''}>
      <span class="set-ico" style="background:${color}">${ico}</span><span class="set-name ${key === 'secrets' ? 'secret-hold' : ''}">${label}</span>${val}${opens ? chev : ''}</div>`;
  const list = `
    <div class="set-card set-prof">
      ${mini(me, 'happy')}
      ${state.editName ? `<form data-form="name" class="set-namef"><input name="name" data-keep="name" value="${esc(nameOf(me))}" maxlength="40" required autofocus><button class="btn small">Save</button></form>`
        : `<span class="set-who"><b>${esc(nameOf(me))}</b><small>Your name in the app</small></span><button class="set-edit" data-action="edit-name">Edit</button>`}
    </div>
    <p class="set-gl">This ${dev}</p>
    <div class="set-card">
      ${row('push', icon('bell'), '#E8574B', 'Notifications', pushVal)}
      <div class="set-row"><span class="set-ico" style="background:#5B6B8C"><svg class="ic" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></span><span class="set-name">Appearance</span>
        <span class="seg seg-theme">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button type="button" class="${themePick() === k ? 'on' : ''}" data-action="theme" data-theme="${k}">${l}</button>`).join('')}</span></div>
      ${row('home', icon('home'), '#8E9C4C', 'Add to Home Screen', `<span class="set-v">${standalone() ? 'Done ✓' : 'How'}</span>`)}
    </div>
    <p class="set-gl">Fun</p>
    <div class="set-card">${row('secrets', '<svg class="ic" viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>', '#F2B84B', 'Secrets', `<span class="set-v">${found.size} of ${SECRETS.length}</span>`)}</div>
    <div class="set-card"><button class="set-row set-out" data-action="signout">Sign out</button></div>`;
  const pages = {
    push: () => `<h2>Notifications</h2>${pushBanner(p)}<p class="set-p">${pushNote}</p>
      <div class="set-acts">${state.push === 'on' ? `<button class="btn small" data-action="push-test">Send a test</button><button class="btn ghost small" data-action="push-off">Turn off</button>` : state.push === 'off' ? `<button class="btn small" data-action="push-on">Turn on</button>` : state.push === 'install-first' ? `<button class="btn small" data-action="set-page" data-page="home">How to add it</button>` : ''}</div>`,
    home: () => `<h2>Add to Home Screen</h2><p class="set-p">${standalone() ? '' : 'In Safari, three taps and Us opens like a normal app, with notifications.'}</p>${homeSteps()}`,
    secrets: () => `<h2 class="secret-hold">Secrets</h2><p class="set-p">${found.size} of ${SECRETS.length} found. ${found.size < SECRETS.length ? 'Keep exploring the app.' : 'You found them all!'}</p>
      <ul class="set-stars">${SECRETS.map((x) => found.has(x.key)
        ? `<li class="got">${star}<b>${esc(x.name)}</b><small>${esc(x.how)}</small></li>`
        : `<li>${star}<b>???</b><small>Keep exploring</small></li>`).join('')}</ul>`,
  };
  const back = `<button class="set-back" data-action="set-page" data-page="">‹ Settings</button>`;
  // iPhone: an open page swaps the logo for the way back, on the same line as the close button
  if (!pad && page) return `${topbar().replace(/<button class="logo"[\s\S]*?<\/button>/, back)}<div class="set-sub">${pages[page]()}</div>`;
  return `
    ${topbar()}
    ${headline('Settings')}
    ${pad ? `<div class="set-split"><div class="set-list">${list}</div><div class="set-card set-pane">${pages[page]()}</div></div>` : `<div class="set-list">${list}</div>`}`;
}

// Auth screens ────────────────────
function renderAuth() {
  const who = state.who != null ? PEOPLE[state.who] : null;
  const kindAt = (i) => PEOPLE[i]?.character || (i ? 'cloud' : 'arch');
  app.innerHTML = `
    <div class="solo">
      <div class="solo-art ${who ? 'one' : ''}">
        ${who ? `<span class="sa sa-one">${character(kindAt(state.who), 'excited')}</span>` : `
        <span class="sa sa-back">${character(kindAt(0), 'happy')}</span>
        <span class="sa sa-front">${character(kindAt(1), 'loved')}</span>`}
      </div>
      ${headline(who ? `Hola, ${esc(who.name)}` : '¿Quién eres?')}
      ${!who ? `
        <div class="who-pick">${PEOPLE.map((p, i) => `<button class="who-card" data-action="who" data-i="${i}"><span class="mini">${character(kindAt(i), 'none')}</span>${esc(p.name)}</button>`).join('')}</div>` : `
        <form class="solo-form" data-form="auth">
          <input class="code" name="code" type="password" inputmode="numeric" pattern="[0-9]*" minlength="6" maxlength="6" autocomplete="current-password" placeholder="6-digit code" required autofocus>
          <button class="btn big" ${state.busy ? 'disabled' : ''}>Open</button>
          ${state.message ? `<p class="note">${esc(state.message)}</p>` : ''}
          <button type="button" class="link" data-action="who" data-i="">Not ${esc(who.name)}?</button>
        </form>`}
    </div>`;
}
function renderName() {
  app.innerHTML = `
    <div class="solo">
      ${headline('Welcome')}
      <form class="solo-form" data-form="name">
        <input name="name" placeholder="Your name" maxlength="40" required autofocus>
        <button class="btn big">Continue</button>
        ${state.message ? `<p class="note">${esc(state.message)}</p>` : ''}
      </form>
    </div>`;
}
function renderNotMember() {
  app.innerHTML = `
    <div class="solo">
      ${headline('Private')}<p class="lab">${esc(state.user.email)} isn’t on the list for this diary.</p>
      <button class="btn" data-action="signout">Sign out</button>
    </div>`;
}
function renderSetupNeeded() {
  app.innerHTML = `
    <div class="solo">
      ${headline('Almost there')}<p class="lab">Add your Supabase URL and key to config.js, then reload.</p>
    </div>`;
}

// ── long-press to react (like WhatsApp) ─────────────────────────
let pressTimer = null, pressStart = null;
function openReact(id, card) {
  findSecret('hold');
  const r = card.getBoundingClientRect();
  const own = state.entries.some((e) => e.id === id && isMe(e.author));
  // Like iMessage: the pill sits on the page's top corner, the menu just under the page.
  state.reactFor = {
    id, side: own ? 'right' : 'left',
    top: Math.max(r.top - 50, 64),
    x: own ? window.innerWidth - r.right : r.left,
    below: r.bottom + 10,
  };
  // No room under the page for the menu? Put it above the emoji pill instead.
  const menuH = 44 * ((state.reactions[id] || []).length + 1 + (own ? 1 : 0)) + 4;
  if (r.bottom + 10 + menuH > window.innerHeight - 10) state.reactFor.below = Math.max(10, state.reactFor.top - menuH - 8);
  state.customReact = false;
  render();
}
// A hug (sad) or a snack (grumpy, hungry) for her: her bubble asks, and you press and hold her to send it.
async function sendCare(type) {
  const p = partnerId();
  const { data: row, error } = await sb.from('nudges').insert({ message: type === 'hug' ? HUG : SNACK }).select().single();
  if (error) throw error;
  notify('nudge', row.id);
  state.nudges.unshift(row);
  flash(type === 'hug' ? `Hug sent to ${nameOf(p)} 🤗` : `Snack sent to ${nameOf(p)} 🍪`, false, iSent(type === 'hug' ? 'Hug sent' : 'Snack sent', `to ${nameOf(p)}`, type === 'hug' ? '🤗' : '🍪'));
  const ch = app.querySelector(`.panel-top .panel-char[data-kind="${kindOf(p)}"]`);
  playCare(ch?.closest('.panel-top'), ch, type, kindOf(state.user.id), kindOf(p));
}
// Holding her: she squishes in a little while you hold, and when the hold completes the hug or snack goes.
// A quick tap still gets her usual mood reaction.
let careHold = null, careHeldAt = 0;
const CARE_HOLD_MS = 550;
app.addEventListener('pointerdown', (ev) => {
  const ask = app.querySelector('.panel-top .mz-ask');
  const ch = ev.target.closest?.('.panel-top .mz-ask') ? ask?.closest('.panel-top').querySelector(`.panel-char[data-kind="${ask.dataset.kind}"]`) : ev.target.closest?.('.panel-top .panel-char');   // holding the bubble on her head counts as holding her
  if (!ask || !ch || ch.dataset.kind !== ask.dataset.kind) return;
  ch.classList.add('care-holding');
  careHold = { ch, x: ev.clientX, y: ev.clientY, t: setTimeout(() => {
    ch.classList.remove('care-holding'); careHold = null; careHeldAt = Date.now();
    navigator.vibrate?.(15);
    sendCare(ask.dataset.care).catch(fail);
    findSecret('carehold');
  }, CARE_HOLD_MS) };
});
const dropCareHold = () => { if (!careHold) return; clearTimeout(careHold.t); careHold.ch.classList.remove('care-holding'); careHold = null; };
app.addEventListener('pointerup', dropCareHold);
app.addEventListener('pointercancel', dropCareHold);
app.addEventListener('pointermove', (ev) => { if (careHold && Math.hypot(ev.clientX - careHold.x, ev.clientY - careHold.y) > 10) dropCareHold(); });
app.addEventListener('contextmenu', (ev) => { if (ev.target.closest('.panel-top .panel-char')) ev.preventDefault(); });
// Same mood, both in the box: one finger on each character at the same time and they both get cross.
let crossUntil = 0;
const pairTouch = new Map();
app.addEventListener('pointerdown', (ev) => {
  const ch = ev.target.closest?.('.panel-top.mz-pair .panel-char');
  if (!ch) return;
  const now = Date.now();
  for (const [id, t] of pairTouch) if (now - t.at > 400) pairTouch.delete(id);
  pairTouch.set(ev.pointerId, { ch, at: now });
  const both = new Set([...pairTouch.values()].map((t) => t.ch));
  if (both.size < 2 || now < crossUntil) return;
  pairTouch.clear(); crossUntil = now + 2300;
  bothCross(ch.closest('.panel-top'));
  navigator.vibrate?.([20, 40, 20]);
  findSecret('bothcross');
});
app.addEventListener('pointerdown', (ev) => {
  const card = ev.target.closest('[data-entry]');
  if (!card || ev.target.closest('button, input, textarea, a, form')) return;
  pressStart = [ev.clientX, ev.clientY];
  // While you hold, the page sinks in a touch, then lifts back up as the reactions open.
  pressCard = card; card.classList.add('pressing');
  pressTimer = setTimeout(() => { pressTimer = null; card.classList.remove('pressing'); openReact(card.dataset.entry, card); }, 420);
});
let pressCard = null;
const cancelPress = () => { clearTimeout(pressTimer); pressTimer = null; pressCard?.classList.remove('pressing'); pressCard = null; };
app.addEventListener('pointerup', cancelPress);
app.addEventListener('pointercancel', cancelPress);
app.addEventListener('pointermove', (ev) => {
  if (pressTimer && Math.hypot(ev.clientX - pressStart[0], ev.clientY - pressStart[1]) > 10) cancelPress();
});
// Swipe a page to the right to reply (like Messages and WhatsApp).
let swipe = null;
app.addEventListener('pointerdown', (ev) => {
  const card = ev.target.closest('article[data-entry]');
  if (!card || ev.target.closest('input, textarea, form') || state.reactFor) return;
  swipe = { card, x: ev.clientX, y: ev.clientY, dx: 0, on: false };
});
// Like WhatsApp and Messages: the card follows the finger almost 1:1 until the reply point,
// then turns rubbery so it can't run away. Let go past the point and the reply opens right away.
const SWIPE_AT = 56, SWIPE_MAX = 104;
const pullFor = (dx) => { const p = dx; return p <= SWIPE_AT ? p : Math.min(SWIPE_MAX, SWIPE_AT + (p - SWIPE_AT) * .35); };
app.addEventListener('pointermove', (ev) => {
  if (!swipe) return;
  const dx = ev.clientX - swipe.x, dy = ev.clientY - swipe.y;
  if (!swipe.on) {
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { swipe = null; return; }   // scrolling, not swiping
    if (dx < 12 || dx < Math.abs(dy) * 1.5) return;
    swipe.on = true; swipe.card.classList.remove('swipe-back'); swipe.card.classList.add('swiping');
    swipe.x += 12;   // start from here, so the card doesn't jump when the swipe is recognised
  }
  swipe.dx = Math.max(0, ev.clientX - swipe.x);
  const pull = pullFor(swipe.dx);
  swipe.card.style.setProperty('--pull', `${pull}px`);
  swipe.card.style.setProperty('--p', Math.min(1, pull / SWIPE_AT).toFixed(3));
  const ready = pull >= SWIPE_AT;
  if (ready && !swipe.card.classList.contains('swipe-ready')) navigator.vibrate?.(8);   // a little tick where phones allow it
  swipe.card.classList.toggle('swipe-ready', ready);
});
// Let go: the card springs back slowly; if it was pulled far enough, the reply box opens.
function springBack(card, then) {
  card.classList.remove('swiping');
  card.classList.add('swipe-back');
  void card.offsetWidth;                    // start the spring from where the finger left it
  card.style.setProperty('--pull', '0px'); card.style.setProperty('--p', '0');
  setTimeout(() => { card.classList.remove('swipe-back', 'swipe-ready'); card.style.removeProperty('--pull'); card.style.removeProperty('--p'); then?.(); }, then ? 200 : 260);
}
const endSwipe = () => {
  if (!swipe) return;
  const { card, on, dx } = swipe; swipe = null;
  if (!on) return;
  const open = pullFor(dx) >= SWIPE_AT;
  const id = card.dataset.entry;
  if (open) { state.openReplies.add(id); findSecret('swipe'); }
  springBack(card, open ? () => { render(); app.querySelector(`[data-keep="reply-${id}"]`)?.focus(); } : null);
};
app.addEventListener('pointerup', endSwipe);
app.addEventListener('pointercancel', () => { if (swipe) { const c = swipe.card, on = swipe.on; swipe = null; if (on) springBack(c); } });

// The Today box on the iPad draws its own scroll bar, kept clear of the rounded corners.
// iPad landscape Home is wider and scaled to fit, so line its logo and settings button up with the other pages'.
function alignTop() {
  const top = app.querySelector('.pad-wide .view-diary > .top');
  if (!top) return;
  const view = top.parentElement.getBoundingClientRect();
  const edge = Math.max(0, (innerWidth - 1180) / 2) + 28;
  top.style.left = `${edge - view.left}px`;
  top.style.right = `${edge - (innerWidth - view.right)}px`;
}
window.addEventListener('resize', () => alignTop());
// Coming back from the background (or the app switcher), iPadOS and iOS can hand the page a stale screen size
// and then never send a resize for the real one, leaving Home scaled for the wrong screen. So measure everything
// again whenever the app comes back, a few times while the screen settles, and whenever the page box changes size.
// iPad: when a page fits the screen exactly, pin it so it can't be dragged up and down a little
// (not while typing, so the box you're in can still move above the keyboard).
// Pull down from the very top to refresh: a little heart follows your finger, and letting go past the line
// checks for a new version of the app and reloads everything (new pages, notes and fixes).
// A falling leaf: it doesn't drop at a steady speed. It glides out to one side along a shallow arc, slowing
// and almost stopping (even lifting a touch) at the end of each glide, tips over and slides back the other way,
// dropping mostly through the middle of each swoop. Only a couple of lazy swoops; no two the same (each a
// little wider or narrower, quicker or lazier, with a faint flutter), setting off either way at random. It lets
// go of the pull gently, the swoops fade out, and it eases to a stop in the middle of the screen. The heart
// is the same shape and size as the opening screen's, so landing is seamless.
const LEAF_MS = 2000;
const HEART_SPLASH = '<svg class="ic ptr-heart" viewBox="0 0 100 92"><path d="M50 88C22 68 4 51 4 30 4 15 15 4 29 4c9 0 16 5 21 12C55 9 62 4 71 4c14 0 25 11 25 26 0 21-18 38-46 58Z"/></svg>';
function leafFall(el, landed, target) {
  const pull = parseFloat(el.style.getPropertyValue('--pull')) || 0;
  // Measure where things really are on screen (not where they ought to be), so it lands exactly on the
  // loading heart: its resting spot is where it sits now, less the pull.
  const r = el.getBoundingClientRect(), t = target?.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2 - pull;
  const tx = t?.width ? t.left + t.width / 2 : innerWidth / 2, ty = t?.width ? t.top + t.height / 2 : innerHeight / 2;
  const s0 = .6 + (parseFloat(el.style.getPropertyValue('--grow')) || 1) * .5, s1 = (t?.width || 54) / el.offsetWidth;
  const dx = tx - cx, dy = ty - cy;
  const swing = Math.min(72, innerWidth * .17);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const smooth = (t) => t * t * (3 - 2 * t);
  const n = 2, dir = Math.random() < .5 ? -1 : 1;              // two swoops, ending back in the middle
  const wave = () => { const p1 = rnd(0, 6.28), p2 = rnd(0, 6.28), f1 = rnd(.8, 1.3), f2 = rnd(1.8, 2.5);
    return (u) => Math.sin(6.28 * f1 * u + p1) * .6 + Math.sin(6.28 * f2 * u + p2) * .4; };
  const speed = wave(), width = wave();
  // Swing position over time (uneven pace), and the drop, which happens mostly mid-swoop: both are built up
  // step by step and scaled to finish exactly on time.
  const N = 300, ths = [0], ys = [0];
  for (let i = 1; i <= N; i++) ths.push(ths[i - 1] + 1 + .3 * speed((i - .5) / N));
  for (let i = 0; i <= N; i++) ths[i] *= n * Math.PI / ths[N];
  for (let i = 1; i <= N; i++) {
    const u = (i - .5) / N, c = Math.cos((ths[i] + ths[i - 1]) / 2);
    ys.push(ys[i - 1] + (.3 + c * c) * smooth(Math.min(1, u / .18)) * (.04 + .96 * smooth(Math.min(1, (1 - u) / .3))));
  }
  for (let i = 0; i <= N; i++) ys[i] /= ys[N];
  const at = (arr, u) => { const x = u * N, i = Math.min(N - 1, Math.floor(x)); return arr[i] + (arr[i + 1] - arr[i]) * (x - i); };
  const fl = rnd(0, 6.28), tilt0 = -dir * rnd(10, 20), tiltW = wave();
  el.classList.add('ptr-leaf');
  // Its own clock: if the phone hitches for a moment, the heart pauses rather than jumping ahead.
  let last = performance.now(), run = 0;
  const step = (now) => {
    run += Math.min(50, Math.max(0, now - last)); last = now;
    const u = Math.min(1, run / LEAF_MS);
    const th = at(ths, u);
    const amp = (1 + .22 * width(u)) * smooth(Math.min(1, u / .25));   // grows into its first swoop
    const calm = .5 + .5 * Math.cos(Math.PI * Math.pow(u, 1.8));        // swoops fade out, reaching zero gently
    const sway = dir * Math.sin(th) * amp * calm;
    const fall = at(ys, u);
    const lift = -18 * sway * sway;                           // the ends of each swoop curl up a little
    const flutter = Math.sin(u * 17 + fl) * 2.5 * calm;       // a faint wobble, like air under a leaf
    const x = dx * fall + swing * sway;
    const y = pull + (dy - pull) * fall + lift;
    // Never quite upright while it falls: it hangs at its own lazy angle (which slowly drifts), tips down into
    // the way it's gliding, and turns a little in depth like a leaf showing its edge, all settling level on landing.
    const ease = smooth(Math.min(1, u / .12));
    const rot = (tilt0 + 7 * tiltW(u) + 26 * dir * Math.cos(th) * amp) * calm * ease + flutter * ease;
    const turnY = 32 * Math.sin(th + .7) * calm * ease, turnX = 16 * Math.cos(th * .5 + fl) * calm * ease;
    const sc = s0 + (s1 - s0) * fall;
    el.style.transform = `translate(${x}px, ${y}px) perspective(320px) rotateY(${turnY}deg) rotateX(${turnX}deg) rotate(${rot}deg) scale(${sc})`;
    if (u < 1) requestAnimationFrame(step);
    else { landed?.(); requestAnimationFrame(() => { el.style.opacity = '0'; }); }
  };
  requestAnimationFrame(step);
}
(function pullToRefresh() {
  const TRIGGER = 80;
  let y0 = null, x0 = 0, dy = 0, live = false, ind = null, refreshing = false;
  const atTop = (t) => {
    if (window.scrollY > 0 || document.body.classList.contains('locked') || document.body.classList.contains('dpad-open')) return false;
    // inside a box that scrolls on its own, only when that box is at its top too
    for (let n = t; n && n !== document.body; n = n.parentElement) if (n.scrollTop > 0) return false;
    return !t.closest('input, textarea, select, .compose, .mood-sheet, .dpad');
  };
  addEventListener('touchstart', (e) => {
    if (refreshing || e.touches.length !== 1 || !atTop(e.target)) return (y0 = null);
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; live = false;
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    // Once a refresh has started, nothing else moves (no second pull, no scrolling) until it reloads.
    if (refreshing) { if (e.cancelable) e.preventDefault(); return; }
    if (y0 == null) return;
    if (glassBusy() || cu.held()) return (y0 = null);   // that finger is holding your character on the glass
    const t = e.touches[0];
    dy = t.clientY - y0;
    // Pulling down at the top: hold the page still so iPhone/iPad don't stretch it and flash their own
    // long scroll bar at the side; the heart is the only thing that moves.
    if (dy > 0 && Math.abs(t.clientX - x0) <= Math.abs(dy) && e.cancelable) e.preventDefault();
    if (!live) {
      if (Math.abs(t.clientX - x0) > Math.abs(dy) || dy < 8) { if (dy < -4 || Math.abs(t.clientX - x0) > 12) y0 = null; return; }
      live = true;
      ind = document.querySelector('.ptr') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ptr', innerHTML: HEART_SPLASH }));
      ind.classList.remove('ptr-go', 'ptr-back');
    }
    const pull = Math.min(130, dy * .55);
    ind.style.setProperty('--pull', `${pull}px`);
    ind.style.setProperty('--grow', Math.min(1, pull / TRIGGER).toFixed(2));
    ind.style.setProperty('--op', Math.min(1, pull / 40).toFixed(2));
    ind.classList.toggle('ptr-ready', pull >= TRIGGER);
  }, { passive: false });
  addEventListener('touchend', async () => {
    if (y0 == null || !live) return (y0 = null);
    y0 = null; live = false;
    if (!ind.classList.contains('ptr-ready')) { ind.classList.add('ptr-back'); setTimeout(() => ind.remove(), 300); return; }
    refreshing = true; window.__ptr = true;   // a new version arriving now mustn't reload the page mid-fall
    // Melt into the opening screen: the page fades to the background while the heart drifts down like a
    // falling leaf and lands where the opening heart sits, so the reload starts on exactly what you see.
    const veil = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ptr-veil',
      innerHTML: document.querySelector('#splash')?.innerHTML || '<svg class="splash-heart" viewBox="0 0 100 92"><path d="M50 88C22 68 4 51 4 30 4 15 15 4 29 4c9 0 16 5 21 12C55 9 62 4 71 4c14 0 25 11 25 26 0 21-18 38-46 58Z"/></svg>' }));
    requestAnimationFrame(() => veil.classList.add('on'));
    leaving = true;   // no redraws (new data, toasts) while it falls, so nothing makes it stutter
    // Reload only once the heart has really landed (not after a set time: if the phone is slow for a moment
    // the fall would otherwise be cut short) and the update check is done.
    const landedP = new Promise((ok) => leafFall(ind, () => { veil.classList.add('landed'); ok(); }, veil.querySelector('.splash-heart')));
    const updated = (async () => { try {
      const reg = await navigator.serviceWorker?.getRegistration();
      // If there's a new version, give it a moment to finish arriving, so the reload opens straight into it.
      const arrive = async () => {
        await reg?.update();
        const sw = reg?.installing || reg?.waiting;
        if (sw) await new Promise((ok) => { const see = () => /activated|redundant/.test(sw.state) && ok(); sw.addEventListener('statechange', see); see(); });
      };
      await Promise.race([arrive(), new Promise((ok) => setTimeout(ok, 2500))]);
    } catch {} })();
    await Promise.all([landedP, updated]);
    try { sessionStorage.setItem('ptr', '1'); } catch {}
    setTimeout(() => location.reload(), 60);
  });
})();

// No rubber band anywhere: a page (or a list inside it) that is already at its end doesn't stretch past it,
// so iPhone and iPad never flash their own long pill-shaped scroll bar. Pull down at the very top is still the
// refresh heart above; everything that really has more to scroll keeps scrolling normally.
(function noRubberBand() {
  let sy = 0, sx = 0;
  const scrollerOf = (n) => {
    for (; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return n;
    }
    return null;
  };
  addEventListener('touchstart', (e) => { sy = e.touches[0].clientY; sx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (e.touches.length !== 1 || !e.cancelable) return;
    const t = e.touches[0], dy = t.clientY - sy, dx = t.clientX - sx;   // this step's move, so turning round mid-swipe works
    sy = t.clientY; sx = t.clientX;
    if (!dy || Math.abs(dx) > Math.abs(dy)) return;   // sideways swipes are someone else's
    if (e.target.closest?.('.webgame, input[type=range]')) return;
    const box = scrollerOf(e.target);
    const de = document.scrollingElement || document.documentElement;
    const el = box || de;
    const top = el.scrollTop <= 0, end = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
    // a list at its end hands the swipe on to the page, so check the page too
    // A page only a few pixels taller than the screen (iPad Home is laid out to fit exactly) counts as not scrolling
    // at all, so it can't be nudged up and down.
    const tiny = de.scrollHeight - innerHeight < 48;
    if (tiny && de.scrollTop) de.scrollTop = 0;
    if (tiny && !box) { e.preventDefault(); return; }
    const pageTop = tiny || de.scrollTop <= 0, pageEnd = tiny || de.scrollTop + innerHeight >= de.scrollHeight - 1;
    if ((dy < 0 && end && (!box || pageEnd)) || (dy > 0 && top && (!box || pageTop))) e.preventDefault();
  }, { passive: false });
})();
function noBounce() {
  document.body.classList.remove('no-bounce');
  if (isPad() && !document.body.classList.contains('typing') && app.offsetHeight <= innerHeight + 1) document.body.classList.add('no-bounce');
}
// iPad watch list: the popcorn bucket keeps one size and shape whether the lists are open or closed.
// With the lists closed it's as big as fits the card; opening a list keeps that same size, below the lists.
let popW = null;
function popFit() {
  const sec = app.querySelector('.plans-cols > section.pop-page'), art = sec?.querySelector(':scope > .pop-art');
  if (!art) return;
  const key = innerWidth + 'x' + innerHeight + art.getAttribute('viewBox');
  // With shows on the TV shelf the bucket keeps its full width and its bottom tucks under the card's edge; the column
  // only scrolls once there'd be less than 120px of bucket showing (lots of shows, or a show's menu open).
  if (sec.querySelector('.tv-shelf') && !sec.querySelector('.pick-card, details[open]')) {
    art.style.width = '';
    sec.classList.remove('pop-scroll');
    const ov = sec.querySelector('.pop-over');
    sec.classList.toggle('pop-scroll', ov.getBoundingClientRect().bottom - sec.getBoundingClientRect().top + 120 > sec.clientHeight);   // keep at least 120px of bucket showing
    return;
  }
  if (sec.querySelector('.pick-card, .tv-shelf')) { art.style.width = ''; return; }
  if (sec.querySelector('details[open]')) { art.style.width = popW?.key === key ? popW.w + 'px' : ''; return; }
  art.style.width = '';
  const r = art.getBoundingClientRect(), over = sec.scrollHeight - sec.clientHeight;
  // Never smaller than the camera next door (about 72% of the column): on a short screen (iPad mini, a long
  // watch list) the bucket stays big and its bottom tucks under the edge of the card instead of shrinking away.
  const w = over > 0 && r.height ? Math.min(r.width, Math.max(sec.clientWidth * .72, r.width * (r.height - over) / r.height)) : r.width;
  if (over > 0) art.style.width = w + 'px';
  popW = { key, w };
}
app.addEventListener('toggle', (e) => { if (e.target.closest?.('.pop-page')) popFit(); }, true);
function resync() {
  const was = [isPad(), isWide(), document.documentElement.style.getPropertyValue('--fit')].join();
  padClasses();
  if (state.user && was !== [isPad(), isWide(), document.documentElement.style.getPropertyValue('--fit')].join()) return render();
  alignTop(); feedMason(); jarFit(); feedBars(); layoutLove(); packChips(); popFit(); noBounce(); placeHere();
}
const resyncSoon = () => [0, 150, 500, 1200].forEach((ms) => setTimeout(() => requestAnimationFrame(resync), ms));
window.addEventListener('pageshow', resyncSoon); window.addEventListener('focus', resyncSoon);
window.addEventListener('orientationchange', resyncSoon);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') resyncSoon(); });
if ('ResizeObserver' in window) { let ro = 0; new ResizeObserver(() => { cancelAnimationFrame(ro); ro = requestAnimationFrame(resync); }).observe(document.documentElement); }
// Every inner scrolling list on iPad gets the same slim bar as the Today box.
const SCROLLERS = '.feed-box, .sug-scroll, .pad-wide .jar-page .jar-list, .phone-wide .love-cards .love-thought, .plans-cols > section, .pad:not(.pad-wide) .love-cards .love-thought';
function feedBars() {
  app.querySelectorAll(SCROLLERS).forEach((box) => {
    let bar = box.nextElementSibling?.classList.contains('sbar') ? box.nextElementSibling : null;
    if (!bar) { bar = document.createElement('i'); bar.className = 'sbar'; bar.innerHTML = '<b></b>'; box.after(bar); }
    bar._box = box;
    if (box.classList.contains('sug-scroll')) {
      // The suggestion list: the bar runs beside the list, below its count.
      const par = box.offsetParent || box.parentElement;
      // On iPhone it starts level with the first suggestion and stops a little short of the end.
      const [top, less] = isPad() ? [24, 28] : [36, 66];
      bar.style.top = `${box.offsetTop + top}px`;
      bar.style.height = `${Math.max(0, box.clientHeight - less)}px`;
      bar.style.bottom = 'auto';
      bar.style.right = `${par.clientWidth - box.offsetLeft - box.offsetWidth - 13}px`;
    } else if (box.matches('.pad-wide .jar-page .jar-list')) {
      // The date jar's list: the bar runs from just under the list's title to the very bottom (level with the jar).
      const par = box.offsetParent || box.parentElement;
      bar.style.top = `${box.offsetTop + 14}px`;
      bar.style.height = `${Math.max(0, box.clientHeight - 14)}px`;
      bar.style.bottom = 'auto'; bar.style.left = 'auto';
      bar.style.right = `${par.clientWidth - box.offsetLeft - box.offsetWidth + 2}px`;
    } else if (!box.classList.contains('feed-box')) {
      // Any other list: the bar runs down its right edge, inset a little at both ends.
      const par = box.offsetParent || box.parentElement;
      bar.style.top = `${box.offsetTop + 14}px`;
      bar.style.height = `${Math.max(0, box.clientHeight - 28)}px`;
      bar.style.bottom = 'auto';
      bar.style.right = `${par.clientWidth - box.offsetLeft - box.offsetWidth + 2}px`;
      bar.style.left = 'auto';
      // iPad upright How to love with the character on the right: the bar sits on the left of the cards
      if (box.classList.contains('love-thought') && box.closest('.love-arch')) { bar.style.right = 'auto'; bar.style.left = `${box.offsetLeft + 2}px`; bar.style.height = `${Math.max(0, box.clientHeight - 28 - 34)}px`; }
    }
    const { scrollTop: t, scrollHeight: h, clientHeight: c } = box;
    bar.classList.toggle('none', h <= c + 2 || getComputedStyle(box).overflowY === 'hidden');
    const track = bar.clientHeight, th = Math.max(44, track * c / Math.max(h, 1));
    bar.firstChild.style.height = `${th}px`;
    bar.firstChild.style.transform = `translateY(${h > c ? (track - th) * t / (h - c) : 0}px)`;
  });  pageBar();
}
// Our dates on iPhone and upright iPad scrolls as a whole page: a slim bar down the right side shows there's more
// below and can be dragged to get there quickly. Where the round "next section" arrow sits on the right edge, the bar
// bends around it, keeping the same gap all the way round, and carries on down; on the last section (no arrow) it's
// straight. It's one path in an SVG: a faint track, and the pill is a dash that slides along it.
const PB_GAP = 8;   // gap kept between the bar and the arrow's bubble
function pageBarPath(w, hgt, arrow) {
  const L = w - 7;   // the bar's line: PB_GAP inside where the bubble meets the screen edge
  if (!arrow) return `M${L} 0V${hgt}`;
  // The bubble's tip circle is centred 26px into its box and halfway down; the bar runs PB_GAP outside its outline.
  const ox = arrow.x - 26, oy = arrow.y - BUMP_H / 2;
  if (oy < 0 || oy + BUMP_H > hgt) return `M${L} 0V${hgt}`;
  const pts = [];
  for (let y = 0; y <= BUMP_H; y += 2) {
    const k = bumpSlope(y), n = Math.hypot(1, k);
    pts.push(`${(ox + bumpX(y) - PB_GAP / n).toFixed(2)} ${(oy + y + PB_GAP * k / n).toFixed(2)}`);
  }
  return `M${L} 0V${oy.toFixed(2)}L${pts.join('L')}V${hgt}`;
}
// Gliding to another section from further down: the pill travels back to the top along with the page, taking on the
// next section's length on the way (dh: how much longer that one is), so it's in place when you land. ms 0 ends it.
function pageBarHome(dh, ms) {
  const bar = document.querySelector('.page-bar'); if (!bar) return;
  cancelAnimationFrame(bar._home); bar._homing = false;
  if (!ms || !bar._geo) return;
  const from = { ...bar._geo }, to = Math.max(from.c, from.h + dh), t0 = performance.now();
  bar._homing = true;
  const step = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - (1 - k) ** 3;
    bar._geo = { ...from, h: from.h + (to - from.h) * e, t: from.t * (1 - e) }; drawBar(bar);
    if (k < 1) bar._home = requestAnimationFrame(step); };
  bar._home = requestAnimationFrame(step);
}
// Bend the bar round the right-hand arrow, or let it spring straight when there's none. Returns the x of its line.
function pageBarBend(bar) {
  const box = bar.getBoundingClientRect(), w = Math.round(box.width), hgt = Math.round(box.height);
  if (!w || !hgt) return 0;
  const ar = document.querySelector('.dt-edge.r:not([hidden])');
  // Its round end is a 20px circle 6px in from the screen edge, halfway down the screen. Worked out from the screen
  // rather than read off the arrow, which is thrown off while the page gives its little sideways nudge.
  const arrow = ar ? { x: document.documentElement.clientWidth - 6 - box.left, y: innerHeight / 2 - box.top, r: 20 } : null;
  const svg = bar.firstChild;
  // The bend is kept as how far the bar steps left of its straight line at each height, so it can be eased in and out:
  // going onto the last section (no arrow) it snaps back to a tight straight line with a little twang, and coming
  // back it springs out round the arrow again.
  const L = w - 7, key = arrow ? `${w}|${hgt}|${arrow.x.toFixed(1)}|${arrow.y.toFixed(1)}` : bar._shapeKey;
  if (arrow && key !== bar._shapeKey) {
    const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tmp.setAttribute('d', pageBarPath(w, hgt, arrow)); svg.appendChild(tmp);
    const n = tmp.getTotalLength(), pts = [];
    for (let s = 0; s <= n; s += 2) { const q = tmp.getPointAtLength(s); pts.push([q.y, q.x - L]); }
    pts.push([hgt, 0]); tmp.remove();
    bar._shape = pts.filter((q, i) => i === 0 || i === pts.length - 1 || Math.abs(q[1]) > .01 || Math.abs(pts[i - 1][1]) > .01 || Math.abs(pts[i + 1]?.[1] ?? 0) > .01);
    bar._shapeKey = key;
  }
  if (!bar._shape) bar._shape = [[0, 0], [hgt, 0]];
  const bendTo = arrow ? 1 : 0;
  if (bar._bend == null || !bar._shown) { bar._bend = bendTo; bar._bendTo = bendTo; }
  bar._shown = true;
  if (bendTo !== bar._bendTo) {
    bar._bendTo = bendTo;
    const from = bar._bend, t0 = performance.now();
    cancelAnimationFrame(bar._spring);
    const step = (now) => {
      const k = (now - t0) / 1000;
      // a damped spring: overshoots a touch past the line, wobbles once, settles
      bar._bend = bendTo + (from - bendTo) * dtSpring(k);   // the arrow's own spring (dtArrows), so they keep their gap
      if (k > .7) bar._bend = bendTo;
      drawBar(bar);
      if (k <= .7) bar._spring = requestAnimationFrame(step);
    };
    bar._spring = requestAnimationFrame(step);
  }
  return L;
}
function pageBar() {
  let bar = document.querySelector('.page-bar');
  const want = state.user && state.tab === 'plans' && !isWide();
  if (!want) { bar?.remove(); return; }
  if (!bar) {
    bar = document.body.appendChild(Object.assign(document.createElement('i'), { className: 'page-bar',
      innerHTML: '<svg aria-hidden="true"><path class="pb-track"/><path class="pb-thumb"/><path class="pb-hit"/></svg>' }));
    bar.addEventListener('pointerdown', (ev) => {
      if (!ev.target.closest('.pb-hit')) return;
      ev.preventDefault();
      // Where you touch along the bar (by height, which follows the curve too) is where the pill's middle goes.
      const at = (y) => { const tb = bar._ys; if (!tb) return 0; const top = bar.getBoundingClientRect().top; let i = 0;
        while (i < tb.length - 1 && tb[i + 1][1] < y - top) i++; return tb[i][0]; };
      bar.classList.add('drag');
      const move = (e) => { const g = bar._g; if (!g) return;
        const f = Math.min(1, Math.max(0, (at(e.clientY) - g.th / 2) / Math.max(1, g.len - g.th)));
        scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)); };
      move(ev);
      const up = () => { bar.classList.remove('drag'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
      addEventListener('pointermove', move); addEventListener('pointerup', up);
    });
  }
  if (bar._homing) return;
  const h = document.documentElement.scrollHeight, c = innerHeight, t = scrollY;
  bar.classList.toggle('none', h <= c + 2);
  const box = bar.getBoundingClientRect(), w = Math.round(box.width), hgt = Math.round(box.height);
  if (!w || !hgt) return;
  const L = pageBarBend(bar);
  bar._geo = { L, hgt, h, c, t };
  drawBar(bar);
}
function drawBar(bar) {
  const { L, hgt, h, c, t } = bar._geo, a = bar._bend, [track, thumb, hit] = bar.firstChild.children;
  const d = a === 0 ? `M${L} 0V${hgt}` : 'M' + bar._shape.map(([y, dx]) => `${(L + dx * a).toFixed(2)} ${y.toFixed(1)}`).join('L');
  if (bar._d !== d) {
    bar._d = d; bar.firstChild.setAttribute('viewBox', `0 0 ${L + 9} ${hgt}`);
    [track, thumb, hit].forEach((el) => el.setAttribute('d', d));
    const len = track.getTotalLength();
    bar._g = { len };
    if (a === 0 || a === 1) { const ys = []; for (let s = 0; s <= len; s += 4) ys.push([s, track.getPointAtLength(s).y]); ys.push([len, hgt]); bar._ys = ys; }
  }
  const len = bar._g.len, th = Math.max(44, len * c / Math.max(h, 1));
  bar._g.th = th;
  const f = h > c ? Math.min(1, Math.max(0, t / (h - c))) : 0;
  thumb.style.strokeDasharray = `${th.toFixed(1)} ${(len + th).toFixed(1)}`;
  thumb.style.strokeDashoffset = `${(-(len - th) * f).toFixed(1)}`;
}
addEventListener('resize', () => { if (document.querySelector('.page-bar')) pageBar(); });
window.addEventListener('scroll', () => {
  const bar = document.querySelector('.page-bar'); if (!bar) return;
  pageBar(); bar.classList.add('on'); clearTimeout(bar._fade); bar._fade = setTimeout(() => bar.classList.remove('on'), 1200);
}, { passive: true });
let sbarFade = 0, sbarDrag = null;
app.addEventListener('scroll', (ev) => {
  const box = ev.target;
  if (!box.matches?.(SCROLLERS)) return;
  feedBars();
  const bar = box.nextElementSibling;
  bar?.classList.add('on'); clearTimeout(sbarFade);
  sbarFade = setTimeout(() => bar?.classList.remove('on'), 1200);
}, true);
window.addEventListener('resize', () => feedBars());
// Drag the bar itself to scroll quickly.
app.addEventListener('pointerdown', (ev) => {
  const bar = ev.target.closest('.sbar');
  if (!bar) return;
  const box = bar._box;
  if (!box) return;
  ev.preventDefault();
  const thumb = bar.firstChild.getBoundingClientRect();
  sbarDrag = { box, bar, off: ev.target === bar.firstChild ? ev.clientY - thumb.top : thumb.height / 2 };
  bar.classList.add('drag');
  const move = (e) => {
    const r = bar.getBoundingClientRect(), th = bar.firstChild.offsetHeight;
    const f = Math.min(1, Math.max(0, (e.clientY - sbarDrag.off - r.top) / Math.max(1, r.height - th)));
    box.scrollTop = f * (box.scrollHeight - box.clientHeight);
  };
  move(ev);
  const up = () => { bar.classList.remove('drag'); sbarDrag = null; removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
});
// An empty reply box closes again when you tap away from it.
app.addEventListener('focusout', (ev) => {
  const inp = ev.target.closest?.('[data-keep^="reply-"]');
  if (!inp || inp.value.trim()) return;
  const id = inp.dataset.keep.slice(6);
  setTimeout(() => { if (!app.contains(document.activeElement) || !document.activeElement.closest?.(`form[data-id="${id}"]`)) { state.openReplies.delete(id); render(); } }, 150);
});
// Suggestions are marked done (or back) by pressing and holding, so a stray tap can't cross one off.
async function toggleSuggest(id) {
  const sg = state.suggestions.find((x) => x.id === id);
  if (!sg) return;
  sg.done_at = sg.done_at ? null : new Date().toISOString(); render();
  const what = sg.body.length > 90 ? `${sg.body.slice(0, 87)}…` : sg.body;
  if (sg.done_at) flash(`Crossed off: ${what} ✅`, false, iSent('Crossed off', what, '✅')); else flash(`Back in the box: ${what} 📦`, false, iSent('Back in the box', what, '📦'));
  const { error } = await sb.from('suggestions').update({ done_at: sg.done_at }).eq('id', id);
  if (error) throw error;
}
// "We did it" in the date jar is a hold too: the button fills up while you hold, and only a full hold takes the idea out.
// One more episode down (press and hold, like "We did it", so a stray tap can't count one).
async function showPlus(id) {
  const w = state.watch.find((x) => x.id === id);
  if (!w) return;
  w.episode = Math.min(999, (w.episode || 1) + 1);
  flash(`Next up · S${w.season || 1} E${w.episode} 📺`);
  const { error } = await sb.from('watch_items').update({ episode: w.episode }).eq('id', id);
  if (error) throw error;
}
async function jarDone(id) {
  const idea = state.ideas.find((i) => i.id === id);
  if (!idea) return;
  idea.done_at = new Date().toISOString(); state.jarPick = null; render();
  flash('Done · it’s in Our dates 💕');
  const { error } = await sb.from('date_ideas').update({ done_at: idea.done_at }).eq('id', id);
  if (error) throw error;
}
let hold = null;
const HOLD_MS = 650, JAR_HOLD_MS = 900;
app.addEventListener('pointerdown', (ev) => {
  const el = ev.target.closest('[data-hold]');
  if (!el) return;
  const kind = el.dataset.hold, ms = ['jar-done', 'show-plus', 'book-plus', 'bill-settle'].includes(kind) ? JAR_HOLD_MS : HOLD_MS;
  const row = el.closest('.idea') || el;
  row.classList.add('holding');
  hold = { row, kind, x: ev.clientX, y: ev.clientY, t: setTimeout(() => {
    row.classList.remove('holding'); hold = null;
    navigator.vibrate?.(15);
    (kind === 'jar-done' ? jarDone(el.dataset.id) : kind === 'show-plus' ? showPlus(el.dataset.id) : kind === 'book-plus' ? bookPlus(el.dataset.id) : kind === 'bill-settle' ? settleBill(el.dataset.id) : toggleSuggest(el.dataset.id)).catch(fail);
  }, ms) };
});
const dropHold = () => { if (!hold) return; clearTimeout(hold.t); hold.row.classList.remove('holding'); hold = null; };
// Letting go too early on "We did it" says how it works instead of doing nothing.
app.addEventListener('pointerup', () => {
  if (hold?.kind === 'jar-done') flash('Hold “We did it” to mark it done 👆');
  if (hold?.kind === 'show-plus') flash('Hold +1 to count an episode 👆');
  if (hold?.kind === 'book-plus') flash('Hold it to count a chapter 👆');
  if (hold?.kind === 'bill-settle') flash('Hold it to settle up 👆');
  dropHold();
});
app.addEventListener('pointercancel', dropHold);
app.addEventListener('pointermove', (ev) => { if (hold && Math.hypot(ev.clientX - hold.x, ev.clientY - hold.y) > 10) dropHold(); });
app.addEventListener('contextmenu', (ev) => { if (ev.target.closest('[data-entry], [data-hold]')) ev.preventDefault(); });

async function setReaction(id, emoji) {
  const list = state.reactions[id] || [];
  const mine = list.find((r) => isMe(r.author));
  state.reactFor = null; state.customReact = false;
  if (mine && mine.emoji === emoji) {
    state.reactions[id] = list.filter((r) => r !== mine);
    render();
    const { error } = await sb.from('reactions').delete().match({ entry_id: id, author: state.user.id });
    if (error) throw error;
  } else {
    state.reactions[id] = [...list.filter((r) => r !== mine), { entry_id: id, author: state.user.id, emoji }];
    render();
    const { error } = await sb.from('reactions').upsert({ entry_id: id, author: state.user.id, emoji }, { onConflict: 'entry_id,author' });
    if (error) throw error;
    const entry = state.entries.find((e) => e.id === id);
    if (entry && !isMe(entry.author)) notify('reaction', id);
  }
}

// ── actions ─────────────────────────────────────────────────────
app.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const { action, id } = el.dataset;
  // The little x on dates, countdowns, films and jar ideas needs two taps: the first turns it into a red
  // "Delete?" pill, the second (within a few seconds) really deletes. A stray tap can't lose anything.
  if (['delete-cd', 'delete-idea', 'delete-watch', 'delete-pizza', 'delete-book', 'delete-book-note', 'delete-bill'].includes(action) && !el.classList.contains('armed')) {
    app.querySelectorAll('.x.armed').forEach((b) => b.classList.remove('armed'));
    el.classList.add('armed');
    clearTimeout(el._disarm); el._disarm = setTimeout(() => el.classList.remove('armed'), 3500);
    navigator.vibrate?.(10);
    return;
  }
  // Tapping a character makes it hop; if the tap also opens something, wait a beat so the hop shows.
  // Only Claudia's cloud on Home, the big character on the Loved page and the mood screen's character react.
  // On How to love the whole character is tappable, but not the list sitting on it.
  if (action === 'poke' && ev.target.closest('form, .thing, input, textarea, .being-empty')) return;
  if (action === 'poke' && el.closest('.mz-pair') && Date.now() < crossUntil) return;   // both just got cross: let that play
  if (action === 'poke' && Date.now() - careHeldAt < 600) return;   // that was a hold that sent her a hug or snack, not a tap
  if (action === 'care-hint') {   // a tap on her bubble only shows how: hold her (it never sends, and doesn't count as poking her)
    if (Date.now() - careHeldAt < 600) return;
    const { care, kind } = el.dataset;
    careHintUntil = Date.now() + 1800; render();
    const ch = app.querySelector(`.panel-top .panel-char[data-kind="${kind}"]`);
    careHint(ch?.closest('.panel-top'), ch, care, kind);
    clearTimeout(careHintT); careHintT = setTimeout(() => { careHintUntil = 0; render(); }, 1850);
    return;
  }
  const ch = action === 'poke' ? (el.closest('.being') || el) : null;
  if (ch) {
    // A different little reaction each time: a big boing or a giggly wiggle, plus a pop of hearts.
    // Keep tapping and they slowly get annoyed: a huff, then a grumpy shake, then properly cross.
    // The page's fade-in rule outranks the hop on a freshly opened page, so drop it once you start tapping.
    ch.closest('.view')?.classList.remove('enter');
    const level = annoyLevel(ch);
    const moves = ['boing', 'giggle', 'huff', 'shake'];
    const move = level >= 2 ? 'shake' : level === 1 ? 'huff' : moves[(Number(ch.dataset.n || 0) + 1) % 2];
    if (level === 0 && ch.dataset.mood && moodTap(ch, ch.dataset.mood, ch.dataset.kind)) return;
    if (level === 0) ch.dataset.n = moves.indexOf(move);
    ch.classList.remove(...moves, 'cross', 'sigh'); void ch.offsetWidth; ch.classList.add(move);
    if (level === 3) ch.classList.add('cross');
    ch.addEventListener('animationend', () => ch.classList.remove(move, 'cross'), { once: true });
    if (level === 0) popHearts(ch); else if (level === 1) popHearts(ch, 1); else popAnnoyed(ch, level);
    if (action === 'poke') return;
    await new Promise((ok) => setTimeout(ok, 280));
  }
  try {
    switch (action) {
      case 'tab':
        if (el.classList.contains('logo') && logoTapped()) {
          import('./webgame.js').then((m) => m.startWebGame({ kind: kindOf(state.user.id) }));
          findSecret('game');
          break;
        }
        // Tapping the tab you're already on glides back to the top, like iPhone apps do.
        if (el.dataset.tab === state.tab) { window.scrollTo({ top: 0, behavior: 'smooth' }); break; }
        state.tab = el.dataset.tab; state.message = ''; state.reactFor = null;
        history.replaceState(null, '', `#${state.tab}`);
        render(); window.scrollTo(0, 0);
        break;
      case 'set-page': state.setPage = el.dataset.page || ''; state.editName = false; render(); if (!isPad()) window.scrollTo(0, 0); break;
      case 'edit-name': state.editName = true; render(); break;
      case 'theme': {
        try { localStorage.setItem('us-theme', el.dataset.theme); } catch {}
        applyTheme(); render(); break;
      }
      case 'compose': state.composing = true; render(); break;
      case 'load-older': {
        const oldest = state.entries[state.entries.length - 1]?.created_at;
        if (!oldest) break;
        state.busy = true; render();
        const [e2, n2] = await Promise.all([
          sb.from('entries').select('*').lt('created_at', oldest).order('created_at', { ascending: false }).limit(300),
          sb.from('nudges').select('*').lt('created_at', oldest).order('created_at', { ascending: false }).limit(300),
        ]);
        state.busy = false;
        if (e2.error) throw e2.error;
        const seenN = new Set(state.nudges.map((x) => x.id));
        state.entries.push(...e2.data);
        if (!n2.error) state.nudges.push(...n2.data.filter((x) => realNote(x) && !seenN.has(x.id)));
        state.entriesMore = e2.data.length >= 300;
        render();
        break;
      }
      case 'open-recap': openRecap(el, cp.turnNote() ? 'capsula' : ''); break;
      case 'open-capsule': cp.open(el); break;
      case 'open-ruleta': state.tab = 'ruleta'; history.replaceState(null, '', '#ruleta'); render(); window.scrollTo(0, 0); break;
      case 'open-conoces': state.tab = 'conoces'; history.replaceState(null, '', '#conoces'); render(); window.scrollTo(0, 0); break;
      case 'ruleta-mode': if (!state.ruleta.spinning) { state.ruleta.mode = el.dataset.mode; render(); } break;
      case 'ruleta-spin': ruletaSpin(); break;
      case 'ruleta-match': await ruletaMatch(); break;
      case 'ruleta-closet': if (!state.ruleta.spinning) { state.ruleta.closetOpen = true; state.ruleta.closetFresh = true; render(); state.ruleta.closetFresh = false; } break;   // only the first draw slides up
      case 'ruleta-closet-close': state.ruleta.closetOpen = false; render(); break;
      case 'ruleta-closet-part': state.ruleta.closetPart = el.dataset.part; render(); break;
      case 'ruleta-closet-toggle': {
        const part = state.ruleta.closetPart, closet = ruClosetOf(state.user.id), i = Number(el.dataset.i);
        const list = closet[part].includes(i) ? closet[part].filter((x) => x !== i) : [...closet[part], i].sort((a, b) => a - b);
        if (list.length < 2) { flash('Keep at least two colors on the wheel 🎨'); break; }
        ruSaveCloset({ ...closet, [part]: list }); render(); break;
      }
      case 'open-draw': state.tab = 'draw'; history.replaceState(null, '', '#draw'); render(); window.scrollTo(0, 0); break;
      case 'draw-note': drawNotePad(); break;
      case 'draw-live': drawLive(); break;
      case 'reroll-round': await rerollRound(state.rounds.find((r) => r.id === id)); break;
      case 'draw-round': drawRoundPad(state.rounds.find((r) => r.id === id)); break;
      case 'surprise-round': await newRound(randomPrompt(state.rounds.map((r) => r.prompt)), true); break;
      case 'view-doodle': await viewDoodle(id); break;
      case 'dt-step': {
        // iPad on its side: step the row of boxes over by one.
        const row = isWide() && app.querySelector('.plans-cols');
        if (row) { const x = row.scrollLeft;
          const lefts = wideStops(row);
          const cur = lefts.reduce((a, v, n) => (Math.abs(v - x) < Math.abs(lefts[a] - x) ? n : a), 0);
          let n = cur + Number(el.dataset.n);
          row.scrollTo({ left: lefts[Math.max(0, Math.min(lefts.length - 1, n))], behavior: 'smooth' }); break; }
        dtGo(PLAN_SEGS.indexOf(state.seg) + Number(el.dataset.n)); break;
      }
      case 'dt-jump': {
        const k = el.dataset.go.split('/')[1], row = app.querySelector('.plans-cols'), card = row?.querySelector(`[data-seg="${k}"]`);
        if (!card) break;
        state.seg = k; history.replaceState(null, '', `#plans/${k}`); row._mark?.(k);
        row._jumpUntil = Date.now() + 700;
        row.scrollTo({ left: wideStopFor(row, PLAN_SEGS.indexOf(k)), behavior: 'smooth' });
        break;
      }
      case 'go': {
        const [t, seg] = el.dataset.go.split('/');
        if (t === 'page') { openPage(seg); break; }
        if (t === 'capsula') { state.message = ''; render(); openRecap(el, 'capsula'); break; }
        if (t === 'draw' && seg) { state.message = ''; render(); location.hash = el.dataset.go; break; }   // opens that drawing, like its notification
        // A tab on Our dates glides across to its section, like a swipe.
        if (t === 'plans' && seg && state.tab === 'plans' && !isWide() && el.closest('.dtabs') && seg !== state.seg) { dtGo(PLAN_SEGS.indexOf(seg)); break; }
        state.tab = t; if (seg) state.seg = seg; state.message = ''; state.reactFor = null;
        history.replaceState(null, '', `#${el.dataset.go}`);
        render(); window.scrollTo(0, 0);
        break;
      }
      case 'focus-reminder': window.scrollTo(0, 0); app.querySelector('#rem-title')?.focus(); break;
      case 'close-compose': state.composing = false; render(); break;
      case 'open-mood': state.moodSheet = true; state.moodPicked = false; state.draftMoodKey = todayMood(state.user.id); render(); break;
      case 'close-mood': state.moodSheet = false; render(); break;
      case 'open-moods': findSecret('moodpie'); state.moodSheet = false; state.tab = 'moods'; state.moodsWho = state.user.id; state.message = ''; history.replaceState(null, '', '#moods'); render(); window.scrollTo(0, 0); break;
      case 'moods-range': state.moodsRange = el.dataset.range; render(); break;
      case 'moods-more': state.moodsAll = true; render(); break;
      case 'moods-less': state.moodsAll = false; render(); app.querySelectorAll('.moods-list').forEach((l) => { l.scrollTop = 0; }); break;
      case 'moods-who': state.moodsWho = id; render(); break;
      // It looks down at "See our moods" when the page opens; once you pick a mood it keeps that mood's face.
      case 'draft-mood': state.draftMoodKey = el.dataset.mood; state.moodPicked = true; render(); break;
      case 'save-mood': {
        const mood = state.draftMoodKey || 'happy';
        const row = { user_id: state.user.id, day: dateKey(), mood };
        state.moods = [...state.moods.filter((x) => !(x.user_id === row.user_id && x.day === row.day)), row];
        state.moodSheet = false; render();
        flash('Guardado, bebé 💕');
        const { error } = await sb.from('daily_moods').upsert(row, { onConflict: 'user_id,day' });
        if (error) throw error;
        // Every pick also goes in the mood history (for the mood stats), so changing your mood during the day
        // counts each mood, not just the last one. Quietly does nothing until the mood_log table exists.
        sb.from('mood_log').insert({ user_id: state.user.id, mood }).then(() => {}, () => {});
        state.moodLog?.push({ user_id: state.user.id, mood, at: new Date().toISOString() });
        notify('mood', mood);
        break;
      }
      case 'loved-for': state.lovePage = 0; state.lovedFor = id; render(); break;
      case 'love-page': state.lovePage = Number(el.dataset.i); layoutLove(); break;
      case 'love-more': { const n = +(app.querySelector('.lv-pages')?.dataset.n || 1); state.lovePage = ((state.lovePage || 0) + 1) % n; layoutLove(); break; }
      case 'love-done': {
        const it = state.loveItems.find((x) => x.id === id);
        if (it.last_done_at && dateKey(new Date(it.last_done_at)) === dateKey()) break;
        it.done_count = (it.done_count || 0) + 1; it.last_done_at = new Date().toISOString();
        // The thought's cloud gives a happy little pop before it shows "Done today"
        const cloud = el.closest('.thing');
        if (cloud) { cloud.classList.remove('popped'); void cloud.offsetWidth; cloud.classList.add('popped'); await new Promise((ok) => setTimeout(ok, 420)); }
        render();
        const { error } = await sb.from('love_items').update({ done_count: it.done_count, last_done_at: it.last_done_at }).eq('id', id);
        if (error) throw error;
        notify('love', id);
        break;
      }
      case 'suggest-done': await toggleSuggest(id); break;
      case 'delete-suggest':
        state.suggestions = state.suggestions.filter((x) => x.id !== id); render();
        { const { error } = await sb.from('suggestions').delete().eq('id', id); if (error) throw error; }
        break;
      case 'delete-love':
        state.loveItems = state.loveItems.filter((x) => x.id !== id); render();
        { const { error } = await sb.from('love_items').delete().eq('id', id); if (error) throw error; }
        break;
      case 'dismiss': state.message = ''; render(); break;
      case 'delete-pizza':
        state.pizza = state.pizza.filter((p) => p.id !== id); if (state.pzOpen === id) state.pzOpen = null; render();
        { const { error } = await sb.from('pizza_places').delete().eq('id', id); if (error) throw error; }
        break;
      case 'bk-open': state.bkOpen = id || null; render(); app.querySelector('.bk-main')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); break;
      case 'bk-minus': { const b = state.books.find((x) => x.id === id); if (b) await saveMark(id, { chapter: Math.max(0, bkAt(b, state.user.id) - 1) }); break; }
      case 'bk-star': await saveMark(id, { stars: Number(el.dataset.n) }); break;
      case 'bk-start': case 'bk-shelve': {
        const b = state.books.find((x) => x.id === id); if (!b) break;
        const row = action === 'bk-start' ? { started_at: new Date().toISOString() } : { finished_at: new Date().toISOString() };
        Object.assign(b, row); state.bkOpen = null; render();
        if (action === 'bk-shelve') flash('On our shelf. Tap it to open it again. 📚');
        { const { error } = await sb.from('books').update(row).eq('id', id); if (error) throw error; }
        break;
      }
      case 'delete-book':
        state.books = state.books.filter((b) => b.id !== id); if (state.bkOpen === id) state.bkOpen = null; render();
        { const { error } = await sb.from('books').delete().eq('id', id); if (error) throw error; }
        break;
      case 'bill-open': state.billOpen = id; render(); app.querySelector('.bl-rc')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); break;
      case 'bill-kind': state.billKind = el.dataset.k; render(); break;
      case 'bill-paid': await saveBillLine(id, Number(el.dataset.n), { paid_by: el.dataset.u }); break;
      case 'bill-split': await saveBill(id, { split: el.dataset.k }); break;
      case 'bill-unsettle': state.billOpen = id; await saveBill(id, { settled_at: null }); break;
      case 'bill-line': case 'bill-unline': {
        const b = state.bills.find((x) => x.id === id); if (!b) break;
        const saved = saveBill(id, { lines: action === 'bill-line' ? [...b.lines, { id: Date.now().toString(36), kind: el.dataset.k, amount: 0, paid_by: state.user.id }] : b.lines.filter((_, i) => i !== Number(el.dataset.n)) });
        if (action === 'bill-line') [...app.querySelectorAll('[data-bill-amount]')].at(-1)?.focus({ preventScroll: true });
        await saved; break;
      }
      case 'delete-bill':
        state.bills = state.bills.filter((b) => b.id !== id); if (state.billOpen === id) state.billOpen = null; render();
        { const { error } = await sb.from('bills').delete().eq('id', id); if (error) throw error; }
        break;
      case 'delete-book-note':
        state.bookNotes = state.bookNotes.filter((n) => n.id !== id); render();
        { const { error } = await sb.from('book_notes').delete().eq('id', id); if (error) throw error; }
        break;
      case 'pz-pick': { const n = Number(el.dataset.n); state.pzPick = n;
        const box = app.querySelector('.pz-open'), d = pzDraftPizza();
        if (box && d) box.outerHTML = pizzaBox(d); else render();
        break; }
      case 'pz-open': state.pzOpen = id; render(); app.querySelector('.pz-open')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); break;
      case 'pz-rate': {
        const pz = state.pizza.find((p) => p.id === id), n = Number(el.dataset.n);
        if (!pz || pzMine(pz) === n) break;
        pz.scores = { ...pzScores(pz), [state.user.id]: n }; pz.slices = Math.max(1, Math.round(pzAvg(pz))); state.pzOpen = id; render();
        { let { error } = await sb.from('pizza_places').update({ scores: pz.scores, slices: pz.slices }).eq('id', id);
          if (error && /scores/.test(error.message || '')) ({ error } = await sb.from('pizza_places').update({ slices: pz.slices }).eq('id', id));   // before the scores column exists
          if (error) throw error; }
        break;
      }
      case 'delete-cd':
        state.countdowns = state.countdowns.filter((c) => c.id !== id); render();
        { const { error } = await sb.from('countdowns').delete().eq('id', id); if (error) throw error; }
        break;
      case 'jar-pick': {
        const pool = state.ideas.filter((i) => !i.done_at && i.id !== state.jarPick);
        const all = pool.length ? pool : state.ideas.filter((i) => !i.done_at);
        state.jarPick = all.length ? all[Math.floor(Math.random() * all.length)].id : null;
        render();
        break;
      }
      case 'calendar': {
        // The feed link holds a private key, so it's fetched from the server rather than kept in the code.
        const { data: cal, error } = await sb.functions.invoke('notify', { body: { kind: 'calendar' } });
        if (error || !cal?.url) throw new Error('Couldn’t get the calendar link. Try again in a minute.');
        location.href = cal.url.replace(/^https:/, 'webcal:');
        break;
      }
      case 'watch-pick': {
        const pool = state.watch.filter((w) => !w.watched_at && !onShelf(w) && w.id !== state.watchPick);
        if (pool.length) state.watchPick = pool[Math.floor(Math.random() * pool.length)].id;
        render();
        break;
      }
      case 'watch-toggle': {
        const w = state.watch.find((x) => x.id === id);
        w.watched_at = w.watched_at ? null : new Date().toISOString();
        if (state.watchPick === id) state.watchPick = null;
        if (state.shelfOpen === id) state.shelfOpen = null;
        render();
        const { error } = await sb.from('watch_items').update({ watched_at: w.watched_at }).eq('id', id);
        if (error) throw error;
        break;
      }
      case 'watch-kind': state.watchKind = el.dataset.kind; render(); break;
      case 'watch-step': {
        // Nudge the season or the next episode of a show on the shelf.
        const w = state.watch.find((x) => x.id === id), f = el.dataset.field;
        const next = Math.min(f === 'season' ? 99 : 999, Math.max(1, (w[f] || 1) + Number(el.dataset.d)));
        if (next === (w[f] || 1)) break;
        const was = showStatus(w);
        w[f] = next;
        if (f === 'season' && Number(el.dataset.d) > 0) w.episode = 1;
        // Keep it on the shelf even if it's nudged back to S1 E1.
        const row = { season: w.season || 1, episode: w.episode || 1 };
        if (was === 'watching' && w.status !== 'watching') row.status = w.status = 'watching';
        render();
        await saveShow(id, row);
        break;
      }
      case 'show-start': {
        // A show comes out of the bucket onto the TV shelf. After E1 it's straight on to E2; "already partway in"
        // opens its menu so you can set where you're up to.
        const w = state.watch.find((x) => x.id === id);
        w.status = 'watching';
        if (el.dataset.watched) w.episode = Math.min(999, (w.episode || 1) + 1);
        else state.shelfOpen = id;
        state.watchPick = null; state.openLists.bucket = false;
        if (el.dataset.watched) flash(`On the TV shelf · next up S${w.season || 1} E${w.episode || 1} 📺`); else render();
        await saveShow(id, { status: 'watching', episode: w.episode || 1 });
        break;
      }
      case 'shelf-more': state.shelfOpen = state.shelfOpen === id ? null : id; render(); break;
      case 'show-wait': {
        // Caught up: it waits on the shelf for the next season, and stays out of "Pick one for us".
        const w = state.watch.find((x) => x.id === id);
        Object.assign(w, { status: 'waiting', season: Math.min(99, (w.season || 1) + 1), episode: 1 });
        state.shelfOpen = null;
        flash(`Waiting for season ${w.season} ⏳`);
        await saveShow(id, { status: 'waiting', season: w.season, episode: 1 });
        break;
      }
      case 'show-out': {
        const w = state.watch.find((x) => x.id === id);
        w.status = 'watching';
        flash(`Season ${w.season || 1} is out · next up E${w.episode || 1} 📺`);
        await saveShow(id, { status: 'watching' });
        break;
      }
      case 'delete-watch':
        state.watch = state.watch.filter((x) => x.id !== id); render();
        { const { error } = await sb.from('watch_items').delete().eq('id', id); if (error) throw error; }
        break;
      case 'to-top': {
        // The star rockets up and the page follows it.
        const star = el.querySelector('svg');
        const r0 = star.getBoundingClientRect();
        const fly = star.cloneNode(true);
        fly.classList.add('star-fly');
        fly.style.cssText = `left:${r0.left}px;top:${r0.top}px;width:${r0.width}px;height:${r0.height}px;--up:${-r0.top - 80}px`;
        document.body.appendChild(fly);
        star.style.visibility = 'hidden';
        setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 120);
        setTimeout(() => { fly.remove(); star.style.visibility = ''; }, 1100);
        break;
      }
      case 'edit-idea': {
        state.editIdea = id; render();
        const ta = app.querySelector('.idea-edit textarea');
        if (ta) { fitText(ta); ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); }
        break;
      }
      case 'edit-cancel': state.editIdea = null; render(); break;
      case 'edit-entry': {
        state.reactFor = null; state.customReact = false; state.editEntry = id; render();
        const ta = app.querySelector('.entry-edit textarea');
        if (ta) { fitText(ta); ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); }
        break;
      }
      case 'edit-entry-cancel': state.editEntry = null; render(); break;
      case 'cam-click': {
        // Flash, then the long polaroid prints out.
        // A glow from the camera itself rather than a full white screen, so it never meets the status bar in a hard edge.
        const f = document.createElement('div'); f.className = 'flash';
        const cr = el.getBoundingClientRect();
        f.style.setProperty('--fx', `${cr.left + cr.width / 2}px`); f.style.setProperty('--fy', `${cr.top + cr.height * .45}px`);
        document.body.appendChild(f);
        setTimeout(() => f.remove(), 700);
        await new Promise((ok) => setTimeout(ok, 220));
        state.camOpen = true; state.camPrint = true; render();
        break;
      }
      case 'delete-idea':
        state.ideas = state.ideas.filter((i) => i.id !== id); if (state.jarPick === id) state.jarPick = null; render();
        { const { error } = await sb.from('date_ideas').delete().eq('id', id); if (error) throw error; }
        break;
      case 'who': state.who = el.dataset.i === '' ? null : Number(el.dataset.i); state.message = ''; render(); break;
      case 'nudge': {
        kissFly(el);
        const { data: row, error } = await sb.from('nudges').insert({}).select().single();
        if (error) throw error;
        besitoPush(row.id);   // the buzz goes out first, then the screen catches up
        if (!state.nudges.some((n) => n.id === row.id)) state.nudges.unshift(row);   // the live feed may have brought it already
        kissRun = Date.now() - kissRunT < 4000 ? kissRun + 1 : 1; kissRunT = Date.now();
        flash(kissRun > 1 ? `${kissRun} besitos enviados a ${nameOf(partnerId())} 💋` : `Besito enviado a ${nameOf(partnerId())} 💋`, kissRun > 1, iSent(kissRun > 1 ? `${kissRun} besitos enviados` : 'Besito enviado', `a ${nameOf(partnerId())}`, '💋'));
        break;
      }
      case 'signout': await sb.auth.signOut(); state.profiles = {}; state.entries = []; render(); break;
      case 'edit-answer': state.editingAnswer = true; render(); break;
      case 'ask-yes': await askYes(); break;
      case 'ask-replay': yayScene(); break;
      case 'ask-exit': state.askPreview = null; render(); window.scrollTo(0, 0); break;
      case 'toggle-done': state.showDone = !state.showDone; render(); break;
      case 'toggle-replies':
        state.openReplies.has(id) ? state.openReplies.delete(id) : state.openReplies.add(id);
        render();
        break;
      case 'open-react': openReact(id, el.closest('[data-entry]') || el); break;
      case 'close-react': state.reactFor = null; state.customReact = false; render(); break;
      case 'reply-from-react': state.reactFor = null; state.customReact = false; state.openReplies.add(id); render(); app.querySelector(`[data-keep="reply-${id}"]`)?.focus(); break;
      case 'react-custom': state.customReact = true; render(); break;
      case 'react': await setReaction(id, el.dataset.emoji); break;
      case 'delete-entry':
        if (!confirm('Delete this page? This can’t be undone.')) return;
        { const { error } = await sb.from('entries').delete().eq('id', id); if (error) throw error; }
        state.entries = state.entries.filter((e) => e.id !== id);
        state.reactFor = null;
        render();
        break;
      case 'delete-reply':
        { const { error } = await sb.from('replies').delete().eq('id', id); if (error) throw error; }
        await loadAll(); render();
        break;
      case 'toggle-rem': {
        const r = state.reminders.find((x) => x.id === id);
        const done = !r.done;
        Object.assign(r, { done, done_at: done ? new Date().toISOString() : null, done_by: done ? state.user.id : null });
        render();
        const { error } = await sb.from('reminders').update({ done, done_at: r.done_at, done_by: r.done_by }).eq('id', id);
        if (error) throw error;
        break;
      }
      case 'delete-rem':
        state.reminders = state.reminders.filter((x) => x.id !== id);
        render();
        { const { error } = await sb.from('reminders').delete().eq('id', id); if (error) throw error; }
        break;
      case 'push-on': await enablePush(); flash('Notifications on 🔔'); break;
      case 'push-off': await disablePush(); render(); break;
      case 'push-test': {
        const { data: t, error } = await sb.functions.invoke('notify', { body: { kind: 'test' } });
        if (error) throw new Error('Couldn’t send a test. Try again in a minute.');
        flash(t?.sent ? 'Sent. Check your lock screen 🔔' : 'This phone isn’t signed up yet. Turn them off and on again. 😕');
        break;
      }
    }
  } catch (err) { fail(err); scheduleReload(); }
});

const sending = new Set();
app.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.target;
  const data = Object.fromEntries(new FormData(form));
  const kind = form.dataset.form;
  if (state.busy) return;
  // One send at a time per form: a second tap while the first is still saving used to add it twice.
  if (sending.has(kind)) return;
  sending.add(kind);
  state.message = '';
  try {
    switch (kind) {
      case 'auth': {
        state.busy = true; render();
        const { error } = await sb.auth.signInWithPassword({ email: PEOPLE[state.who].email, password: data.code });
        state.busy = false;
        if (error) { state.message = 'That code didn’t work. Try again.'; render(); return; }
        break;
      }
      case 'name': {
        const name = data.name.trim();
        if (!name) return;
        const { error } = await sb.from('profiles').upsert({ id: state.user.id, name, updated_at: new Date().toISOString() });
        if (error) throw error;
        state.profiles[state.user.id] = { ...state.profiles[state.user.id], id: state.user.id, name };
        if (state.tab === 'me') state.message = 'Saved ✅';
        state.editName = false;
        await loadAll(); subscribe(); render();
        break;
      }
      case 'entry': {
        const body = data.body.trim();
        if (!body) return;
        state.busy = true;
        const open_at = data.open_on ? new Date(`${data.open_on}T08:00`).toISOString() : null;
        const { data: row, error } = await sb.from('entries').insert({ body, mood: todayMood(state.user.id), open_at }).select().single();
        if (error) throw error;
        form.reset();
        state.entries.unshift(row);
        state.composing = false; state.busy = false;
        render();
        notify('entry', row.id);
        break;
      }
      case 'reply': {
        const body = data.body.trim();
        if (!body) return;
        const entryId = form.dataset.id;
        const { data: row, error } = await sb.from('replies').insert({ entry_id: entryId, body }).select().single();
        if (error) throw error;
        form.reset();
        (state.replies[entryId] ||= []).push(row);
        render();
        app.querySelector(`[data-keep="reply-${entryId}"]`)?.focus();
        notify('reply', row.id);
        break;
      }
      case 'custom-react': {
        const emoji = (data.emoji || '').trim();
        if (emoji) await setReaction(form.dataset.id, [...new Intl.Segmenter().segment(emoji)][0].segment);
        break;
      }
      case 'answer': {
        // Show the answer straight away and save it in the background, instead of waiting for the
        // save and a full reload of everything (which made the button feel stuck and the flip glitchy).
        const body = data.body.trim();
        if (!body) return;
        const day = dateKey(), prev = state.answers;
        const draft = { id: `tmp-${Date.now()}`, question_date: day, author: state.user.id, body, created_at: new Date().toISOString() };
        state.answers = [...prev.filter((a) => !(a.question_date === day && a.author === state.user.id)), draft];
        form.reset(); document.activeElement?.blur?.();
        const firstTime = !state.editingAnswer;
        state.editingAnswer = false;
        if (firstTime) { state.flipAnswer = day; setTimeout(() => { state.flipAnswer = null; }, 800); }   // their card flips over once
        render();
        const { data: row, error } = await sb.from('answers').upsert(
          { question_date: day, author: state.user.id, body },
          { onConflict: 'question_date,author' }
        ).select().single();
        if (error) { state.answers = prev; render(); const ta = app.querySelector('form[data-form="answer"] textarea'); if (ta) ta.value = body; throw error; }
        if (row) state.answers = state.answers.map((a) => (a === draft ? row : a));
        if (firstTime && row) notify('answer', row.id);
        break;
      }
      case 'suggest': {
        const field = form.querySelector('input'), from = field.getBoundingClientRect();
        field.blur(); form.reset(); postSlip(data.body.trim(), from);
        const { data: row, error } = await sb.from('suggestions').insert({ body: data.body.trim() }).select().single();
        if (error) { field.value = data.body; throw error; }
        state.suggestions.unshift(row); state.openLists.suggest = true; render();
        notify('suggest', row.id);
        break;
      }
      case 'round': {
        const prompt = (data.prompt || '').trim();
        if (!prompt) break;
        form.reset();
        await newRound(prompt);
        break;
      }
      case 'note': {
        const message = data.message.trim();
        if (!message) break;
        const { data: row, error } = await sb.from('nudges').insert({ message }).select().single();
        if (error) throw error;
        form.reset(); state.nudges.unshift(row);
        flash(`Notita enviada a ${nameOf(partnerId())} ✉️`, false, iSent('Notita enviada', `a ${nameOf(partnerId())}`, '✉️'));
        notify('nudge', row.id);
        break;
      }
      case 'love': {
        const { data: row, error } = await sb.from('love_items').insert({ for_user: form.dataset.for, title: data.title.trim(), kind: data.kind || 'words' }).select().single();
        if (error) throw error;
        form.reset(); state.loveItems.push(row); render();
        break;
      }
      case 'countdown': {
        const { data: row, error } = await sb.from('countdowns').insert({ title: data.title.trim(), date: data.date }).select().single();
        if (error) throw error;
        form.reset(); state.countdowns.push(row); render();
        notify('countdown', row.id);
        break;
      }
      case 'entry-edit': {
        const body = data.body.trim(), e = state.entries.find((x) => x.id === form.dataset.id);
        if (!e || !body) break;
        const before = e.body;
        e.body = body; state.editEntry = null; render();
        const { error } = await sb.from('entries').update({ body }).eq('id', e.id);
        if (error) { e.body = before; render(); throw error; }
        break;
      }
      case 'idea-edit': {
        const title = data.title.trim(), it = state.ideas.find((x) => x.id === form.dataset.id);
        if (!it || !title) break;
        it.title = title; state.editIdea = null; render();
        const { error } = await sb.from('date_ideas').update({ title }).eq('id', it.id);
        if (error) throw error;
        break;
      }
      case 'idea': {
        const { data: row, error } = await sb.from('date_ideas').insert({ title: data.title.trim() }).select().single();
        if (error) throw error;
        form.reset(); state.ideas.unshift(row); render();
        notify('idea', row.id);
        break;
      }
      case 'watch': {
        const { data: row, error } = await sb.from('watch_items').insert({ title: data.title.trim(), kind: state.watchKind }).select().single();
        if (error) throw error;
        form.reset(); state.watch.unshift(row); render();
        notify('watch', row.id);
        break;
      }
      case 'pizza': {
        if (!state.pzPick) { flash('Tap a slice on the pizza to score it 🍕'); app.querySelector('.pz-open')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        const pzRow = { name: data.title.trim(), ordered: (data.ordered || '').trim() || null, slices: state.pzPick, ate_on: data.date, scores: { [state.user.id]: state.pzPick } };
        let { data: row, error } = await sb.from('pizza_places').insert(pzRow).select().single();
        if (error && /scores/.test(error.message || '')) { delete pzRow.scores; ({ data: row, error } = await sb.from('pizza_places').insert(pzRow).select().single()); }   // before the scores column exists
        if (error) throw error;
        form.reset(); state.pizza.unshift(row); state.pzPick = 0; state.pzDraft = null; state.pzOpen = row.id; render();
        notify('pizza', row.id);
        break;
      }
      case 'book': {
        const row0 = { title: data.title.trim(), author: (data.author || '').trim() || null, chapters: Number(data.chapters), started_at: bkReading() ? null : new Date().toISOString() };
        const { data: row, error } = await sb.from('books').insert(row0).select().single();
        if (error && /books/.test(error.message || '')) return flash('The book club needs its one database update first 😕');
        if (error) throw error;
        form.reset(); state.books.unshift(row); state.bkOpen = null; render();
        if (!row.started_at) flash('Added to Up next 📚');
        notify('book', row.id);
        break;
      }
      case 'bill': {
        const total = cents(data.total); if (!total) return flash('The total needs a number 🧾');
        const { data: row, error } = await sb.from('bills').insert({ place: data.place.trim(), lines: [{ id: Date.now().toString(36), kind: state.billKind || 'food', amount: total, paid_by: state.user.id }], split: 'half', ate_on: data.date || dateKey() }).select().single();
        if (error && /bills/.test(error.message || '')) return flash('La cuenta needs its one database update first 😕');
        if (error) throw error;
        form.reset(); state.bills.unshift(row); state.billOpen = row.id; state.billKind = null; billPrinted = { id: row.id, at: Date.now() };
        notify('bill', row.id);
        document.activeElement?.blur();   // the keyboard goes away, so you can see it print
        render();
        break;
      }
      case 'book-note': {
        const b = state.books.find((x) => x.id === form.dataset.id); if (!b || !data.body.trim()) break;
        const { data: row, error } = await sb.from('book_notes').insert({ book_id: b.id, chapter: bkAt(b, state.user.id), body: data.body.trim() }).select().single();
        if (error) throw error;
        form.reset(); state.bookNotes.unshift(row); render();
        break;
      }
      case 'log-date': {
        const [y, m, d] = data.date.split('-').map(Number);
        const { data: row, error } = await sb.from('date_ideas').insert({ title: data.title.trim(), done_at: new Date(y, m - 1, d, 20).toISOString() }).select().single();
        if (error) throw error;
        form.reset(); state.ideas.unshift(row); state.camOpen = true; state.camPrint = true; render();
        notify('been', row.id);
        break;
      }
      case 'reminder': {
        const title = data.title.trim();
        if (!title) return;
        const p = partnerId();
        const assignee = data.who === 'me' ? state.user.id : data.who === 'them' && p ? p : null;
        const due_at = data.due ? new Date(data.due).toISOString() : null;
        const { data: row, error } = await sb.from('reminders').insert({ title, due_at, assignee }).select().single();
        if (error) throw error;
        form.reset();
        state.reminders.unshift(row);
        render();
        notify('reminder', row.id);
        break;
      }
    }
  } catch (err) { fail(err); } finally { sending.delete(kind); }
});

boot().catch(fail);


// ─── The big question (Shuen only) ─────────────
// Hidden on Shuen's account: press and hold "Secrets" in Settings to open a private sheet. Write the
// question (and a note if you like), pick the day, and on that day it replaces the question of the day for
// both of you. Before then it shows nowhere. Preview shows the question page exactly as she'll see it.
// Claudia's account never gets the sheet.
const askKey = 'us-ask';
const askSaved = () => { try { return JSON.parse(localStorage.getItem(askKey)) || {}; } catch { return {}; } };
const askMine = () => state.user && kindOf(state.user.id) === 'arch';
const HEART_D_ASK = 'M50 88C22 68 4 51 4 30 4 15 15 4 29 4c9 0 16 5 21 12C55 9 62 4 71 4c14 0 25 11 25 26 0 21-18 38-46 58Z';
(function askHold() {
  let timer = null;
  const stop = () => { clearTimeout(timer); timer = null; };
  addEventListener('touchstart', (e) => {
    if (!askMine() || !e.target.closest?.('.secret-hold')) return;
    timer = setTimeout(() => { timer = null; navigator.vibrate?.(15); askSheet(); }, 700);
  }, { passive: true });
  addEventListener('mousedown', (e) => {
    if (!askMine() || !e.target.closest?.('.secret-hold')) return;
    timer = setTimeout(() => { timer = null; askSheet(); }, 700);
  });
  ['touchend', 'touchmove', 'touchcancel', 'mouseup'].forEach((t) => addEventListener(t, stop, { passive: true }));
})();
// The ask that's set and still to come (or today's), if there is one.
const askSet = () => state.answers.filter((a) => isAsk(a) && isMe(a.author) && a.question_date >= dateKey())
  .map((a) => askFor(a.question_date, false)).filter(Boolean)[0] || null;
function askSheet() {
  if (document.querySelector('.ask-sheet')) return;
  const her = nameOf(partnerId());
  const set = askSet(), saved = set || askSaved();
  const today = dateKey();
  const wrap = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ask-sheet-wrap' }));
  wrap.innerHTML = `
    <div class="ask-dim"></div>
    <form class="ask-sheet">
      <h3>A secret for ${esc(her)} 🤫</h3>
      <p class="ask-soft">On the day you pick, this becomes the question of the day for both of you, with YES and No for ${esc(her)} to answer. Until then it shows nowhere.</p>
      ${set ? `<p class="ask-set">Set for ${esc(prettyDate(set.date))} 💗 <button type="button" class="link ask-cancel">Cancel it</button></p>` : ''}
      <input name="q" maxlength="80" value="${esc(saved.q || `${her}, will you be my girlfriend?`)}" autocomplete="off">
      <textarea name="note" maxlength="240" rows="3" placeholder="Add a little note under the question (optional)">${esc(saved.note || '')}</textarea>
      <label class="ask-day"><span>Ask ${esc(her)} on</span><input type="date" name="day" min="${today}" value="${set?.date || today}" required></label>
      <p class="ask-err" hidden></p>
      <button class="ask-go" type="submit">${set ? 'Save changes' : 'Set it for that day'} 💗</button>
      <button class="ask-prev" type="button">Preview how she’ll see it</button>
      <button class="ask-close" type="button">Close</button>
    </form>`;
  requestAnimationFrame(() => wrap.classList.add('on'));
  const form = wrap.querySelector('form'), err = wrap.querySelector('.ask-err');
  const close = () => { wrap.classList.remove('on'); setTimeout(() => wrap.remove(), 300); };
  const read = () => {
    const q = form.q.value.trim() || `${her}, will you be my girlfriend?`, note = form.note.value.trim();
    try { localStorage.setItem(askKey, JSON.stringify({ q, note })); } catch {}
    return { q, note };
  };
  const oops = (text) => { err.textContent = text; err.hidden = false; };
  wrap.querySelector('.ask-dim').onclick = close;
  wrap.querySelector('.ask-close').onclick = close;
  wrap.querySelector('.ask-prev').onclick = () => {
    const { q, note } = read();
    document.activeElement?.blur?.();
    close();
    state.askPreview = { q, note, preview: true, author: state.user.id };
    state.tab = 'question'; history.replaceState(null, '', '#question'); render(); window.scrollTo(0, 0);
  };
  wrap.querySelector('.ask-cancel')?.addEventListener('click', async () => {
    const { error } = await sb.from('answers').delete().eq('id', set.id);
    if (error) return oops('Couldn’t cancel it. Try again in a moment.');
    state.answers = state.answers.filter((a) => a.id !== set.id);
    close(); render();
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    const { q, note } = read(), day = form.day.value;
    if (!day || day < dateKey()) return oops('Pick today or a day after.');
    // the day's answers can't clash: yours would be replaced, and hers couldn't be saved
    const taken = state.answers.find((a) => a.question_date === day && !isAsk(a));
    if (taken) return oops(isMe(taken.author) ? 'You already answered that day’s question. Pick another day.' : `${her} already answered that day’s question. Pick another day.`);
    const go = form.querySelector('.ask-go'); go.disabled = true;
    try {
      if (set && set.date !== day) {
        const { error } = await sb.from('answers').delete().eq('id', set.id);
        if (error) throw error;
        state.answers = state.answers.filter((a) => a.id !== set.id);
      }
      const body = ASK_MARK + JSON.stringify({ q, note });
      const { data: row, error } = await sb.from('answers').upsert({ question_date: day, author: state.user.id, body }, { onConflict: 'question_date,author' }).select().single();
      if (error) throw error;
      state.answers = [...state.answers.filter((a) => !(a.question_date === day && isMe(a.author))), row || { id: `tmp-${Date.now()}`, question_date: day, author: state.user.id, body }];
      document.activeElement?.blur?.();
      close(); render();
      flash(`Set for ${prettyDate(day)} 💗`);
    } catch { go.disabled = false; oops('Couldn’t save it. Try again in a moment.'); }
  };
}
// The celebration after YES: you both walk in from either side, meet in the middle, lean in until you
// touch, and hearts burst out from where you meet. Tap anywhere (or the x) to go back.
function yayScene() {
  document.querySelector('.ask')?.remove();
  const me = state.user.id, her = partnerId(), kind = kindOf(me), herKind = kindOf(her);
  const el = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ask' }));
  el.innerHTML = `
    <button type="button" class="ask-x" aria-label="Close">✕</button>
    <div class="ask-pair">
      <div class="ask-me"><div class="ask-bob">${character(kind, 'happy')}</div></div>
      <div class="ask-her"><div class="ask-bob">${character(herKind, 'happy')}</div></div>
    </div>
    <div class="ask-done"><div class="ask-yay">YAY!!</div><p>Official since ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>`;
  const $ = (c) => el.querySelector(c);
  const meEl = $('.ask-me'), herEl = $('.ask-her');
  let alive = true;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const close = () => { alive = false; el.classList.remove('on'); setTimeout(() => el.remove(), 500); };
  $('.ask-x').addEventListener('click', close);
  el.addEventListener('click', () => { if (el.classList.contains('met')) close(); });
  const walkIn = (node, from, to, ms) => {
    node.style.transform = `translateX(${to}px)`;
    const bob = node.firstElementChild;
    bob.animate([{ transform: 'translateY(0) rotate(-6deg)' }, { transform: 'translateY(-9px) rotate(0)' }, { transform: 'translateY(0) rotate(6deg)' }, { transform: 'translateY(-9px) rotate(0)' }, { transform: 'translateY(0) rotate(-6deg)' }],
      { duration: 560, iterations: Math.round(ms / 560), easing: 'linear' });
    return node.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: ms, easing: 'cubic-bezier(.3,.05,.45,1)' }).finished.catch(() => {});
  };
  const lean = (node, from, to, r) => {
    node.style.transform = `translateX(${to}px)`;
    node.firstElementChild.style.transformOrigin = '50% 100%';
    node.firstElementChild.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${r}deg)` }, { transform: `rotate(${r * .4}deg)` }], { duration: 900, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
    return node.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1.3)' }).finished.catch(() => {});
  };
  (async () => {
    requestAnimationFrame(() => el.classList.add('on'));
    await wait(450); if (!alive) return;
    const W = innerWidth, ch = meEl.offsetWidth, touch = ch * .17;   // they overlap a little, snuggled up
    const meTo = W / 2 - ch + touch, herTo = W / 2 - touch, ms = 1680;
    await Promise.all([walkIn(meEl, -ch * 1.2, meTo - ch * .12, ms), walkIn(herEl, W + ch * .2, herTo + ch * .12, ms)]);
    if (!alive) return;
    await wait(220); if (!alive) return;
    await Promise.all([lean(meEl, meTo - ch * .12, meTo, 7), lean(herEl, herTo + ch * .12, herTo, -7)]);
    if (!alive) return;
    meEl.querySelector('.ask-bob').innerHTML = character(kind, 'loved');
    herEl.querySelector('.ask-bob').innerHTML = character(herKind, 'loved');
    el.classList.add('met');
    const pr = meEl.getBoundingClientRect();
    askHearts(el, { left: W / 2 - 4, top: pr.top + pr.height * .3, width: 8, height: 8 });
    navigator.vibrate?.(30);
  })();
}
// A burst of hearts from the Yes button: they fly up and out, tumble, and drift down as they fade.
function askHearts(el, from) {
  const ox = from.left + from.width / 2, oy = from.top + from.height / 2;
  const cols = ['#F98DCB', '#FF6FAE', '#FFB3D9', '#F45B9A'];
  for (let i = 0; i < 46; i++) {
    const hrt = el.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
    hrt.setAttribute('viewBox', '0 0 100 92'); hrt.classList.add('ask-heart');
    hrt.innerHTML = `<path d="${HEART_D_ASK}" fill="${cols[i % cols.length]}"/>`;
    const s = 14 + Math.random() * 26, a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 6 + Math.random() * 9;
    let x = ox, y = oy, vx = Math.cos(a) * v, vy = Math.sin(a) * v - 4, r = Math.random() * 60 - 30, vr = Math.random() * 8 - 4, life = 0;
    const max = 110 + Math.random() * 70, delay = Math.random() * 180;
    hrt.style.width = `${s}px`;
    const t0 = performance.now() + delay;
    const step = (now) => {
      if (now < t0) return requestAnimationFrame(step);
      life++; vx *= .985; vy = vy * .985 + .22; x += vx; y += vy; r += vr; vr *= .98;
      hrt.style.transform = `translate(${x - s / 2}px, ${y - s / 2}px) rotate(${r}deg)`;
      hrt.style.opacity = Math.min(1, (max - life) / 30).toFixed(2);
      if (life < max) requestAnimationFrame(step); else hrt.remove();
    };
    requestAnimationFrame(step);
  }
}
