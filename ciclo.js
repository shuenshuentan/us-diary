// Mi ciclo: a period tracker, one each. What you log is only yours until you choose to share it (the days, or everything),
// and the database itself enforces that (supabase/ciclo.sql): the other phone never receives what you haven't shared.
// One row per person, kind and day in cycle_bits. Until that table exists, and whenever there's no signal, changes wait on
// this phone. What the other person shares is never stored here, so it's gone as soon as they stop sharing.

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
const mean = (l) => Math.round(l.reduce((a, b) => a + b, 0) / l.length);
const FLOWS = { no: 'None', spot: 'Spotting', light: 'Light', medium: 'Medium', heavy: 'Heavy' };
const FEELS = { cramps: 'Cramps', tired: 'Tired', headache: 'Headache', back: 'Sore back', bloated: 'Bloated', tender: 'Tender chest', skin: 'Breakouts', cravings: 'Cravings', moody: 'Moody', weepy: 'Weepy', sleep: 'Bad sleep', good: 'Feeling good' };
let C = null;

// ── Saving ──────────────────────────────────────────────────────
// mine: 'kind:day' -> { kind, day, data, p }. p means it still has to be sent. Empty data means the row goes.
let mine = new Map(), theirs = [], whose = null, ready = false, missing = false, feed = null, queue = Promise.resolve(), edits = 0, feedT = 0;
const S = { who: 'me', day: null, month: 0, warm: 0, set: { days: 5, cycle: 28, s: 'none' } };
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
  edits++; mine.set(key, { kind, day, data, p: 1 }); keep(); queue = queue.then(() => deliver(key)).catch(() => {});
}
async function deliver(key) {
  const r = mine.get(key), me = whose; if (!r?.p || !ready) return;
  const t = C.sb().from(TABLE);
  const { error } = empty(r.data) ? await t.delete().eq('author', me).eq('kind', r.kind).eq('day', r.day)
    : await t.upsert({ author: me, kind: r.kind, day: r.day, data: r.data, updated_at: new Date().toISOString() }, { onConflict: 'author,kind,day' });
  if (error || whose !== me || mine.get(key) !== r) return;   // it stays marked, and goes with the next load
  edits++; if (empty(r.data)) mine.delete(key); else delete r.p;
  keep(); if (r.kind === 'share') C.render();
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
  for (const [k, r] of mine) if (r.p) queue = queue.then(() => deliver(k)).catch(() => {});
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
  const cycles = runs.map((g) => g.cycle).filter((n) => n >= 18 && n <= 50).slice(-6), lens = runs.slice(0, -1).map((g) => g.days).filter((n) => n > 1).slice(-6);
  const len = cycles.length ? mean(cycles) : about.cycle || 28, days = Math.min(lens.length ? mean(lens) : about.days || 5, len - 5);
  const cur = runs.at(-1), out = { flow, feel, runs, len, days, sure: cycles.length, now, on: false };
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
// How you often feel around your period: from 3 days before one starts until it ends, said when it's been twice or more.
function often(r) {
  const c = {};
  for (const [d, x] of r.feel) if (r.runs.some((g) => d >= add(g.start, -3) && d <= g.last)) for (const k of x.l || []) c[k] = (c[k] || 0) + 1;
  return Object.entries(c).filter(([k, n]) => n > 1 && FEELS[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => FEELS[k]);
}
function words(r, name = '') {   // name: said about the other person
  if (r.stale) return ['It’s been a while', name ? `${name}’s last one started ${short(r.cur.start)}` : 'Tap the day your last one started on the calendar'];
  if (r.on) return [`Day ${r.n} of ${name ? 'her' : 'your'} period`, r.ends > r.now ? `Usually over around ${nice(add(r.ends, 1))}` : 'Usually over about now'];
  const about = `Around ${nice(r.next)}`;
  if (r.left > 1) return [`${name ? 'Her next' : 'Next'} one in ${r.left} days`, about];
  if (r.left >= 0) return [`Could start ${r.left ? 'tomorrow' : 'today'}`, about];
  return [`${many(-r.left, 'day')} later than usual`, `Expected around ${nice(r.next)}. That happens`];
}

// ── The page ────────────────────────────────────────────────────
const btn = (a, label, cls = '', data = '') => `<button type="button" class="btn ${cls}" data-cy="${a}" ${data}>${label}</button>`;
const seg = (a, opts, cur, name) => `<div class="pop-kind cy-seg" role="radiogroup" aria-label="${name}">${Object.entries(opts).map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === cur}" class="${k === cur ? 'on' : ''}" data-cy="${a}" data-k="${k}">${l}</button>`).join('')}</div>`;
const her = () => C.esc(C.name(C.her()));
const DROP = 'M12 3C12 3 5.5 10.600 5.500 15A6.500 6.500 0 0 0 18.500 15C18.500 10.600 12 3 12 3Z';
// One dot for each day of the cycle: the period in red, today the big one.
function ring(r) {
  const n = Math.max(r.len, r.n), R = 104, size = Math.min(8, Math.PI * R / n * .72); let o = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = (120 + Math.cos(a) * R).toFixed(1), y = (120 + Math.sin(a) * R).toFixed(1), bleed = i < (r.over ? r.cur.days : Math.max(r.cur.days, r.days)), here = i === r.n - 1;
    o += `<circle cx="${x}" cy="${y}" r="${(here ? size + 5 : size).toFixed(1)}" class="${bleed ? 'cy-b' : ''} ${i >= r.n ? 'cy-later' : ''} ${here ? 'cy-here' : ''}"/>`;
  }
  return `<svg viewBox="0 0 240 240" aria-hidden="true">${o}</svg>`;
}
function hero(r, id, name) {
  const [a, b] = words(r, name);
  return `<section class="cy-box cy-hero ${r.on ? 'on' : ''}"><div class="cy-ring">${r.stale ? '' : ring(r)}<span>${C.char(id, r.on ? 'cuddly' : undefined)}</span></div>
    <div class="cy-say"><h2>${a}</h2><p>${b}</p>
    ${name ? `<p class="cy-tip">${r.on ? 'A hot water bottle, a snack and no big plans.' : !r.stale && r.left <= 4 ? 'The days before can be the hard ones. Extra cuddles.' : 'Nothing to do but love her.'}</p>${r.on || (!r.stale && r.left <= 4) ? btn('warm', Date.now() - S.warm < 6e5 ? 'Sent 🧡' : `Send ${name} some warmth`, 'dark', Date.now() - S.warm < 6e5 ? 'disabled' : '') : ''}`
      : r.on ? `<div class="cy-two">${r.flow.has(r.now) ? '' : btn('still', 'Still going', 'dark')}${btn('over', 'It’s over', r.flow.has(r.now) ? 'dark' : 'white')}</div>` : gap(r.cur.last, r.now) <= 4 ? btn('still', 'Actually, still going', 'white') : btn('began', 'It started today', 'dark')}</div></section>`;
}
const chips = (a, opts, on) => `<div class="cy-chips">${Object.entries(opts).map(([k, l]) => `<button type="button" class="cy-chip ${on(k) ? 'on' : ''}" aria-pressed="${on(k)}" data-cy="${a}" data-k="${k}">${l}</button>`).join('')}</div>`;
const when = (d) => (d === today() ? 'Today' : d === add(today(), -1) ? 'Yesterday' : nice(d));
function log() {
  const d = S.day || today(), f = get('flow', d).f, x = get('feel', d);
  return `<section class="cy-box cy-log"><div class="cy-head"><h2>${when(d)}</h2>${d === today() ? '' : btn('day', 'Back to today', 'small white', `data-d="${today()}"`)}</div>
    <h3>Bleeding</h3>${chips('flow', FLOWS, (k) => k === f)}${f === 'on' ? '<p class="cy-hint">Marked as a period day. Say how heavy if you like.</p>' : ''}
    <h3>How you feel</h3>${chips('feel', FEELS, (k) => !!x.l?.includes(k))}
    <label class="cy-note"><span class="cy-hint">A note to yourself</span><textarea rows="1" maxlength="500" data-cynote="${d}" data-keep="cy-note-${d}" placeholder="Anything else…">${C.esc(x.t || '')}</textarea></label></section>`;
}
function calendar(r, name) {
  const base = midnight(); base.setDate(1); base.setMonth(base.getMonth() + S.month);
  const y = base.getFullYear(), m = base.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (base.getDay() + 6) % 7, soon = expected(r), picked = name ? null : S.day || today(); let o = '';
  for (let i = 1; i <= n; i++) {
    const d = ymd(new Date(y, m, i)), f = r.flow.get(d), bleed = f && f !== 'no' && f !== 'spot', later = d > r.now, est = !f && soon.has(d), t = name ? 'span' : 'button', feel = r.feel.has(d);
    const said = `${date(d).toLocaleDateString([], { day: 'numeric', month: 'long' })}${bleed ? ', period' : f === 'spot' ? ', spotting' : est ? ', period expected' : ''}${feel ? ', something noted' : ''}`;
    o += `<${t} class="cy-d ${bleed ? `b f-${f}` : ''} ${f === 'spot' ? 's' : ''} ${est ? 'e' : ''} ${d === r.now ? 'now' : ''} ${d === picked ? 'on' : ''}" ${name ? 'role="img"' : `type="button" data-cy="day" data-d="${d}" ${later ? 'disabled' : ''}`} aria-label="${said}">${i}${feel ? '<i></i>' : ''}</${t}>`;
  }
  return `<section class="cy-box cy-cal"><div class="cy-head"><button type="button" class="cy-arr" data-cy="month" data-n="-1" aria-label="Month before">${C.icon('chevL')}</button><h2>${base.toLocaleDateString([], { month: 'long', year: 'numeric' })}</h2><button type="button" class="cy-arr" data-cy="month" data-n="1" aria-label="Next month">${C.icon('chevR')}</button></div>
    <div class="cy-grid"><small>M</small><small>T</small><small>W</small><small>T</small><small>F</small><small>S</small><small>S</small>${'<span></span>'.repeat(lead)}${o}</div>
    <p class="cy-key"><span><i class="b"></i>Period</span><span><i class="e"></i>Expected</span>${r.feel.size ? '<span><i class="n"></i>Noted</span>' : ''}</p>${name ? '' : '<p class="cy-hint">Tap a day to log it or change it.</p>'}</section>`;
}
function numbers(r, name) {
  const past = r.runs.filter((g) => g.cycle && g.cycle <= 60).slice(-5).reverse(), top = often(r), max = Math.max(...past.map((g) => g.cycle), 1);
  return `<section class="cy-box cy-nums"><h2>${name ? 'Her' : 'Your'} usual</h2><div class="cy-facts"><div><b>${r.len}</b><small>day cycle</small></div><div><b>${r.days}</b><small>days long</small></div></div>
    ${past.length ? `<div class="cy-bars">${past.map((g) => `<div><small>${short(g.start)}</small><span style="width:${(g.cycle / max * 100).toFixed(0)}%"><i style="width:${(g.days / g.cycle * 100).toFixed(0)}%"></i></span><b>${g.cycle}</b></div>`).join('')}</div>` : ''}
    ${top.length ? `<p class="cy-hint">Often around ${name ? 'her' : 'your'} period: ${top.join(', ').toLowerCase()}.</p>` : ''}
    <p class="cy-hint">${r.sure < 2 ? 'A first guess. It gets better with every period logged.' : `Worked out from the last ${r.sure} cycles.`} Dates are estimates, so don’t rely on them as birth control.</p></section>`;
}
const SHARE = () => ({ none: 'Just me', days: 'The days', all: 'Everything' });
const shareSays = (s) => ({ none: `Only you can see this. ${her()} won’t know you’re tracking.`, days: `${her()} sees your period days, how heavy they are and when the next is due. Not how you feel or your notes.`, all: `${her()} sees all of it, with how you feel and your notes.` }[s]);
const shareNow = () => get('share').s || 'none';
const shareBox = () => `<section class="cy-box cy-share"><h2>Who can see it</h2>${seg('share', SHARE(), shareNow(), 'Who can see it')}<p class="cy-hint">${shareSays(shareNow())}${mine.get(`share:${SET}`)?.p && !missing ? ' Changes when you’re back online.' : ''}</p></section>`;
const step = (k, label, unit) => `<div class="cy-step"><span>${label}</span><div><button type="button" data-cy="step" data-k="${k}" data-n="-1" aria-label="Fewer">−</button><b aria-live="polite">${S.set[k]}</b><button type="button" data-cy="step" data-k="${k}" data-n="1" aria-label="More">+</button></div><small>${unit}</small></div>`;
const setup1 = () => `<form class="cy-box cy-start" data-cyf="start" novalidate><div class="cy-ring small"><span>${C.char(C.me(), 'happy')}</span></div>
    <h2>When did your last one start?</h2>${C.dateChip('cy-from', `max="${today()}" min="${add(today(), -120)}"`, '')}
    ${step('days', 'It usually lasts', 'days')}${step('cycle', 'From one start to the next', 'days')}<p class="cy-hint">Not sure? Leave these. They adjust as you log.</p>
    <h3>Who can see it</h3>${seg('sets', SHARE(), S.set.s, 'Who can see it')}<p class="cy-hint">${shareSays(S.set.s)}</p><button class="btn dark">Start</button></form>`;
function page() {
  known();
  const t = theirs.length ? read(theirs) : null, shows = t && has(t), them = shows && S.who === 'her', r = them ? t : my(), name = them ? her() : '';
  const top = `${C.topbar(true)}${C.headline('Mi ciclo')}${shows ? seg('who', { me: 'You', her: her() }, S.who, 'Whose') : ''}`;
  if (them) { const x = t.feel.get(t.now); return `${top}<div class="cy-cols"><div>${hero(t, C.her(), name)}${x ? `<section class="cy-box"><h2>Today</h2>${x.l?.length ? `<div class="cy-chips">${x.l.filter((k) => FEELS[k]).map((k) => `<span class="cy-chip on">${FEELS[k]}</span>`).join('')}</div>` : ''}${x.t ? `<p class="cy-said">${C.esc(x.t)}</p>` : ''}</section>` : ''}</div><div>${calendar(t, name)}</div><div>${numbers(t, name)}</div></div>`; }
  if (!has(r)) return `${top}${setup1()}`;
  return `${top}<div class="cy-cols"><div>${hero(r, C.me(), '')}${numbers(r, '')}</div><div>${calendar(r, '')}${shareBox()}</div><div>${log()}</div></div>
    <p class="cy-links"><button type="button" class="link" data-cy="wipe">Delete everything I’ve logged</button></p>`;
}
// On Home it stays discreet: your own day, and theirs only when they share it.
function tile() {
  known();
  const r = my(), t = theirs.length ? read(theirs) : null, line = (x) => (x.stale ? 'It’s been a while' : x.on ? `Day ${x.n}` : x.left > 1 ? `${x.left} days to go` : x.left >= 0 ? (x.left ? 'Maybe tomorrow' : 'Maybe today') : `${many(-x.left, 'day')} late`);
  const note = has(r) ? line(r) : 'Track your period', hers = t && has(t) ? `${her()}: ${line(t).toLowerCase()}` : '';
  return `<button class="go cy-tile" data-action="go" data-go="ciclo"><span class="cy-drop" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${DROP}"/></svg></span><span class="cy-tt"><span class="go-t">Mi ciclo</span><span class="go-n">${note}</span>${hers ? `<span class="go-n">${hers}</span>` : ''}</span></button>`;
}

