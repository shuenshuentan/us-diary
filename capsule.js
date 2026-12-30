// The time capsule: on the last page of Nuestro 2026 you each write your predictions for 2027 and seal them. Nobody can read
// either one until New Year's Eve 2027: the table (supabase/capsule.sql) only says who has sealed, and hands over what's inside
// on the day. Then a card on Home opens both together. Until that table exists, or without signal, a sealed one waits on this phone.
import { character } from './characters.js';
import { who, setMood, nudge } from './recap.js';

const YEAR = 2027, DAY = 864e5, OPENS = Date.UTC(YEAR, 11, 30, 16), GONE = Date.UTC(YEAR + 1, 0, 7, 16);   // Hong Kong midnight
const SAYS = [`sealed predictions for ${YEAR}. Your turn 💌`, `sealed ${YEAR} predictions too. No peeking 🤐`];
export const capsuleSays = (msg) => SAYS.includes(msg);
// What you're asked. {n} is the other one's name. Answers are kept by key, so never change what a key means.
const ASKS = [
  { k: 'finally', q: `In ${YEAR} we’ll finally…`, ph: 'Learn to…' },
  { k: 'place', q: 'The best place we’ll go together is…', ph: 'Anywhere counts' },
  { k: 'food', q: 'We’ll be completely obsessed with eating…', ph: 'One dish, one place, one snack' },
  { k: 'grumpy', q: `Grumpiest of ${YEAR} will be…`, pick: true },
  { k: 'kisses', q: `Besitos we’ll send each other in ${YEAR}`, num: true, ph: '10000' },
  { k: 'surprise', q: '{n} will surprise me by…', ph: 'Go on, guess' },
  { k: 'nexteve', q: 'This time next year, we’ll be…', ph: 'Where, and doing what' },
  { k: 'letter', q: 'A little letter for us to open', ph: 'Only if you feel like it', long: true },
];
let C = null, whose = null, mine = null, theirs = false, missing = false, ready = false, sending = null, draft = {}, step = 0, held = false, paint = () => {};
// mine: null, { p: 1, d } still waiting on this phone, or { } once it's in
const key = () => `us-capsule-${YEAR}-${whose}`;
const keep = () => { try { localStorage.setItem(key(), JSON.stringify({ mine, draft, step })); } catch {} };
function known() {
  const me = C.me(); if (!me || me === whose) return;
  whose = me; mine = null; theirs = missing = ready = false; draft = {}; step = 0;
  try { const k = JSON.parse(localStorage.getItem(key()) || '{}'); mine = k.mine || null; draft = k.draft || {}; step = k.step || 0; } catch {}
}
const her = () => C.name(C.her()) || 'your person';
const told = () => ASKS.filter((a) => draft[a.k]).length;
const sleeps = () => Math.max(0, Math.ceil((OPENS - Date.now()) / DAY));

