// The time capsule: on the last page of Nuestro 2026 you each write your predictions for 2027 and seal them. Nobody can read
// either one until New Year's Eve 2027: the table (supabase/capsule.sql) only says who has sealed, and hands over what's inside
// on the day. Then a card on Home opens both together. Until that table exists, or without signal, a sealed one waits on this phone.
import { character } from './characters.js';
import { who, setMood, nudge } from './recap.js';

const YEAR = 2027, DAY = 864e5, OPENS = Date.UTC(YEAR, 11, 30, 16), GONE = Date.UTC(YEAR + 1, 0, 7, 16);   // Hong Kong midnight
const SAYS = [`sealed predictions for ${YEAR}. Your turn 💌`, `sealed ${YEAR} predictions too. No peeking 🤐`];
export const capsuleSays = (msg) => SAYS.includes(msg);
// You write one page (the first of these; Shuen's choice). The rest were asked in the first version (v521), so they're still
// here in case someone sealed answers to them. Answers are kept by key, so never change what a key means.
const PAGE = 'finally', MAX = 1000;
const ASKS = [
  { k: 'finally', q: `Predictions for ${YEAR}`, ph: `In ${YEAR} we’ll finally…` },
  { k: 'place', q: 'The best place we’ll go together is…', ph: 'Anywhere counts' },
  { k: 'food', q: 'We’ll be completely obsessed with eating…', ph: 'One dish, one place, one snack' },
  { k: 'grumpy', q: `Grumpiest of ${YEAR} will be…`, pick: true },
  { k: 'kisses', q: `Besitos we’ll send each other in ${YEAR}`, num: true, ph: '10000' },
  { k: 'surprise', q: '{n} will surprise me by…', ph: 'Go on, guess' },
  { k: 'nexteve', q: 'This time next year, we’ll be…', ph: 'Where, and doing what' },
  { k: 'letter', q: 'A little letter for us to open', ph: 'Only if you feel like it', long: true },
];
let C = null, whose = null, mine = null, theirs = false, missing = false, ready = false, sending = null, draft = {}, held = false, paint = () => {};
// mine: null, { p: 1, d } still waiting on this phone, or { } once it's in
const key = () => `us-capsule-${YEAR}-${whose}`;
const keep = () => { try { localStorage.setItem(key(), JSON.stringify({ mine, draft })); } catch {} };
function known() {
  const me = C.me(); if (!me || me === whose) return;
  whose = me; mine = null; theirs = missing = ready = false; draft = {};
  try { const k = JSON.parse(localStorage.getItem(key()) || '{}'); mine = k.mine || null; draft = k.draft || {}; } catch {}
}
const her = () => C.name(C.her()) || 'your person';
const told = () => !!draft[PAGE];
const sleeps = () => Math.max(0, Math.ceil((OPENS - Date.now()) / DAY));

// ── Saving ──────────────────────────────────────────────────────
async function load() {
  known(); if (!whose) return;
  const me = whose, { data, error } = await C.sb().from('capsules').select('author,year');
  if (whose !== me) return;
  if (error || !data) { missing = /PGRST205|42P01/.test(error?.code); return; }
  const was = JSON.stringify([!!mine, theirs]), rows = data.filter((r) => r.year === YEAR);
  ready = true; missing = false; theirs = rows.some((r) => r.author !== me);
  if (rows.some((r) => r.author === me)) { if (!mine || mine.p) { mine = {}; draft = {}; keep(); } }   // sealed already, maybe on another device
  deliver();
  if (JSON.stringify([!!mine, theirs]) !== was) { C.render(); paint(); }
}
function deliver() {
  if (sending || held || !mine?.p) return;
  const me = whose;
  sending = (async () => {
    const { error } = await C.sb().from('capsules').insert({ year: YEAR, data: mine.d });
    if (whose !== me) return;
    if (error && error.code !== '23505') { missing = /PGRST205|42P01/.test(error.code); return; }
    mine = {}; ready = true; keep();
    if (!error) C.tell(SAYS[theirs ? 1 : 0]).catch(console.error);
  })().catch(console.error).finally(() => { sending = null; if (whose === me) { C.render(); paint(); } });
}

