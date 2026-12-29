// Mi ciclo: a period tracker, one each, that you both see all of (Shuen's choice). The drawings are in gotita.js.
// One row per person, kind and day in cycle_bits. Until that table exists, and whenever there's no signal, changes wait on this phone.
// The database only shows someone's rows to the other once their 'share' row says 'all' (supabase/ciclo.sql). Starting sets it.
// Anyone who logged before this was shared is told first, and theirs isn't seen until they say OK.

import { gotita, scenery, SEASONS, GIFTS, giftArt, giftOf } from './gotita.js';

const DAY = 86400000, TABLE = 'cycle_bits', SET = '2000-01-01';
const midnight = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (s, n) => { const d = date(s); d.setDate(d.getDate() + n); return ymd(d); };
const gap = (a, b) => Math.round((date(b) - date(a)) / DAY);
const today = () => ymd(midnight());
const nice = (s) => date(s).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
const short = (s) => date(s).toLocaleDateString([], { day: 'numeric', month: 'short' });
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
// The middle one, not the average: one odd month shouldn't move everything.
const usual = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2); };
// How much cycles vary, in days either way. Under 2 isn't worth saying.
const varies = (l) => { if (l.length < 3) return 0; const m = l.reduce((a, b) => a + b, 0) / l.length, v = Math.round(Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length)); return v < 2 ? 0 : Math.min(v, 8); };
const FLOWS = { no: 'None', spot: 'Spotting', light: 'Light', medium: 'Medium', heavy: 'Heavy' };
const FEELS = { moody: 'Moody', irritable: 'Irritable', weepy: 'Emotional', anxious: 'Anxious', cramps: 'Cramps', tired: 'Tired', headache: 'Headache', back: 'Sore back', bloated: 'Bloated', tender: 'Tender chest', skin: 'Breakouts', nausea: 'Nausea', cravings: 'Cravings', sleep: 'Bad sleep', love: 'Loved up', good: 'Good' };
let C = null;

// ── Saving ──────────────────────────────────────────────────────
// mine: 'kind:day' -> { kind, day, data, p }. p means it still has to be sent. Empty data means the row goes.
let mine = new Map(), theirs = [], whose = null, ready = false, missing = false, feed = null, queue = Promise.resolve(), edits = 0, feedT = 0;
const S = { who: 'me', day: null, month: 0, line: 0, hop: 0, pop: '', set: { days: 5, cycle: 28 } };
const cacheKey = () => `us-ciclo-${whose}`;
function known() {
  const me = C.me(); if (!me || me === whose) return;
  whose = me; mine = new Map(); theirs = []; ready = missing = false; feed?.unsubscribe?.(); feed = null; Object.assign(S, { who: 'me', day: null, month: 0 });
  try { for (const r of JSON.parse(localStorage.getItem(cacheKey()) || '[]')) mine.set(`${r.kind}:${r.day}`, r); } catch {}
}
const keep = () => { try { localStorage.setItem(cacheKey(), JSON.stringify([...mine.values()])); } catch {} };
const empty = (d) => !Object.keys(d).length;
const get = (kind, day = SET) => mine.get(`${kind}:${day}`)?.data || {};
function put(kind, day, data) {
  const key = `${kind}:${day}`; if (JSON.stringify(get(kind, day)) === JSON.stringify(data)) return;
  edits++; mine.set(key, { kind, day, data, p: 1 }); keepSoon(); queue = queue.then(flush).then(() => deliver(key)).catch(() => {});
}
let keepT = 0; const keepSoon = () => { if (!keepT) keepT = Promise.resolve().then(() => { keepT = 0; keep(); }); };   // once, however many days change together
// Lots waiting (past periods, or a while without signal) go in one request.
async function flush() {
  const me = whose, l = [...mine.values()].filter((r) => r.p && !empty(r.data)); if (!ready || l.length < 4) return;
  const { error } = await C.sb().from(TABLE).upsert(l.map((r) => ({ author: me, kind: r.kind, day: r.day, data: r.data, updated_at: new Date().toISOString() })), { onConflict: 'author,kind,day' });
  if (error || whose !== me) return;
  edits++; for (const r of l) if (mine.get(`${r.kind}:${r.day}`) === r) delete r.p;
  keep();
}
async function deliver(key) {
  const r = mine.get(key), me = whose; if (!r?.p || !ready) return;
  const t = C.sb().from(TABLE);
  const { error } = empty(r.data) ? await t.delete().eq('author', me).eq('kind', r.kind).eq('day', r.day)
    : await t.upsert({ author: me, kind: r.kind, day: r.day, data: r.data, updated_at: new Date().toISOString() }, { onConflict: 'author,kind,day' });
  if (error || whose !== me || mine.get(key) !== r) return;   // it stays marked, and goes with the next load
  edits++; if (empty(r.data)) mine.delete(key); else delete r.p;
  keep();
}
const picture = () => JSON.stringify([[...mine.values()].map((r) => [r.kind, r.day, r.data]).sort(), theirs.map((r) => [r.kind, r.day, r.data]).sort()]);
async function load() {
  known(); if (!whose) return;
  const me = whose, was = edits, { data, error } = await C.sb().from(TABLE).select('author,kind,day,data').order('day', { ascending: false }).limit(1000);
  if (whose !== me) return;
  if (error || !data) { missing = /PGRST205|42P01/.test(error?.code); return; }
  if (edits !== was) return again();   // something was logged meanwhile, so this answer is already old
  ready = true; missing = false;
  const before = picture(), next = new Map(data.filter((r) => r.author === me).map((r) => [`${r.kind}:${r.day}`, { kind: r.kind, day: r.day, data: r.data }]));
  for (const [k, r] of mine) if (r.p) next.set(k, r);
  mine = next; theirs = data.filter((r) => r.author !== me); keep(); listen();
  if ([...mine.values()].some((r) => r.p)) queue = queue.then(flush).then(async () => { for (const [k, r] of [...mine]) if (r.p) await deliver(k); }).catch(() => {});
  if (picture() !== before) C.render();
}
const again = () => { clearTimeout(feedT); feedT = setTimeout(() => load().catch(console.error), 400); };
// Its own channel, opened only once the table is there: asking for a missing table can silence every other live update.
function listen() {
  if (feed) return;
  feed = C.sb().channel('ciclo').on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, again); feed.subscribe();
}