// ── Doing things ────────────────────────────────────────────────
const setFlow = (d, f) => put('flow', d, f ? { f } : {});
// Still going, or over since today: either way the days since the last one logged were period days too.
const fill = () => { const c = my().cur; if (c && gap(c.last, today()) <= 11) for (let d = add(c.last, 1); d < today(); d = add(d, 1)) if (!get('flow', d).f) setFlow(d, 'on'); };
const ACT = {
  who: (d) => { S.who = d.k; S.month = 0; }, month: (d) => { S.month = Math.max(-36, Math.min(12, S.month + +d.n)); },
  day: (d) => { S.day = d.d === today() ? null : d.d; if (!S.day) S.month = 0; S.show = true; },
  began: () => { setFlow(today(), 'on'); S.day = null; S.month = 0; C.flash('Logged. Be nice to yourself 🧡'); }, still: () => { const { end, ...a } = get('about'); if (end) put('about', SET, a); fill(); if (['', 'no', 'spot'].includes(get('flow', today()).f || '')) setFlow(today(), 'on'); },
  // Over: today has no bleeding. If today was already marked, it's kept and was simply the last day.
  over: () => { fill(); if (get('flow', today()).f) put('about', SET, { ...get('about'), end: today() }); else setFlow(today(), 'no'); C.flash('All done until next time 🧡'); },
  flow: (d) => { const day = S.day || today(); setFlow(day, get('flow', day).f === d.k ? '' : d.k); },
  feel: (d) => { const day = S.day || today(), x = get('feel', day), l = x.l?.includes(d.k) ? x.l.filter((k) => k !== d.k) : [...(x.l || []), d.k]; put('feel', day, { ...(l.length ? { l } : {}), ...(x.t ? { t: x.t } : {}) }); },
  share: (d) => put('share', SET, { s: d.k }), sets: (d) => { S.set.s = d.k; },
  step: (d) => { const [lo, hi] = d.k === 'days' ? [1, 10] : [18, 50]; S.set[d.k] = Math.max(lo, Math.min(hi, S.set[d.k] + +d.n)); },
  warm: () => { S.warm = Date.now(); C.tell('te manda mimos y una bolsita de agua caliente 🧡', () => { S.warm = 0; C.flash('That didn’t send. Try again? 😕'); C.render(); }); },
  wipe: () => {
    if (!confirm('Delete everything you’ve logged in Mi ciclo? This can’t be undone.')) return;
    const me = whose, gone = () => { if (whose !== me) return; edits++; mine = new Map(); keep(); S.day = null; S.month = 0; scrollTo(0, 0); C.flash('All deleted 🧹'); C.render(); };
    if (missing) return gone();
    queue = queue.then(async () => { const { error } = await C.sb().from(TABLE).delete().eq('author', me); if (error) C.flash('That needs signal. Try again? 😕'); else gone(); }).catch(() => C.flash('That needs signal. Try again? 😕'));
  },
};
function start(f) {
  const from = f.querySelector('[type=date]').value; if (!from) return C.flash('Pick the day it started 📅');
  if (from > today()) return C.flash('That day hasn’t happened yet 🙃');
  for (let i = 0; i < S.set.days; i++) if (add(from, i) <= today()) setFlow(add(from, i), 'on');
  put('about', SET, { days: S.set.days, cycle: S.set.cycle }); put('share', SET, { s: S.set.s }); document.activeElement?.blur(); C.render(); scrollTo(0, 0);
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
  // On iPhone the day you tapped opens above the calendar, so go to it.
  const l = S.show && document.querySelector('.cy-log'); S.show = false; if (l) { const b = l.getBoundingClientRect(); if (b.top < 0 || b.top > innerHeight - 160) scrollTo({ top: scrollY + b.top - 70, behavior: 'smooth' }); }
  if (C.tab() !== 'ciclo') Object.assign(S, { who: 'me', day: null, month: 0 }); };
export const cy = { setup, load, mount, page, tile };
