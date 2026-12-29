// ¿Me conoces?: how well do you know me. Rounds of five questions: you answer about yourself and guess the other one's answer.
// Once you've both played a round, you turn the cards over together and see who knows who better. The questions are in quizset.js.
// One row per person and round in quiz_plays (supabase/quiz.sql), sent only when the round is finished, and never changed after.
// Until that table exists, and whenever there's no signal, a finished round waits on this phone.

import { ROUNDS } from './quizset.js';

const TABLE = 'quiz_plays', AHEAD = 3;   // how many rounds you can play before the other one has to catch up
const SAYS = ['played ¿Me conoces? Your turn 🤔', 'played ¿Me conoces? too. Turn the cards over 👀'];
export const quizSays = (msg) => SAYS.includes(msg);
let C = null, whose = null, mine = new Map(), theirs = new Map(), ready = false, missing = false, feed = null, feedT = 0, sending = null, edits = 0;
let draft = null, open = {};   // draft: the round you're in the middle of { r, a: yours, g: guesses }; open: the cards you've turned, by round
const S = { view: 'hub', r: 0, pick: null, at: 0, dir: 1, turned: -1, turnedAt: 0 };
const key = () => `us-quiz-${whose}`;
const good = (d) => ['a', 'g'].every((k) => Array.isArray(d?.[k]) && d[k].length === 5 && d[k].every((n) => n >= 0 && n < 4));
function known() {
  const me = C.me(); if (!me || me === whose) return;
  whose = me; mine = new Map(); theirs = new Map(); ready = missing = false; feed?.unsubscribe?.(); feed = null; draft = null; open = {}; Object.assign(S, { view: 'hub', pick: null });
  try { const k = JSON.parse(localStorage.getItem(key()) || '{}'); for (const x of k.mine || []) if (ROUNDS[x.r] && good(x.d)) mine.set(x.r, x); if (ROUNDS[k.draft?.r] && !mine.has(k.draft.r)) draft = k.draft; open = k.open || {}; } catch {}
}
const keep = () => { try { localStorage.setItem(key(), JSON.stringify({ mine: [...mine.values()], draft, open })); } catch {} };

// ── Saving ──────────────────────────────────────────────────────
async function load() {
  known(); if (!whose) return;
  const me = whose, was = edits, { data, error } = await C.sb().from(TABLE).select('author,round,data');
  if (whose !== me) return;
  if (error || !data) { missing = /PGRST205|42P01/.test(error?.code); return; }
  if (edits !== was) return again();
  const before = JSON.stringify([[...mine.keys()].sort(), [...theirs.keys()].sort(), ready]);
  ready = true; missing = false;
  const next = new Map(); theirs = new Map();
  for (const x of data) if (ROUNDS[x.round] && good(x.data)) (x.author === me ? next : theirs).set(x.round, { r: x.round, d: x.data });
  for (const [r, x] of mine) if (x.p && !next.has(r)) next.set(r, x);   // still waiting to go. One that's there already was played on another device, and that one counts
  mine = next; if (draft && mine.has(draft.r)) { draft = null; if (S.view === 'play') S.view = 'hub'; }
  keep(); listen(); deliver();
  if (JSON.stringify([[...mine.keys()].sort(), [...theirs.keys()].sort(), ready]) !== before) C.render();
}
const again = () => { clearTimeout(feedT); feedT = setTimeout(() => load().catch(console.error), 400); };
// Its own channel, opened only once the table is there: asking for a missing table can silence every other live update.
function listen() { if (feed) return; feed = C.sb().channel('quiz').on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, again); feed.subscribe(); }
// Sends whatever is waiting, one at a time. The other one hears about it only once it's really there.
function deliver() {
  if (sending || !ready) return;
  const x = [...mine.values()].find((m) => m.p), me = whose; if (!x) return;
  let ok = false;
  sending = (async () => {
    const { error } = await C.sb().from(TABLE).insert({ round: x.r, data: x.d });
    if (whose !== me) return;
    if (error?.code === '23505') { delete x.p; again(); return; }
    if (error) return;
    edits++; delete x.p; keep(); ok = true;
    if (![...mine.values()].some((m) => m.p)) C.tell(SAYS[theirs.has(x.r) ? 1 : 0]).catch(console.error);   // one message, however many were waiting
  })().catch(console.error).finally(() => { sending = null; if (whose !== me) return; C.render(); if (ok) deliver(); });
}