// ── What the days say ───────────────────────────────────────────
// A period is a run of bleeding days (up to 3 unlogged days in between still count). Spotting alone doesn't start one.
function read(rows) {
  const now = today(), flow = new Map(rows.filter((r) => r.kind === 'flow' && r.data.f).map((r) => [r.day, r.data.f])), feel = new Map(rows.filter((r) => r.kind === 'feel' && !empty(r.data)).map((r) => [r.day, r.data]));
  const about = rows.find((r) => r.kind === 'about')?.data || {}, runs = [];
  for (const day of [...flow.keys()].filter((d) => !['no', 'spot'].includes(flow.get(d)) && d <= now).sort()) {
    const g = runs.at(-1); if (g && gap(g.last, day) <= 4) g.last = day; else runs.push({ start: day, last: day });
  }
  runs.forEach((g, i) => { g.days = gap(g.start, g.last) + 1; g.cycle = runs[i + 1] ? gap(g.start, runs[i + 1].start) : null; });
  const cycles = runs.map((g) => g.cycle).filter((n) => n >= 18 && n <= 50).slice(-12), lens = runs.slice(0, -1).map((g) => g.days).filter((n) => n > 1).slice(-12);
  const len = cycles.length ? usual(cycles) : about.cycle || 28, days = Math.min(lens.length ? usual(lens) : about.days || 5, len - 5);
  const cur = runs.at(-1), out = { flow, feel, runs, len, days, sure: cycles.length, give: varies(cycles), now, on: false };
  if (!cur) return out;
  const n = gap(cur.start, now) + 1, over = about.end >= cur.last || [...flow].some(([d, f]) => f === 'no' && d > cur.last && d <= now);
  const on = !over && (gap(cur.last, now) <= 1 || n <= days), next = add(cur.start, len);
  return Object.assign(out, { cur, n, on, over, next, left: gap(now, next), stale: n > len + 30, ends: add(cur.start, Math.max(days, cur.days) - 1) });
}
const my = () => read([...mine.values()]);
const has = (r) => !!r.cur;
// Predicted days: the rest of this period, then the next three.
function expected(r) {
  const s = new Set(); if (!has(r) || r.stale) return s;
  if (r.on) for (let d = add(r.now, 1); d <= r.ends; d = add(d, 1)) s.add(d);
  let from = r.next < r.now ? r.now : r.next;
  for (let k = 0; k < 3; k++, from = add(from, r.len)) for (let i = 0; i < r.days; i++) s.add(add(from, i));
  return s;
}
// When cycles vary, the days the next one could start on.
function maybe(r) { const s = new Set(); if (has(r) && !r.stale && r.give) for (let k = -r.give; k <= r.give; k++) if (add(r.next, k) >= r.now) s.add(add(r.next, k)); return s; }
// What tends to come back: in the week before a period, or during it. Said once it's happened in two cycles or more.
function often(r, before) {
  const c = {};
  r.runs.forEach((g) => { const seen = new Set(), [a, b] = before ? [add(g.start, -7), add(g.start, -1)] : [g.start, g.last]; for (const [d, x] of r.feel) if (d >= a && d <= b) for (const k of x.l || []) seen.add(k); seen.forEach((k) => { c[k] = (c[k] || 0) + 1; }); });
  return Object.entries(c).filter(([k, n]) => n > 1 && FEELS[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
}
const list = (l) => { const w = l.map((k) => FEELS[k].toLowerCase()); return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)}` : w[0]; };
// In the week before, a heads-up if this is when it usually gets harder.
const headsUp = (r, name) => { const l = !r.on && !r.stale && r.left <= 7 ? often(r, true).filter((k) => !['good', 'love'].includes(k)) : []; return l.length ? `<p class="cy-heads">${name ? `The week before, ${name} often logs ${list(l)}. Be extra soft.` : `The week before, you often log ${list(l)}. It’s that week, not you.`}</p>` : ''; };
function words(r, name = '') {   // name: said about the other person
  if (r.stale) return ['It’s been a while', name ? `${name}’s last one started ${short(r.cur.start)}` : 'Tap the day your last one started on the calendar'];
  if (r.on) return [`Day ${r.n} of ${name ? 'her' : 'your'} period`, r.ends > r.now ? `Usually over around ${nice(add(r.ends, 1))}` : 'Usually over about now'];
  const about = r.give ? `Somewhere between ${short(add(r.next, -r.give))} and ${short(add(r.next, r.give))}` : `Around ${nice(r.next)}`;
  if (r.give && Math.abs(r.left) <= r.give) return ['Could start any day now', about];
  if (r.give && r.left > 0) return [`${name ? 'Her next' : 'Next'} one in about ${r.left} days`, about];
  if (r.left > 1) return [`${name ? 'Her next' : 'Next'} one in ${r.left} days`, about];
  if (r.left >= 0) return [`Could start ${r.left ? 'tomorrow' : 'today'}`, about];
  return [`${many(-r.left - r.give, 'day')} later than usual`, `${r.give ? `Expected by ${nice(add(r.next, r.give))}` : `Expected around ${nice(r.next)}`}. That happens`];
}

// ── The page ────────────────────────────────────────────────────
const btn = (a, label, cls = '', data = '') => `<button type="button" class="btn ${cls}" data-cy="${a}" ${data}>${label}</button>`;
const seg = (a, opts, cur, name) => `<div class="pop-kind cy-seg" role="radiogroup" aria-label="${name}">${Object.entries(opts).map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === cur}" class="${k === cur ? 'on' : ''}" data-cy="${a}" data-k="${k}">${l}</button>`).join('')}</div>`;
const her = () => C.esc(C.name(C.her()));
// Your cycle as four seasons: winter is the period, summer the middle, autumn the run-up to the next one.
function seasonAt(r, n) { const mid = r.len - 14; return n <= (r.over ? r.cur.days : Math.max(r.cur.days, r.days)) ? 'winter' : n < mid - 2 ? 'spring' : n <= mid + 2 ? 'summer' : 'autumn'; }
const season = (r) => (r.on ? 'winter' : r.stale ? 'spring' : seasonAt(r, r.n));
// One dot for each day, in its season's colour, today the big one.
function ring(r) {
  const n = Math.max(r.len, r.n), R = 110, size = Math.min(6.5, Math.PI * R / n * .7); let o = '';
  for (let i = 1; i <= n; i++) {
    const a = -Math.PI / 2 + (i - 1) * 2 * Math.PI / n, here = i === r.n;
    o += `<circle cx="${(120 + Math.cos(a) * R).toFixed(1)}" cy="${(120 + Math.sin(a) * R).toFixed(1)}" r="${(here ? size + 2.5 : size).toFixed(1)}" class="c-${here ? season(r) : seasonAt(r, i)} ${i > r.n ? 'cy-later' : ''} ${here ? 'cy-here' : ''}"/>`;
  }
  return `<svg viewBox="0 0 240 240" aria-hidden="true">${o}</svg>`;
}
// Tapping the character gets you another opinion.
const saying = (s) => SEASONS[s].says[(date(today()).getDate() + S.line) % SEASONS[s].says.length];
// What the other one sent today sits under the scene.
const sentToday = (from) => [...new Set(C.nudges().filter((n) => n.author === from && ymd(new Date(n.created_at)) === today()).map((n) => giftOf(n.message)).filter(Boolean))];
function hero(r, id, name) {
  const [a, b] = words(r, name), s = season(r), got = name ? [] : sentToday(C.her());
  return `<section class="cy-box cy-hero s-${s}"><button type="button" class="cy-ring ${Date.now() - S.hop < 500 ? 'hop' : ''}" data-cy="talk" aria-label="${C.esc(saying(s))}. Tap for another">${r.stale ? '' : ring(r)}${scenery(s, C.kind(id), C.char(id, r.on ? 'cuddly' : undefined))}<span class="cy-bubble">${saying(s)}</span></button>
    <div class="cy-say"><p class="cy-season"><b>${SEASONS[s].name}</b> ${SEASONS[s].mode}</p><h2>${a}</h2><p>${b}</p>${headsUp(r, name)}
    ${name ? '' : r.on ? `<div class="cy-two">${r.flow.has(r.now) ? '' : btn('still', 'Still going', 'dark')}${btn('over', 'It’s over', r.flow.has(r.now) ? 'dark' : 'white')}</div>` : gap(r.cur.last, r.now) <= 4 ? btn('still', 'Actually, still going', 'white') : btn('began', 'It started today', 'dark')}
    ${got.length ? `<div class="cy-got">${got.map(giftArt).join('')}<span>From ${her()}, today</span></div>` : ''}</div></section>`;
}
function care(name) {
  const sent = sentToday(C.me());
  return `<section class="cy-box cy-care"><h2>Send ${name} a care package</h2><div class="cy-gifts">${Object.entries(GIFTS).map(([k, g]) => `<button type="button" class="cy-gift ${sent.includes(k) ? 'sent' : ''} ${S.pop === k ? 'pop' : ''}" data-cy="gift" data-k="${k}" ${sent.includes(k) ? 'disabled' : ''}>${giftArt(k)}<span>${sent.includes(k) ? 'Sent' : g.name}</span></button>`).join('')}</div></section>`;
}
const faces = (a, opts, on) => `<div class="cy-faces f-${a}">${Object.entries(opts).map(([k, l]) => `<button type="button" class="cy-face ${on(k) ? 'on' : ''} ${S.pop === k ? 'pop' : ''}" aria-pressed="${on(k)}" data-cy="${a}" data-k="${k}">${gotita(k)}<span>${l}</span></button>`).join('')}</div>`;
const when = (d) => (d === today() ? 'Today' : d === add(today(), -1) ? 'Yesterday' : nice(d));
function log() {
  const d = S.day || today(), f = get('flow', d).f, x = get('feel', d);
  return `<section class="cy-box cy-log"><div class="cy-head"><h2>${when(d)}</h2>${d === today() ? '' : btn('day', 'Back to today', 'small white', `data-d="${today()}"`)}</div>
    <h3>Bleeding</h3>${faces('flow', FLOWS, (k) => k === f)}${f === 'on' ? '<p class="cy-hint">Marked as a period day. Say how heavy if you like.</p>' : ''}
    <h3>How you feel</h3>${faces('feel', FEELS, (k) => !!x.l?.includes(k))}
    <label class="cy-note"><span class="cy-hint">Anything else?</span><textarea rows="1" maxlength="500" data-cynote="${d}" data-keep="cy-note-${d}" placeholder="A note about today…">${C.esc(x.t || '')}</textarea></label></section>`;
}
function calendar(r, name) {
  const base = midnight(); base.setDate(1); base.setMonth(base.getMonth() + S.month);
  const y = base.getFullYear(), m = base.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (base.getDay() + 6) % 7, soon = expected(r), could = maybe(r), picked = name ? null : S.day || today(); let o = '';
  for (let i = 1; i <= n; i++) {
    const d = ymd(new Date(y, m, i)), f = r.flow.get(d), bleed = f && f !== 'no' && f !== 'spot', later = d > r.now, est = !f && soon.has(d), can = !f && !est && could.has(d), t = name ? 'span' : 'button', feel = r.feel.has(d);
    const said = `${date(d).toLocaleDateString([], { day: 'numeric', month: 'long' })}${bleed ? ', period' : f === 'spot' ? ', spotting' : est ? ', period expected' : can ? ', could start' : ''}${feel ? ', something noted' : ''}`;
    o += `<${t} class="cy-d ${bleed ? `b f-${f}` : ''} ${f === 'spot' ? 's' : ''} ${est ? 'e' : can ? 'm' : ''} ${d === r.now ? 'now' : ''} ${d === picked ? 'on' : ''}" ${name ? 'role="img"' : `type="button" data-cy="day" data-d="${d}" ${later ? 'disabled' : ''}`} aria-label="${said}">${i}${feel ? '<i></i>' : ''}</${t}>`;
  }
  return `<section class="cy-box cy-cal"><div class="cy-head"><button type="button" class="cy-arr" data-cy="month" data-n="-1" aria-label="Month before">${C.icon('chevL')}</button><h2>${base.toLocaleDateString([], { month: 'long', year: 'numeric' })}</h2><button type="button" class="cy-arr" data-cy="month" data-n="1" aria-label="Next month">${C.icon('chevR')}</button></div>
    <div class="cy-grid"><small>M</small><small>T</small><small>W</small><small>T</small><small>F</small><small>S</small><small>S</small>${'<span></span>'.repeat(lead)}${o}</div>
    <p class="cy-key"><span><i class="b"></i>Period</span><span><i class="e"></i>Expected</span>${could.size ? '<span><i class="m"></i>Could start</span>' : ''}${r.feel.size ? '<span><i class="n"></i>Noted</span>' : ''}</p>${name ? '' : '<p class="cy-hint">Tap a day to log it or change it.</p>'}</section>`;
}
function numbers(r, name) {
  const past = r.runs.filter((g) => g.cycle && g.cycle <= 60).slice(-6).reverse(), pre = often(r, true), top = often(r), max = Math.max(...past.map((g) => g.cycle), 1);
  return `<section class="cy-box cy-nums"><h2>${name ? 'Her' : 'Your'} usual</h2><div class="cy-facts"><div><b>${r.len}</b><small>day cycle${r.give ? `, give or take ${r.give}` : ''}</small></div><div><b>${r.days}</b><small>days long</small></div></div>
    ${past.length ? `<div class="cy-bars">${past.map((g) => `<div><small>${short(g.start)}</small><span style="width:${(g.cycle / max * 100).toFixed(0)}%"><i style="width:${(g.days / g.cycle * 100).toFixed(0)}%"></i></span><b>${g.cycle}</b></div>`).join('')}</div>` : ''}
    ${[['The week before', pre], ['During', top]].map(([w, l]) => (l.length ? `<div class="cy-often"><b>${w}</b>${l.map((k) => `<span>${gotita(k)}${FEELS[k]}</span>`).join('')}</div>` : '')).join('')}
    <p class="cy-hint">${r.sure < 2 ? 'A first guess. It gets better with every period logged.' : `Worked out from the last ${r.sure} cycles.`} Dates and seasons are estimates, so don’t rely on them as birth control.</p>${name ? '' : pastBox()}</section>`;
}
// Past periods, several at once: pick a first and last day, or paste a list (one period on each line).
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
export function readList(text) {
  const now = today(), out = [];
  for (const line of text.split(/[\n;]+/)) {
    const got = [], real = (y, m, d) => { const s = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; return m >= 1 && m <= 12 && ymd(date(s)) === s ? s : ''; };
    const years = [...line.matchAll(/\b(20\d\d)\b/g)].map((x) => +x[1]), rest = line.replace(/\b(20\d\d)-(\d\d?)-(\d\d?)\b/g, (_, y, m, d) => { got.push(real(+y, +m, +d)); return ' '; });
    for (const x of rest.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3})[a-z]*|\b([a-z]{3})[a-z]*\.?\s+(\d{1,2})(?!\d)/gi)) {
      const m = MONTHS.indexOf((x[2] || x[3]).toLowerCase()) + 1, d = +(x[1] || x[4]); if (!m) continue;
      let y = years.at(got.length ? -1 : 0) || +now.slice(0, 4); if (!years.length && real(y, m, d) > now) y--;
      got.push(real(y, m, d));
    }
    if (!got.length) continue;
    if (got.includes('')) { out.push({ bad: line.trim() }); continue; }
    const n = +(line.match(/(\d{1,2})\s*days?\b/i)?.[1] || 0), from = got[0]; let to = got[1] || add(from, Math.max(1, n) - 1);
    if (to > now && from <= now) to = now;
    out.push(from > now || to < from || gap(from, to) > 14 ? { bad: line.trim() } : { from, to, n: gap(from, to) + 1 });
  }
  return out;
}
const pastBox = () => {
  if (!S.past) return btn('past', 'Add past periods', 'white cy-more');
  const l = S.list, good = l?.filter((x) => !x.bad), bad = l?.filter((x) => x.bad);
  if (l) return `<div class="cy-past"><h3>${good.length ? `Add ${good.length === 1 ? 'this one' : `these ${good.length}`}?` : 'No dates found'}</h3>${good.length ? `<ul>${good.map((x) => `<li><b>${short(x.from)} to ${short(x.to)}</b><span>${x.from.slice(0, 4)}, ${many(x.n, 'day')}</span></li>`).join('')}</ul>` : ''}${bad.length ? `<p class="cy-hint">Couldn’t read: ${bad.map((x) => C.esc(x.bad.slice(0, 40))).join('; ')}</p>` : ''}<div class="cy-two">${good.length ? btn('addall', 'Add', 'dark') : ''}${btn('unlist', 'Back', 'white')}</div></div>`;
  return `<div class="cy-past"><h3>Past periods</h3><div class="cy-range"><label>First day ${C.dateChip('cy-a', `max="${today()}"`, '')}</label><label>Last day ${C.dateChip('cy-b', `max="${today()}"`, '')}</label></div>
    <label class="cy-note"><span class="cy-hint">Or paste several, one on each line, like “Mar 2 to Mar 6” or “Mar 2, 5 days”</span><textarea rows="3" maxlength="4000" data-keep="cy-list" placeholder="Paste here…">${C.esc(S.typed || '')}</textarea></label><div class="cy-two">${btn('list', 'Next', 'dark')}${btn('past', 'Close', 'white')}</div></div>`;
};
// Said once to anyone who logged things when this was still private.
const unasked = () => has(my()) && get('share').s !== 'all';
const nowBoth = () => `<section class="cy-box cy-both"><h2>Mi ciclo is for both of you now</h2><p>${her()} will see everything here: your days, how you feel and your notes, including what you’ve already logged. Nothing shows until you tap OK.</p><div class="cy-two">${btn('ok', 'OK', 'dark')}${btn('wipe', 'Delete mine', 'white')}</div></section>`;
const step = (k, label, unit) => `<div class="cy-step"><span>${label}</span><div><button type="button" data-cy="step" data-k="${k}" data-n="-1" aria-label="Fewer">−</button><b aria-live="polite">${S.set[k]}</b><button type="button" data-cy="step" data-k="${k}" data-n="1" aria-label="More">+</button></div><small>${unit}</small></div>`;
const setup1 = () => `<form class="cy-box cy-start" data-cyf="start" novalidate><div class="cy-ring small">${scenery('spring', C.kind(C.me()), C.char(C.me(), 'happy'))}</div>
    <h2>When did your last one start?</h2>${C.dateChip('cy-from', `max="${today()}" min="${add(today(), -120)}"`, '')}
    ${step('days', 'It usually lasts', 'days')}${step('cycle', 'From one start to the next', 'days')}<p class="cy-hint">Not sure? Leave these. They adjust as you log. You’ll both see everything in here.</p><button class="btn dark">Start</button></form>
    <section class="cy-box cy-older"><h2>Tracked it somewhere else?</h2>${pastBox()}</section>`;