// ── Its page in the recap ───────────────────────────────────────
const note = (kind) => `<g class="cap-note cap-${kind}"><path d="M-36-24H36V24H-36Z" fill="${kind === 'arch' ? '#DDE5B4' : '#FAD3E8'}"/><path d="M-36-24 0 6 36-24" fill="none" stroke="${kind === 'arch' ? '#8E9C4C' : '#F98DCB'}" stroke-width="5" stroke-linejoin="round"/></g>`;
const ART = `<g class="cap-all"><path d="M125 152H275V170H125Z" fill="#C9BCA6"/>
  <g transform="translate(168 138) rotate(-9)">${note('arch')}</g><g transform="translate(232 138) rotate(8)">${note('cloud')}</g>
  <path d="M122 156H278V190C278 230 244 250 200 250S122 230 122 190Z" fill="#FFFBF5"/><text x="200" y="217" text-anchor="middle" class="cap-year">${YEAR}</text>
  <g class="cap-lid"><path d="M122 150V122C122 82 156 62 200 62S278 82 278 122V150Z" fill="#8FA8BE"/><path d="M144 118C146 100 158 88 176 83" stroke="#C5D8E8" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M114 140H286V160H114Z" fill="#F2B84B"/></g>
  <g transform="translate(200 154)"><g class="cap-lock"><path d="M-11-10V-20C-11-34 11-34 11-20V-10" fill="none" stroke="#1E1E1E" stroke-width="6"/><path d="M-20-12H20V18H-20Z" fill="#E0482F"/><circle r="5" cy="1" fill="#FFFBF5"/></g></g></g>`;
function recapPage() {
  known();
  return { id: 'capsula', c: 'mint', h: `Predictions for ${YEAR}`, p: 'x', more: '<button type="button" class="cap-go"></button>', tip: 'x', label: `Predictions for ${YEAR}`,
    art: `${ART}${who('arch', 'peekup', -12, .98)}${who('cloud', 'peekup', 206, .98)}`, start };
}
function start(s, root) {
  const tip = s.querySelector('.rc-tip'), h = s.querySelector('h2'), p = s.querySelector('.rc-p'), go = s.querySelector('.cap-go'), all = s.querySelector('.cap-all'); let pokes = 0;
  const kind = C.kind(C.me()), other = kind === 'arch' ? 'cloud' : 'arch';
  paint = () => {
    if (!s.isConnected) return void (paint = () => {});
    h.textContent = !mine ? `Predictions for ${YEAR}` : theirs ? 'Sealed, both of them' : 'Yours is sealed';
    p.textContent = !mine ? `${theirs ? `${her()} has sealed hers. Now you. ` : 'You each write yours and seal it. '}They stay shut until next New Year’s Eve, then you open them together.`
      : `${theirs ? `You open them together on 31 December ${YEAR}.` : `Now ${her()} needs to add hers. They open on 31 December ${YEAR}.`}${mine.p && !sending ? (missing ? ' Yours is safe on this phone until the capsule is switched on.' : ' Yours is safe on this phone and goes in as soon as there’s signal.') : ''}`;
    go.textContent = told() ? 'Keep writing' : 'Write mine'; go.hidden = !!mine;
    tip.textContent = mine ? `${sleeps()} sleeps to go` : told() ? 'It’s right where you left it' : 'One page each';
    s.classList.toggle('shut', !!mine); s.classList.toggle(`in-${other}`, theirs); s.classList.toggle(`in-${kind}`, !!mine);
    for (const k of ['arch', 'cloud']) setMood(s, k, mine ? 'happy' : 'peekup');
  };
  paint();
  const open = () => (mine ? null : write(root, s, kind));
  go.addEventListener('click', open);
  s.querySelector('.rc-tap').addEventListener('click', () => {
    if (!mine) return open();
    nudge(all, 'rc-shook', 500); setMood(s, kind, 'peekup'); setTimeout(() => s.isConnected && setMood(s, kind, 'happy'), 900);
    tip.textContent = ['No peeking.', 'Still locked.', 'Nice try.', `${sleeps()} sleeps to go`][pokes++ % 4];
  });
}