// ── Who knows who ───────────────────────────────────────────────
const both = (r) => mine.has(r) && theirs.has(r);
const hits = (g, a) => g.map((n, i) => n === a[i]);
const count = (l) => l.filter(Boolean).length;
const result = (r) => ({ me: hits(mine.get(r).d.g, theirs.get(r).d.a), her: hits(theirs.get(r).d.g, mine.get(r).d.a) });
const isOpen = (r) => open[r]?.length === 5;
const next = () => ROUNDS.findIndex((_, r) => !mine.has(r));
const ahead = () => [...mine.keys()].filter((r) => !theirs.has(r)).length;
// Only rounds you've turned over count, so the total never gives one away.
function total() {
  const l = ROUNDS.map((_, r) => r).filter((r) => both(r) && isOpen(r)).map(result), pc = (k) => Math.round(l.reduce((n, x) => n + count(x[k]), 0) / (l.length * 5) * 100);
  return l.length ? { n: l.length, me: pc('me'), her: pc('her') } : null;
}
const toTurn = () => ROUNDS.findIndex((_, r) => both(r) && !isOpen(r));
const yourTurn = () => { known(); return !!whose && (toTurn() >= 0 || [...theirs.keys()].some((r) => !mine.has(r))); };

// ── The pages ───────────────────────────────────────────────────
const btn = (a, label, cls = '', data = '') => `<button type="button" class="btn ${cls}" data-qz="${a}" ${data}>${label}</button>`;
const her = () => C.esc(C.her() ? C.name(C.her()) : 'your person');
const face = (id, mood) => `<span class="qz-face k-${C.kind(id)}">${C.char(id, mood)}</span>`;
const ask = (q, about) => (about ? q[1].replaceAll('{n}', her()) : q[0]);
const verdict = (n, who, whom) => [`Has ${who} met ${whom}?`, 'A lot still to learn', 'Getting there', 'Pretty good', 'So close to perfect', 'Mind reader'][n];
function hub() {
  const t = total(), n = next(), turn = toTurn(), wait = ahead(), go = draft ? draft.r : n;
  const says = turn >= 0 ? [`You’ve both played ${ROUNDS[turn].name}`, 'Turn the cards over and see who knew more.', btn('see', 'Turn the cards', 'dark', `data-r="${turn}"`)]
    : draft ? [`You’re halfway through ${ROUNDS[go].name}`, 'It’s right where you left it.', btn('play', 'Keep going', 'dark', `data-r="${go}"`)]
    : n < 0 ? ['That’s every round', wait ? `The last results show up once ${her()} has played.` : 'You two have answered everything there is.', '']
    : wait >= AHEAD ? [`${her()} has some catching up to do`, `You’re ${wait} rounds ahead. The next one opens once ${her()} plays.`, '']
    : theirs.has(n) ? [`${her()} has played ${ROUNDS[n].name}`, 'Your turn. No peeking until you’re done.', btn('play', 'Play', 'dark', `data-r="${n}"`)]
    : !mine.size ? ['Who knows who better?', `Five questions. Answer for you, then guess what ${her()} says. You see how you both did once you’ve both played.`, btn('play', 'Play the first round', 'dark', `data-r="${n}"`)]
    : [`Next up: ${ROUNDS[n].name}`, wait ? `Waiting for ${her()} to play too. You can go on meanwhile.` : 'Five more questions.', btn('play', 'Play', 'dark', `data-r="${n}"`)];
  const meter = (id, pc, words) => `<div class="qz-meter k-${C.kind(id)}"><span>${words}</span><b>${pc}%</b><i><u style="width:${pc}%"></u></i></div>`;
  const row = (x, r) => {
    const done = both(r) && isOpen(r) && result(r), st = done ? `You ${count(done.me)}, ${her()} ${count(done.her)}` : both(r) ? 'Ready to turn over' : mine.has(r) ? `Waiting for ${her()}` : draft?.r === r ? 'Halfway' : theirs.has(r) ? 'Your turn' : r === n ? 'Next' : '';
    const can = both(r) ? 'see' : r === go && !mine.has(r) && (draft || wait < AHEAD) ? 'play' : '';
    return `<li><button type="button" class="qz-row ${st && !done && can ? 'hot' : ''}" ${can ? `data-qz="${can}" data-r="${r}"` : 'disabled'}><span aria-hidden="true">${x.emo}</span><b>${x.name}</b><small>${st}</small></button></li>`;
  };
  // Finished rounds fold away, so what's left to play comes first.
  const all = ROUNDS.map((x, r) => [x, r]), past = all.filter(([, r]) => both(r) && isOpen(r)), rest = all.filter(([, r]) => !(both(r) && isOpen(r))), list = (l) => `<ul class="qz-rows">${l.map(([x, r]) => row(x, r)).join('')}</ul>`;
  const rounds = `${rest.length ? list(rest) : ''}${past.length ? `<button type="button" class="btn small white qz-past" data-qz="past" aria-expanded="${!!S.past}">${S.past ? 'Hide' : 'Show'} the ${past.length} you’ve finished</button>${S.past ? list(past) : ''}` : ''}`;
  return `${C.topbar()}${C.headline('¿Me conoces?')}
    <div class="qz-cols"><section class="qz-box qz-hero"><div class="qz-pair" aria-hidden="true">${face(C.me(), 'happy')}${face(C.her(), 'happy')}</div>
      <h2>${says[0]}</h2><p>${says[1]}</p>${says[2]}
      ${missing && [...mine.values()].some((m) => m.p) ? '<p class="qz-hint">Your answers are saved on this phone and go out once the game is switched on.</p>' : [...mine.values()].some((m) => m.p) && !sending ? '<p class="qz-hint">Your answers go out as soon as there’s signal.</p>' : ''}</section>
    <div>${t ? `<section class="qz-box"><h2>${t.me === t.her ? 'You’re even' : t.me > t.her ? `You know ${her()} better` : `${her()} knows you better`}</h2>${meter(C.me(), t.me, `You know ${her()}`)}${meter(C.her(), t.her, `${her()} knows you`)}<p class="qz-hint">From ${t.n} round${t.n === 1 ? '' : 's'} so far.</p></section>` : ''}
    <section class="qz-box"><h2>Rounds</h2>${rounds}</section></div></div>`;
}
// Two steps for each question: about you, then your guess. Whoever it's about is the one looking at you.
function play() {
  const x = ROUNDS[draft.r], i = draft.g.length, about = draft.a.length > i, q = x.q[i], id = about ? C.her() : C.me(), step = i * 2 + about, fresh = Date.now() - S.at < 400;
  return `${C.topbar()}<div class="qz-play k-${C.kind(id)}">
    <div class="qz-bar" role="progressbar" aria-label="Step ${step + 1} of 10" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${step}">${[...Array(10)].map((_, n) => `<i class="${n < step ? 'on' : n === step ? 'now' : ''}"></i>`).join('')}</div>
    <div class="qz-stage ${fresh ? (S.dir > 0 ? 'in' : 'back') : ''}"><div class="qz-who">${face(id, about ? 'neutral' : 'happy')}<span class="qz-tag">${about ? `Guess ${her()}` : 'About you'}</span></div>
      <div class="qz-ask"><h2 aria-live="polite">${ask(q, about)}</h2>
      <div class="qz-opts">${q[2].map((o, n) => `<button type="button" class="qz-opt ${S.pick === n ? 'on' : ''}" data-qz="pick" data-n="${n}" aria-pressed="${S.pick === n}">${o}</button>`).join('')}</div></div></div>
    <div class="qz-foot">${step ? btn('back', 'Back', 'small white') : '<span></span>'}${btn('hub', 'Finish later', 'small white')}</div></div>`;
}
function cards() {
  const r = S.r, x = ROUNDS[r], res = result(r), up = open[r] || [], all = up.length === 5, a = mine.get(r).d, b = theirs.get(r).d, sum = (k) => up.filter((i) => res[k][i]).length, me = sum('me'), h = sum('her');
  const line = (id, who, ans, guess, ok, guesser) => `<div class="qz-line ${ok ? 'ok' : ''}">${face(id, ok ? 'happy' : 'neutral')}<p><small>${who}</small><b>${ans}</b><span>${ok ? `${guesser} got it` : `${guesser} said “${guess}”`}</span></p><em aria-hidden="true">${ok ? '✓' : '✗'}</em></div>`;
  const list = x.q.map((q, i) => up.includes(i)
    ? `<article class="qz-card up ${S.turned === i && Date.now() - S.turnedAt < 600 ? 'turn' : ''}"><h3>${q[0]}</h3>${line(C.her(), her(), q[2][b.a[i]], q[2][a.g[i]], res.me[i], 'You')}${line(C.me(), 'You', q[2][a.a[i]], q[2][b.g[i]], res.her[i], her())}</article>`
    : `<button type="button" class="qz-card" data-qz="turn" data-i="${i}"><h3>${q[0]}</h3><span class="qz-tap">Tap to turn</span></button>`).join('');
  const n = next(), can = n >= 0 && !draft && ahead() < AHEAD;
  return `${C.topbar()}<div class="qz-cols qz-res"><section class="qz-box qz-hero"><p class="qz-hint">${x.emo} ${x.name}</p>
      <div class="qz-score"><div>${face(C.me(), all && me >= h ? 'excited' : 'neutral')}<b>${me}</b><small>You</small></div><div>${face(C.her(), all && h >= me ? 'excited' : 'neutral')}<b>${h}</b><small>${her()}</small></div></div>
      <h2>${!all ? 'Who knew more?' : me === h ? '¡Empate!' : me > h ? `You know ${her()} better` : `${her()} knows you better`}</h2>
      <p>${!all ? 'Turn the cards one by one. A point for each right guess.' : `You: ${verdict(me, 'anyone', her()).replace('Has anyone met', 'have you met')}. ${her()}: ${verdict(h, her(), 'you')}.`.replace('?.', '?').replace('?.', '?')}</p>
      <div class="qz-two">${!all ? btn('all', 'Turn them all', 'white') : can ? btn('play', `Next: ${ROUNDS[n].name}`, 'dark', `data-r="${n}"`) : ''}${btn('hub', 'All rounds', 'white')}</div></section>
    <div class="qz-cards">${list}</div></div>`;
}
function page() {
  known();
  if (!C.her()) return `${C.topbar()}${C.headline('¿Me conoces?')}<section class="qz-box"><h2>This one needs two</h2><p>It opens once your person has joined.</p></section>`;
  if (S.view === 'play' && draft) return play();
  if (S.view === 'cards' && both(S.r)) return cards();
  S.view = 'hub'; return hub();
}