function page() {
  known();
  const t = theirs.length ? read(theirs) : null, them = S.who === 'her', name = her(), r = them ? t : my();
  const top = `${C.topbar(true)}${C.headline('Mi ciclo')}${C.her() ? seg('who', { me: 'You', her: name }, S.who, 'Whose') : ''}`;
  if (them && !(t && has(t))) return `${top}<div class="cy-cols cy-one"><section class="cy-box cy-hero"><div class="cy-ring small">${scenery('spring', C.kind(C.her()), C.char(C.her()))}</div><div class="cy-say"><h2>${name} hasn’t started hers</h2><p>It shows up here once she does.</p></div></section>${care(name)}</div>`;
  if (them) { const x = t.feel.get(t.now); return `${top}<div class="cy-cols"><div>${hero(t, C.her(), name)}${care(name)}</div><div>${calendar(t, name)}</div><div>${x ? `<section class="cy-box cy-feels"><h2>How she feels today</h2>${x.l?.length ? `<div class="cy-faces f-feel">${x.l.filter((k) => FEELS[k]).map((k) => `<span class="cy-face on">${gotita(k)}<span>${FEELS[k]}</span></span>`).join('')}</div>` : ''}${x.t ? `<p class="cy-said">${C.esc(x.t)}</p>` : ''}</section>` : ''}${numbers(t, name)}</div></div>`; }
  if (!has(r)) return `${top}${setup1()}`;
  return `${top}${unasked() ? nowBoth() : ''}<div class="cy-cols"><div>${hero(r, C.me(), '')}</div><div>${calendar(r, '')}${numbers(r, '')}</div><div>${log()}</div></div>
    <p class="cy-links"><button type="button" class="link" data-cy="wipe">Delete everything I’ve logged</button></p>`;
}
// On Home: a line for each of you, and Gotita in the mood of your season.
function tile() {
  known();
  const r = my(), t = theirs.length ? read(theirs) : null, line = (x) => (x.stale ? 'It’s been a while' : x.on ? `Day ${x.n}` : x.give && Math.abs(x.left) <= x.give ? 'Any day now' : x.left > 1 ? `${x.give ? 'About ' : ''}${x.left} days to go` : x.left >= 0 ? (x.left ? 'Maybe tomorrow' : 'Maybe today') : `${many(-x.left - x.give, 'day')} late`);
  const note = has(r) ? line(r) : 'Track your period', hers = t && has(t) ? `${her()}: ${line(t).toLowerCase()}` : '';
  return `<button class="go cy-tile" data-action="go" data-go="ciclo"><span class="cy-drop" aria-hidden="true">${gotita(has(r) ? { winter: 'tired', spring: 'light', summer: 'good', autumn: 'cravings' }[season(r)] : 'spot')}</span><span class="cy-tt"><span class="go-t">Mi ciclo</span><span class="go-n">${note}</span>${hers ? `<span class="go-n">${hers}</span>` : ''}</span></button>`;
}