// ── Saving ──────────────────────────────────────────────────────
async function load() {
  known(); if (!whose) return;
  const me = whose, { data, error } = await C.sb().from('capsules').select('author,year');
  if (whose !== me) return;
  if (error || !data) { missing = /PGRST205|42P01/.test(error?.code); return; }
  const was = JSON.stringify([!!mine, theirs]), rows = data.filter((r) => r.year === YEAR);
  ready = true; missing = false; theirs = rows.some((r) => r.author !== me);
  if (rows.some((r) => r.author === me)) { if (!mine || mine.p) { mine = {}; draft = {}; step = 0; keep(); } }   // sealed already, maybe on another device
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
  return { id: 'capsula', c: 'mint', kick: 'Time capsule', h: 'x', p: 'x', more: '<button type="button" class="cap-go"></button>', tip: 'x', label: 'Time capsule',
    art: `${ART}${who('arch', 'peekup', -12, .98)}${who('cloud', 'peekup', 206, .98)}`, start };
}
function start(s, root) {
  const tip = s.querySelector('.rc-tip'), h = s.querySelector('h2'), p = s.querySelector('.rc-p'), go = s.querySelector('.cap-go'), all = s.querySelector('.cap-all'); let pokes = 0;
  const kind = C.kind(C.me()), other = kind === 'arch' ? 'cloud' : 'arch';
  paint = () => {
    if (!s.isConnected) return void (paint = () => {});
    h.textContent = !mine ? `What will ${YEAR} be like?` : theirs ? 'Sealed, both of them' : 'Yours is sealed';
    p.textContent = !mine ? `${theirs ? `${her()} has sealed hers. Now you. ` : 'You each write your predictions. '}They stay shut until next New Year’s Eve, then you open them together.`
      : `${theirs ? `You open them together on 31 December ${YEAR}.` : `Now ${her()} needs to add hers. They open on 31 December ${YEAR}.`}${mine.p && !sending ? (missing ? ' Yours is safe on this phone until the capsule is switched on.' : ' Yours is safe on this phone and goes in as soon as there’s signal.') : ''}`;
    go.textContent = told() ? 'Keep writing' : 'Write mine'; go.hidden = !!mine;
    tip.textContent = mine ? `${sleeps()} sleeps to go` : told() ? 'It’s right where you left it' : 'Seven quick guesses';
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

// ── Writing it: one question at a time ──────────────────────────
function write(root, s, kind) {
  if (root.querySelector('.cap-write')) return;
  const el = document.createElement('div'); el.className = 'cap-write rc-mint'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Write your predictions');
  const under = [...root.children]; under.forEach((x) => { x.inert = true; });
  const close = () => { keep(); el.remove(); under.forEach((x) => { x.inert = false; }); paint(); };
  const choices = [[kind, 'Me'], [kind === 'arch' ? 'cloud' : 'arch', her()], ['tie', 'A tie']];
  const next = () => { const a = ASKS[step], i = el.querySelector('.cap-next'); if (a && i) i.textContent = draft[a.k] ? 'Next' : 'Skip'; };
  const draw = (focus) => {
    const a = ASKS[step], n = ASKS.filter((x) => draft[x.k] && !x.long).length, some = told();
    el.innerHTML = `<div class="cap-in"><div class="cap-top"><span class="cap-bar" role="progressbar" aria-label="Question ${Math.min(step + 1, ASKS.length)} of ${ASKS.length}" aria-valuemin="0" aria-valuemax="${ASKS.length}" aria-valuenow="${step}">${ASKS.map((_, i) => `<i class="${i < step ? 'on' : i === step ? 'now' : ''}"></i>`).join('')}</span><button type="button" class="cap-x" data-do="later">Finish later</button></div>
      <span class="cap-face">${character(kind, a ? 'peekup' : some ? 'excited' : 'neutral')}</span>
      ${a ? `<h2 id="cap-q">${C.esc(a.q.replace('{n}', her()))}</h2>
        ${a.pick ? `<div class="cap-picks">${choices.map(([v, l]) => `<button type="button" data-pick="${v}" aria-pressed="${draft[a.k] === v}">${C.esc(l)}</button>`).join('')}</div>`
    : a.num ? `<input class="cap-field" aria-labelledby="cap-q" inputmode="numeric" pattern="[0-9]*" maxlength="7" autocomplete="off" placeholder="${a.ph}" value="${C.esc(draft[a.k] || '')}">`
    : `<textarea class="cap-field ${a.long ? 'long' : ''}" aria-labelledby="cap-q" rows="${a.long ? 7 : 3}" maxlength="${a.long ? 1500 : 160}" placeholder="${a.ph}">${C.esc(draft[a.k] || '')}</textarea>`}`
    : `<h2>${some ? 'Ready to seal it?' : 'It’s still empty'}</h2><p>${some ? `${[n && `${n} prediction${n > 1 ? 's' : ''}`, draft.letter && 'a letter'].filter(Boolean).join(' and ')} for ${YEAR}. Once it’s sealed you can’t read or change it until next New Year’s Eve.`.replace(/^a/, 'A') : 'Go back and write at least one thing.'}</p>`}
      <div class="cap-btns">${step ? '<button type="button" class="cap-back" data-do="back">Back</button>' : '<span></span>'}${a ? '<button type="button" class="cap-next" data-do="next"></button>' : some ? '<button type="button" class="cap-next" data-do="seal">Seal it</button>' : ''}</div></div>`;
    next(); el.scrollTop = 0; if (focus) el.querySelector('.cap-field')?.focus({ preventScroll: true });
  };
  el.addEventListener('input', (e) => { const f = e.target.closest('.cap-field'); if (!f) return; if (ASKS[step].num) f.value = f.value.replace(/\D/g, ''); const v = f.value.trim(); if (v) draft[ASKS[step].k] = v; else delete draft[ASKS[step].k]; keep(); next(); });
  el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); if (e.key === 'Enter' && !e.isComposing && ASKS[step] && !ASKS[step].long && e.target.matches('.cap-field')) { e.preventDefault(); el.querySelector('.cap-next').click(); } });
  el.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]'), b = e.target.closest('[data-do]');
    if (pick) { const k = ASKS[step].k, v = pick.dataset.pick; if (draft[k] === v) delete draft[k]; else draft[k] = v; keep(); el.querySelectorAll('[data-pick]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.pick === draft[k])); next(); return; }
    if (!b) return;
    if (b.dataset.do === 'later') return close();
    if (b.dataset.do === 'seal') return seal();
    step = Math.max(0, Math.min(ASKS.length, step + (b.dataset.do === 'back' ? -1 : 1))); keep(); draw(true);
  });
  // Yours flies in from your character, then the lid comes down.
  function seal() {
    if (mine) return close();
    if (!told()) return;
    const d = {}; for (const a of ASKS) if (draft[a.k]) d[a.k] = String(draft[a.k]).slice(0, a.long ? 1500 : 160);
    mine = { p: 1, d }; draft = {}; step = 0; keep(); el.remove(); under.forEach((x) => { x.inert = false; });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, done = () => { navigator.vibrate?.(20); paint(); };
    s.classList.add(`fly-${kind}`, `in-${kind}`); s.querySelector('.cap-go').hidden = true; setMood(s, kind, 'excited');
    held = true; setTimeout(() => { s.classList.remove(`fly-${kind}`); done(); held = false; deliver(); }, calm ? 0 : 900);
  }
  if (step > ASKS.length) step = ASKS.length;
  draw(false); root.append(el); el.querySelector('.cap-field')?.focus({ preventScroll: true });
}

// ── A year later ────────────────────────────────────────────────
const due = () => Date.now() >= OPENS && Date.now() < GONE && ready && (theirs || (mine && !mine.p));
const tile = (cls = '') => { known(); return due() ? `<button class="rcard cap-card ${cls}" data-action="open-capsule" aria-label="Open your ${YEAR} time capsule"><span class="rcard-t">Time capsule<b>${YEAR}</b></span><span class="rcard-n">What you two wrote a year ago</span><svg class="cap-mini" viewBox="106 -10 188 270" aria-hidden="true">${ART}</svg></button>` : ''; };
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