// ── Doing things ────────────────────────────────────────────────
const top = () => { S.top = true; };
function turn(l) {
  const r = S.r, was = isOpen(r); open[r] = [...new Set([...(open[r] || []), ...l])]; keep(); navigator.vibrate?.(10);
  if (!was && isOpen(r)) setTimeout(() => { if (C.tab() === 'conoces' && S.view === 'cards' && S.r === r) party(r); }, 500);
}
function party(r) {
  const x = result(r), me = count(x.me), h = count(x.her), word = me === h ? '¡Empate!' : me > h ? '¡Ganaste!' : `¡${C.name(C.her())}!`;
  document.querySelector('.qz-party')?.remove(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return C.flash(`${word} 💞`);
  const el = document.createElement('div'); el.className = `qz-party ${me === h ? '' : `k-${C.kind(me > h ? C.me() : C.her())}`}`; el.setAttribute('aria-hidden', 'true');
  el.append(Object.assign(document.createElement('b'), { textContent: word })); document.body.append(el); setTimeout(() => el.remove(), 3000);
}
function commit(n) {
  S.pick = null; S.at = Date.now(); S.dir = 1; if (!draft) return;
  (draft.a.length > draft.g.length ? draft.g : draft.a).push(n);
  if (draft.g.length === 5) {
    const r = draft.r; edits++; mine.set(r, { r, d: { a: draft.a, g: draft.g }, p: 1 }); draft = null; S.r = r; S.view = both(r) ? 'cards' : 'hub'; top();
    C.flash(both(r) ? 'Now turn the cards 👀' : 'All answered 🤞'); deliver(); if (!ready) again();
  }
  keep(); C.render();
}
const ACT = {
  hub: () => { S.view = 'hub'; S.pick = null; top(); },
  past: () => { S.past = !S.past; },
  see: (d) => { S.r = +d.r; S.view = 'cards'; S.turned = -1; top(); },
  play: (d) => { const r = +d.r; if (mine.has(r)) return; if (draft?.r !== r) draft = { r, a: [], g: [] }; keep(); S.view = 'play'; S.at = Date.now(); S.dir = 1; S.pick = null; top(); },
  // The answer lights up for a moment before the next question comes in, and a second tap meanwhile does nothing.
  pick: (d) => { if (S.pick !== null || !draft) return; const n = S.pick = +d.n, was = draft; navigator.vibrate?.(10); setTimeout(() => { if (draft === was && S.pick === n) commit(n); }, 260); },
  back: () => { if (S.pick !== null || !draft) return; (draft.a.length > draft.g.length ? draft.a : draft.g).pop(); keep(); S.at = Date.now(); S.dir = -1; },
  turn: (d) => { S.turned = +d.i; S.turnedAt = Date.now(); turn([+d.i]); },
  all: () => { S.turned = -1; turn([0, 1, 2, 3, 4]); },
};
function setup(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => { const el = e.target.closest?.('[data-qz]'); if (!el || el.disabled) return; e.stopPropagation(); ACT[el.dataset.qz]?.(el.dataset); C.render(); }, true);
}
const mount = () => { if (C.tab() !== 'conoces') { S.view = 'hub'; S.pick = null; S.top = false; document.querySelector('.qz-party')?.remove(); } else if (S.top) { S.top = false; scrollTo(0, 0); } };
export const qz = { setup, load, mount, page, yourTurn };