// ── Doing things ────────────────────────────────────────────────
const clearList = () => { S.typed = ''; document.querySelectorAll('[data-keep^="cy-list"], [data-keep=cy-a], [data-keep=cy-b]').forEach((i) => { i.value = ''; }); };
const setFlow = (d, f) => put('flow', d, f ? { f } : {});
// Still going, or over since today: either way the days since the last one logged were period days too.
const fill = () => { const c = my().cur; if (c && gap(c.last, today()) <= 11) for (let d = add(c.last, 1); d < today(); d = add(d, 1)) if (!get('flow', d).f) setFlow(d, 'on'); };
const ACT = {
  who: (d) => { S.who = d.k; S.month = 0; S.line = 0; }, talk: () => { S.line++; S.hop = Date.now(); navigator.vibrate?.(10); }, ok: () => { put('share', SET, { s: 'all' }); C.flash('You both see it now 🧡'); }, month: (d) => { S.month = Math.max(-36, Math.min(12, S.month + +d.n)); },
  day: (d) => { S.day = d.d === today() ? null : d.d; if (!S.day) S.month = 0; S.show = true; },
  began: () => { setFlow(today(), 'on'); S.day = null; S.month = 0; S.who = 'me'; party('¡Llegó!', ['medium', 'heavy', 'light', 'cravings']); }, still: () => { const { end, ...a } = get('about'); if (end) put('about', SET, a); fill(); if (['', 'no', 'spot'].includes(get('flow', today()).f || '')) setFlow(today(), 'on'); },
  // Over: today has no bleeding. If today was already marked, it's kept and was simply the last day.
  over: () => { fill(); if (get('flow', today()).f) put('about', SET, { ...get('about'), end: today() }); else setFlow(today(), 'no'); party('¡Libre!', ['good', 'no', 'light']); },
  flow: (d) => { const day = S.day || today(); const off = get('flow', day).f === d.k; setFlow(day, off ? '' : d.k); if (!off) S.pop = d.k; },
  feel: (d) => { const day = S.day || today(), x = get('feel', day), l = x.l?.includes(d.k) ? x.l.filter((k) => k !== d.k) : [...(x.l || []), d.k]; put('feel', day, { ...(l.length ? { l } : {}), ...(x.t ? { t: x.t } : {}) }); if (l.includes(d.k)) S.pop = d.k; },
  past: () => { S.past = !S.past; S.list = null; if (!S.past) clearList(); }, unlist: () => { S.list = null; },
  list: () => {
    const v = (k) => document.querySelector(`[data-keep="${k}"]`)?.value || '', a = v('cy-a'), b = v('cy-b'); S.typed = v('cy-list');
    if (!a && !S.typed.trim()) return C.flash('Pick a first day or paste some dates 📅');
    if (a && b && (b < a || gap(a, b) > 14)) return C.flash('Check the first and last day 🙃');
    S.list = [...(a ? [{ from: a, to: b || a, n: b ? gap(a, b) + 1 : 1 }] : []), ...readList(S.typed)];
  },
  addall: () => {
    const l = S.list.filter((x) => !x.bad), fresh = !has(my());
    for (const x of l) for (let d = x.from; d <= x.to; d = add(d, 1)) if (['', 'no', 'spot'].includes(get('flow', d).f || '')) setFlow(d, 'on');
    if (fresh) put('share', SET, { s: 'all' });
    S.past = false; S.list = null; clearList(); C.flash(`${many(l.length, 'period')} added 🧡`); if (fresh) scrollTo(0, 0);
  },
  step: (d) => { const [lo, hi] = d.k === 'days' ? [1, 10] : [18, 50]; S.set[d.k] = Math.max(lo, Math.min(hi, S.set[d.k] + +d.n)); },
  gift: (d) => { if (sentToday(C.me()).includes(d.k) || S.sending === d.k) return; S.sending = S.pop = d.k; C.tell(GIFTS[d.k].says).then(() => C.flash(`On its way to ${C.name(C.her())} 💌`), () => C.flash('That didn’t send. Try again? 😕')).finally(() => { S.sending = ''; C.render(); }); },
  wipe: () => {
    if (!confirm('Delete everything you’ve logged in Mi ciclo? This can’t be undone.')) return;
    const me = whose, gone = () => { if (whose !== me) return; edits++; mine = new Map(); keep(); S.day = null; S.month = 0; scrollTo(0, 0); C.flash('All deleted 🧹'); C.render(); };
    if (missing) return gone();
    queue = queue.then(async () => { const { error } = await C.sb().from(TABLE).delete().eq('author', me); if (error) C.flash('That needs signal. Try again? 😕'); else gone(); }).catch(() => C.flash('That needs signal. Try again? 😕'));
  },
};
// A handful of Gotitas come down past the page when it starts, and go up when it's over. Nothing is covered or blocked.
function party(word, who) {
  document.querySelector('.cy-party')?.remove(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return C.flash(`${word} 🧡`);
  const el = document.createElement('div'); el.className = `cy-party ${word === '¡Libre!' ? 'up' : ''}`; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `${[...Array(16)].map((_, i) => `<i style="left:${(i * 37 + 5) % 96}%;width:${40 + i * 13 % 34}px;animation-delay:${(i * 7 % 16) * 55}ms;--r:${(i % 2 ? 1 : -1) * (12 + i * 5 % 30)}deg">${gotita(who[i % who.length])}</i>`).join('')}<b>${word}</b>`;
  document.body.append(el); setTimeout(() => el.remove(), 3000);
}
function start(f) {
  const from = f.querySelector('[type=date]').value; if (!from) return C.flash('Pick the day it started 📅');
  if (from > today()) return C.flash('That day hasn’t happened yet 🙃');
  for (let i = 0; i < S.set.days; i++) if (add(from, i) <= today()) setFlow(add(from, i), 'on');
  put('about', SET, { days: S.set.days, cycle: S.set.cycle }); put('share', SET, { s: 'all' }); document.activeElement?.blur(); C.render(); scrollTo(0, 0);
}
function setup(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => { const el = e.target.closest?.('[data-cy]'); if (!el || el.disabled) return; e.stopPropagation(); ACT[el.dataset.cy]?.(el.dataset); C.render(); }, true);
  document.addEventListener('submit', (e) => { const f = e.target.closest?.('[data-cyf]'); if (!f) return; e.preventDefault(); e.stopPropagation(); start(f); }, true);
  // Saved without a redraw: this fires just before the tap that left the box, and a redraw would swallow that tap.
  document.addEventListener('change', (e) => { const day = e.target.dataset?.cynote; if (!day) return; const t = e.target.value.trim(), x = get('feel', day); put('feel', day, { ...(x.l?.length ? { l: x.l } : {}), ...(t ? { t } : {}) }); }, true);
  let was = today(); setInterval(() => { if (document.hidden || !C.me() || was === today()) return; was = today(); C.render(); }, 30000);
}
const mount = () => {
  S.pop = '';
  // On iPhone the day you tapped opens above the calendar, so go to it.
  const l = S.show && document.querySelector('.cy-log'); S.show = false; if (l) { const b = l.getBoundingClientRect(); if (b.top < 0 || b.top > innerHeight - 160) scrollTo(0, scrollY + b.top - 70); }
  if (C.tab() !== 'ciclo') Object.assign(S, { who: 'me', day: null, month: 0, past: false, list: null, typed: '' }); };
export const cy = { setup, load, mount, page, tile, gift: giftOf };