// ── Writing it: one page, sealed with two taps ─────────────────
function write(root, s, kind) {
  if (root.querySelector('.cap-write')) return;
  const el = document.createElement('div'); el.className = 'cap-write rc-mint'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Write your predictions');
  const under = [...root.children], a = ASKS.find((x) => x.k === PAGE); under.forEach((x) => { x.inert = true; });
  const close = () => { keep(); el.remove(); under.forEach((x) => { x.inert = false; }); paint(); };
  el.innerHTML = `<div class="cap-in"><div class="cap-top"><span class="cap-face">${character(kind, 'peekup')}</span><button type="button" class="cap-x">Finish later</button></div>
    <h2 id="cap-q">${a.q}</h2><textarea class="cap-field" aria-labelledby="cap-q" rows="4" maxlength="${MAX}" placeholder="${a.ph}">${C.esc(draft[PAGE] || '')}</textarea>
    <p class="cap-hint">Once it’s sealed, you can’t read or change it until next New Year’s Eve.</p><div class="cap-btns"><button type="button" class="cap-seal"></button></div></div>`;
  const f = el.querySelector('.cap-field'), b = el.querySelector('.cap-seal'); let sure = false;
  const fresh = () => { sure = false; b.textContent = 'Seal it'; b.disabled = !told(); };
  fresh();
  f.addEventListener('input', () => { const v = f.value.trim(); if (v) draft[PAGE] = f.value; else delete draft[PAGE]; keep(); fresh(); });
  el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  el.querySelector('.cap-x').addEventListener('click', close);
  b.addEventListener('click', () => { if (sure) return seal(); sure = true; b.textContent = 'Sure? Tap to seal'; });
  // Yours flies in from your character, then the lid comes down.
  function seal() {
    if (mine) return close();
    if (!told()) return;
    mine = { p: 1, d: { [PAGE]: draft[PAGE].trim().slice(0, MAX) } }; draft = {}; keep(); el.remove(); under.forEach((x) => { x.inert = false; });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, done = () => { navigator.vibrate?.(20); paint(); };
    s.classList.add(`fly-${kind}`, `in-${kind}`); s.querySelector('.cap-go').hidden = true; setMood(s, kind, 'excited');
    held = true; setTimeout(() => { s.classList.remove(`fly-${kind}`); done(); held = false; deliver(); }, calm ? 0 : 900);
  }
  root.append(el); f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length);   // carry on from the end
}

// ── A year later ────────────────────────────────────────────────
const due = () => Date.now() >= OPENS && Date.now() < GONE && ready && (theirs || (mine && !mine.p));
const tile = (cls = '') => { known(); return due() ? `<button class="rcard cap-card ${cls}" data-action="open-capsule" aria-label="Open your predictions for ${YEAR}"><span class="rcard-t">Predictions for<b>${YEAR}</b></span><span class="rcard-n">What you two wrote a year ago</span><svg class="cap-mini" viewBox="106 -10 188 270" aria-hidden="true">${ART}</svg></button>` : ''; };
const turnNote = () => { known(); return theirs && !mine ? `${her()} sealed her predictions. Your turn` : ''; };
let opening = false;
async function open(el) {
  if (opening || document.querySelector('.recap')) return;
  opening = true; el?.classList.add('opening');
  try {
    const { data, error } = await C.sb().rpc('open_capsule', { y: YEAR });
    if (error) throw error;
    if (!data?.length) return C.flash('It’s still locked. Try again in a little while 🔒');
    const me = C.me(), his = (id) => data.find((r) => r.author === id)?.data, A = his(me), B = his(C.her());
    const says = (a, v) => (!a.pick ? v : v === 'tie' ? 'A tie' : C.name([me, C.her()].find((id) => C.kind(id) === v)) || '');
    const line = (id, a, d) => (d?.[a.k] ? `<div class="cap-line k-${C.kind(id)}"><span class="cap-face">${C.char(id, 'happy')}</span><p><small>${id === me ? 'You' : C.esc(her())}</small><span>${C.esc(a.num ? Number(d[a.k]).toLocaleString('en-GB') : says(a, d[a.k]))}</span></p></div>` : '');
    const box = document.createElement('div'); box.className = 'recap cap-open rc-mint';
    box.innerHTML = `<div class="cap-roll"><header><h2>What we thought ${YEAR} would be</h2><p>Tap each one to open it.</p></header><div class="cap-list">${ASKS.filter((a) => A?.[a.k] || B?.[a.k]).map((a) => `<article class="cap-item"><button type="button" aria-expanded="false">${C.esc(a.q.includes('{n}') ? 'The surprise would be…' : a.q)}</button><div class="cap-lines" hidden>${line(me, a, A)}${line(C.her(), a, B)}</div></article>`).join('')}</div></div>
      <button class="rc-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6 18 18M18 6 6 18"/></svg></button>`;
    for (const t of ['touchstart', 'touchmove', 'touchend', 'pointerdown']) box.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
    const life = new AbortController(), shut = () => { life.abort(); box.remove(); };
    addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); }, { signal: life.signal });
    box.addEventListener('click', (e) => { if (e.target.closest('.rc-x')) return shut(); const b = e.target.closest('.cap-item > button'); if (!b) return; const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on; });
    document.body.append(box);
  } catch (e) { console.warn(e); C.flash('Couldn’t open it. Check your signal and try again. 😕'); }
  finally { opening = false; document.querySelector('.rcard.opening')?.classList.remove('opening'); }
}
export const cp = { setup: (ctx) => { C = ctx; }, load, recapPage, tile, turnNote, open };
