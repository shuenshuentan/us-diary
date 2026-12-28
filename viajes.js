// Viajes: trips for the two of you. Keep a list of places, plan one (days,
// suitcase, papers), then the app itself changes while you're away (its own Home and dock), and the trip stays in your passport.
// Everything is one row each in the trip_bits table (supabase/viajes.sql), so the two of you can add things at the same time.
// Until that table exists, and whenever there's no signal, changes wait on this phone and are sent later.

const DAY = 86400000;
const midnight = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const apart = (a, b) => Math.round((midnight(b) - midnight(a)) / DAY);
const short = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'short' });
let C = null;
const id = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; return [...b].map((x) => x.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-'); };

// ── Places ──────────────────────────────────────────────────────
// Your own list to start from. cur and per are the money there and roughly what one of it is in HK$ (each trip can change
// its own, in La cuenta). ideas start off each trip's plan.
const SEEDS = [
  { id: 'ibiza', best: 'June and September', tz: 'Europe/Madrid', name: 'Ibiza', art: 'ibiza', cur: '€', per: 8.4, say: ['T’estim', 'tes-TEEM', 'I love you in Ibiza’s own Catalan'],
    ideas: [['Seafood by the water', 'eat'], ['Breakfast with a sea view', 'eat'], ['Walk up through Dalt Vila', 'walk'], ['Sunset looking at Es Vedrà', 'walk'], ['A quiet cala and a towel for two', 'rest'], ['Siesta', 'rest']] },
  { id: 'japan', best: 'March to April, November', tz: 'Asia/Tokyo', name: 'Japan', art: 'torii', cur: '¥', per: 0.05, say: ['大好き', 'daisuki', 'I love you, a lot'],
    ideas: [['Conveyor belt sushi', 'eat'], ['Matcha parfait', 'eat'], ['Fushimi Inari before the crowds', 'walk'], ['Arashiyama bamboo', 'walk'], ['Onsen for two', 'rest'], ['Konbini picnic in bed', 'rest']] },
  { id: 'spain', best: 'April to June, September', tz: 'Europe/Madrid', name: 'Spain', art: 'mills', cur: '€', per: 8.4, say: ['Me molas mazo', 'very Madrid', 'I’m so into you'],
    ideas: [['Tapas, one bar at a time', 'eat'], ['Churros con chocolate', 'eat'], ['Row a boat in El Retiro', 'walk'], ['See the Alhambra', 'walk'], ['Siesta', 'rest'], ['Sobremesa until they close', 'rest']] },
  { id: 'bali', best: 'May to September', tz: 'Asia/Makassar', name: 'Bali', art: 'bali', cur: 'Rp', per: 0.00045, say: ['Aku cinta kamu', 'ah-koo chin-ta ka-moo', 'I love you'],
    ideas: [['Nasi campur', 'eat'], ['Coconuts on the beach', 'eat'], ['Tegallalang rice terraces', 'walk'], ['Sunset at Uluwatu temple', 'walk'], ['Balinese massage for two', 'rest'], ['A whole day by the pool', 'rest']] },
  { id: 'maldives', best: 'December to April', tz: 'Indian/Maldives', name: 'Maldives', art: 'atoll', cur: 'US$', per: 7.8, say: ['Loabi', 'loh-bi', 'love'],
    ideas: [['Breakfast over the water', 'eat'], ['Picnic on a sandbank', 'eat'], ['Snorkel with the fish', 'walk'], ['Look for dolphins at sunset', 'walk'], ['Nap with the sea underneath', 'rest'], ['Stargazing from the deck', 'rest']] },
];
const ANYWHERE = [['Something we can’t pronounce', 'eat'], ['Dessert before dinner', 'eat'], ['Get lost on purpose', 'walk'], ['Find the best view in town', 'walk'], ['Afternoon nap', 'rest'], ['Long bath', 'rest']];
// Flat little postcards, drawn in the app's own colours.
const tree = (x, y, s, c) => `<path d="M${x} ${y - 46 * s}L${x + 20 * s} ${y - 12 * s}H${x - 20 * s}Z M${x} ${y - 30 * s}L${x + 25 * s} ${y + 8 * s}H${x - 25 * s}Z" fill="${c}"/><rect x="${x - 3 * s}" y="${y + 6 * s}" width="${6 * s}" height="${12 * s}" fill="#6B4A3A"/>`;
const puff = (x, y, s, c) => `<path d="M${x - 40 * s} ${y}a${16 * s} ${16 * s} 0 0 1 ${14 * s} ${-22 * s}a${22 * s} ${22 * s} 0 0 1 ${40 * s} ${-6 * s}a${18 * s} ${18 * s} 0 0 1 ${22 * s} ${28 * s}Z" fill="${c}"/>`;
const wins = (x, y, w, h, c, sx = 13, sy = 17) => { let o = ''; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) if ((i * 3 + j * 5 + x) % 4) o += `<rect x="${x + j * sx}" y="${y + i * sy}" width="6" height="8" rx="1" fill="${c}"/>`; return o; };
const fish = (x, y, k, c, f = 1) => `<g transform="translate(${x} ${y}) scale(${k * f} ${k})"><path d="M-20 0C-10-14 10-14 20 0C10 14-10 14-20 0Z M-17 0L-32-11V11Z" fill="${c}"/><circle cx="10" cy="-3" r="2.6" fill="#1E1E1E"/></g>`;
const palm = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M4 0C0-40 6-70-6-104" stroke="#8A5F3F" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#4F8557"><path d="M-6-102C-34-134-62-124-74-102C-48-110-28-108-6-102Z"/><path d="M-6-102C-2-142 26-152 48-140C26-132 10-120-6-102Z"/><path d="M-6-102C32-114 56-98 60-72C40-90 18-96-6-102Z"/><path d="M-6-102C-28-94-44-78-44-54C-30-74-18-88-6-102Z"/></g></g>`;
const ART = {
  torii: `<rect width="400" height="260" fill="#F9CFC0"/><circle cx="296" cy="84" r="42" fill="#F2705C"/><path d="M0 170C60 118 120 128 170 158S300 120 400 150V260H0Z" fill="#D99AAE"/><path d="M0 204C90 168 200 176 400 196V260H0Z" fill="#CBD690"/>
    ${puff(52, 176, 1.3, '#F7A9C9')}<rect x="50" y="172" width="8" height="40" fill="#6B4A3A"/>${puff(366, 178, 1.05, '#F98DCB')}<rect x="364" y="174" width="7" height="36" fill="#6B4A3A"/>
    <path d="M168 260L186 206H222L240 260Z" fill="#EFE0C6"/><g fill="#D63A2F"><path d="M112 92C160 104 248 104 296 92L292 112C248 120 160 120 116 112Z"/><rect x="132" y="134" width="144" height="12"/><path d="M146 112H161L157 220H140Z M247 112H262L268 220H251Z"/><rect x="198" y="114" width="13" height="22"/></g><path d="M108 86C160 100 248 100 300 86L298 95C248 106 160 106 110 95Z" fill="#2B2724"/>`,
  ibiza: `<rect width="400" height="260" fill="#FFC38F"/><circle cx="92" cy="122" r="46" fill="#F2705C"/><rect y="124" width="400" height="136" fill="#3F9DB5"/><path d="M58 138H126M68 152H116M78 166H106" stroke="#FFC38F" stroke-width="6" stroke-linecap="round"/><path d="M176 124L206 68L224 86L236 60L268 124Z" fill="#A8637E"/>
    <path d="M400 104C330 108 290 140 262 176S236 236 232 260H400Z" fill="#E9CFA2"/>${[[300, 126, 62, 60], [352, 98, 60, 90], [270, 172, 56, 52], [334, 178, 70, 60]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFFDF9"/><path d="M${x + 12} ${y + h}V${y + h - 22}a8 8 0 0 1 16 0V${y + h}Z" fill="#3F78A8"/><rect x="${x + 36}" y="${y + 14}" width="11" height="13" rx="2" fill="#3F78A8"/>`).join('')}<path d="M352 98a30 24 0 0 1 60 0Z" fill="#3F78A8"/>${puff(292, 236, .7, '#F060A8')}${puff(378, 244, .9, '#F98DCB')}
    <path d="M70 212H168L150 234H88Z" fill="#FFFDF9"/><path d="M118 206V146L162 206Z" fill="#FFFDF9"/><path d="M110 206V158L82 206Z" fill="#F7C948"/>`,
  mills: `<rect width="400" height="260" fill="#A9D6EA"/><circle cx="62" cy="58" r="30" fill="#F7C948"/>${puff(210, 52, .8, '#fff')}<path d="M0 172C90 116 180 142 250 150S350 122 400 136V260H0Z" fill="#E8B75E"/><path d="M0 214C120 178 260 200 400 180V260H0Z" fill="#D9694A"/>
    ${[[136, 152, 1], [312, 138, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 52L-24-28H24L30 52Z" fill="#FFFDF9"/><path d="M-29-26L0-58L29-26Z" fill="#3E5870"/><rect x="-7" y="22" width="14" height="30" rx="7" fill="#3E5870"/><g transform="translate(0 -22) rotate(24)">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M0 0V-64" stroke="#6B4A3A" stroke-width="4"/><rect x="2" y="-64" width="15" height="46" fill="#F3DDBB" stroke="#6B4A3A" stroke-width="2.5"/></g>`).join('')}<circle r="5" fill="#6B4A3A"/></g></g>`).join('')}
    ${[30, 74, 218, 262, 368].map((x, i) => `<path d="M${x} ${244 - i % 2 * 12}v18" stroke="#6E8B3D" stroke-width="4"/><circle cx="${x}" cy="${236 - i % 2 * 12}" r="13" fill="#F7C948"/><circle cx="${x}" cy="${236 - i % 2 * 12}" r="6" fill="#6B4A3A"/>`).join('')}`,
  bali: `<rect width="400" height="260" fill="#F9B9C4"/><circle cx="200" cy="112" r="44" fill="#FFE08A"/><path d="M60 190L196 84Q204 80 212 86L350 190Z" fill="#8C7BB0"/><path d="M0 176C100 150 300 150 400 176V260H0Z" fill="#A8C46A"/><path d="M0 206C100 182 300 182 400 206V260H0Z" fill="#86AB55"/><path d="M0 236C100 214 300 214 400 236V260H0Z" fill="#CBD690"/>
    ${palm(38, 214, 1)}${palm(364, 220, .9)}<path d="M178 260L190 200H210L222 260Z" fill="#EFE0C6"/><g fill="#5C4A52"><path d="M182 222V74L170 96V108H158V126H146V146H134V168H122V222Z"/><path d="M218 222V74L230 96V108H242V126H254V146H266V168H278V222Z"/></g><g fill="#F2705C"><rect x="134" y="162" width="48" height="6"/><rect x="146" y="140" width="36" height="6"/><rect x="158" y="120" width="24" height="6"/><rect x="218" y="162" width="48" height="6"/><rect x="218" y="140" width="36" height="6"/><rect x="218" y="120" width="24" height="6"/></g>`,
  atoll: `<rect width="400" height="260" fill="#C4ECF1"/><circle cx="330" cy="50" r="28" fill="#F7D154"/>${puff(96, 58, .9, '#fff')}<rect y="118" width="400" height="142" fill="#57CBCB"/><path d="M0 174C120 158 280 190 400 170V260H0Z" fill="#2FA9B8"/><path d="M0 118C24 100 70 98 100 118Z" fill="#F6DDA6"/>${palm(48, 112, .6)}
    <path d="M150 146H400" stroke="#9A6B45" stroke-width="8"/>${[164, 206, 248, 290, 332, 374].map((x) => `<path d="M${x} 146v26" stroke="#7A5234" stroke-width="5"/>`).join('')}${[[172, 0], [268, 0]].map(([x]) => `<rect x="${x + 10}" y="108" width="62" height="36" fill="#F3DDBB"/><path d="M${x} 112L${x + 41} 68L${x + 82} 112Z" fill="#B9824F"/><rect x="${x + 34}" y="118" width="16" height="26" rx="2" fill="#5C3222"/>`).join('')}
    ${fish(78, 212, 1, '#F98DCB')}${fish(136, 238, .7, '#F7C948')}${fish(318, 222, 1.1, '#FF8A4C', -1)}${fish(252, 244, .6, '#FFFDF9', -1)}`,
  plane: `<rect width="400" height="260" fill="#BFD6E6"/><circle cx="70" cy="64" r="28" fill="#F7D154"/>${puff(300, 74, 1, '#fff')}${puff(110, 140, .8, '#fff')}<path d="M0 206C80 160 170 176 230 196S350 168 400 184V260H0Z" fill="#C6D18C"/><path d="M0 232C120 200 280 220 400 214V260H0Z" fill="#DCE4B0"/><path d="M20 176C90 186 150 160 190 126" stroke="#fff" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round" fill="none"/><g transform="translate(232 104) rotate(-20)"><path d="M-46 0C-46-9-30-12 40-9C54-8 60-2 60 2C58 8 46 10-30 10C-42 10-46 6-46 0Z" fill="#FBF4E8"/><path d="M-44-2L-58-24H-46L-28-6Z M4 2L-22 34H-8L30 3Z M6-8L-10-26H0L26-8Z" fill="#E0482F"/></g>`,
};
const art = (k) => `<svg class="vj-art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ART[k] || ART.plane}</svg>`;


// ── Saving ──────────────────────────────────────────────────────
// rows: every trip_bits row, by id. p on a row means it still has to be sent: 'new', 'edit' or 'del'.
const TABLE = 'trip_bits';
let rows = new Map(), whose = null, ready = false, feed = null, queue = Promise.resolve();
const photos = new Map();   // photo row id -> the picture, '' while it's being fetched
const cacheKey = () => `us-viajes-${whose}`;
// What this phone last knew, so Viajes is there straight away and without signal.
function known() {
  const me = C.me(); if (!me || me === whose) return;
  whose = me; rows = new Map(); ready = false; feed?.unsubscribe?.(); feed = null;
  try { for (const r of JSON.parse(localStorage.getItem(cacheKey()) || '[]')) rows.set(r.id, r); } catch {}
  for (const r of rows.values()) if (r.kind === 'photo') photos.set(r.id, r.data.src);
}
function keep() {
  const all = [...rows.values()];
  try { localStorage.setItem(cacheKey(), JSON.stringify(all)); } catch { try { localStorage.setItem(cacheKey(), JSON.stringify(all.filter((r) => r.kind !== 'photo'))); } catch {} }
}
const of = (kind, trip) => [...rows.values()].filter((r) => r.kind === kind && r.p !== 'del' && (trip === undefined || r.trip === trip)).sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.id < b.id ? -1 : 1));
let last = 0;   // things added in the same moment keep their order
function put(kind, data, trip = null) {
  const r = { id: id(), kind, trip, data, author: C.me(), created_at: new Date(last = Math.max(Date.now(), last + 1)).toISOString(), p: 'new' };
  rows.set(r.id, r); keep(); send(r.id); return r;
}
function edit(key, patch) { const r = rows.get(key); if (!r) return; r.data = { ...r.data, ...patch }; r.p ||= 'edit'; keep(); send(key); }
function drop(key) { const r = rows.get(key); if (!r) return; r.p = 'del'; keep(); send(key); }
const send = (key) => { queue = queue.then(() => deliver(key)).catch(() => {}); return queue; };
async function deliver(key) {
  const r = rows.get(key); if (!r?.p || !ready) return;
  const op = r.p, was = JSON.stringify(r.data), t = C.sb().from(TABLE);
  let { error } = op === 'del' ? await t.delete().eq('id', key) : op === 'new' ? await t.insert({ id: key, kind: r.kind, trip: r.trip, data: r.data, created_at: r.created_at }) : await t.update({ data: r.data }).eq('id', key);
  if (error?.code === '23505') ({ error } = await C.sb().from(TABLE).update({ data: r.data }).eq('id', key));   // it had arrived after all
  if (error || rows.get(key) !== r) return;   // it stays marked, and goes with the next load
  if (r.p === 'del') { if (op !== 'del') return deliver(key); rows.delete(key); } else if (JSON.stringify(r.data) !== was) { r.p = 'edit'; keep(); return deliver(key); } else { delete r.p; if (r.kind === 'photo') rows.delete(key); }
  keep();
}
const picture = () => JSON.stringify([...rows.values()].map((r) => [r.id, r.data, r.p === 'del']).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
async function load() {
  known(); if (!whose) return;
  const me = whose, { data, error } = await C.sb().from(TABLE).select('id,kind,trip,data,author,created_at').neq('kind', 'photo').order('created_at', { ascending: false }).limit(1000);
  if (error || !data || whose !== me) return;
  ready = true;
  const before = picture(), next = new Map(data.map((r) => [r.id, r]));
  for (const r of rows.values()) if (r.p) next.set(r.id, r);
  rows = next; keep(); listen();
  for (const r of rows.values()) if (r.p) send(r.id);
  if (picture() !== before) C.render();
}
// Its own channel, opened only once the table is there: asking for a missing table can silence every other live update.
function listen() {
  if (feed) return;
  feed = C.sb().channel('viajes').on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, (ev) => {
    const n = ev.new?.id ? ev.new : null, key = n?.id || ev.old?.id, mine = rows.get(key);
    if (!key || mine?.p || n?.kind === 'photo') return;
    if (!n) { if (!rows.delete(key)) return; } else { if (mine && JSON.stringify(mine.data) === JSON.stringify(n.data)) return; rows.set(key, n); }
    keep(); C.render();
  });
  feed.subscribe();
}
function photoOf(key) {
  if (!key) return '';
  if (photos.has(key)) return photos.get(key);
  photos.set(key, '');
  C.sb().from(TABLE).select('id,data').eq('id', key).then(({ data }) => { const src = data?.find((r) => r.id === key)?.data?.src; if (src) { photos.set(key, src); C.render(); } else photos.delete(key); }, () => photos.delete(key));
  return '';
}
// A phone photo is several MB: a postcard only needs a small one.
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image();
  try {
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const k = Math.min(1, 1100 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    for (const q of [.74, .55, .35]) { const src = c.toDataURL('image/jpeg', q); if (src.length < 420000) return src; }
    return '';
  } finally { URL.revokeObjectURL(url); }
}

// ── What it all means ───────────────────────────────────────────
// What only this phone knows: which page of the trip is open, and what's half chosen.
const S = { sub: 'home', seg: 'days', day: null, who: 'me', paid: 'me', asked: null, pick: null, kind: null, photo: '', peek: false, album: null, place: null, dates: false, dropped: null };
const BALI = new Date('2026-12-28T08:45:00Z');   // Bali was taken off by accident just before this, so that one doesn’t count
const places = () => { const gone = new Set(of('gone').filter((r) => !(r.data.p === 'bali' && new Date(r.created_at) < BALI)).map((r) => r.data.p)); return [...SEEDS.filter((p) => !gone.has(p.id)), ...of('place').map((r) => ({ id: r.id, name: r.data.name, art: 'plane', cur: 'HK$', per: 1, say: null, ideas: ANYWHERE }))]; };
const placeBy = (k) => places().find((p) => p.id === k);
// What’s inside a place: the ideas it comes with, less any you took out, and the ones you two added.
const inside = (p) => { const out = new Set(of('noidea').filter((r) => r.data.p === p.id).map((r) => r.data.t)); return [...p.ideas.filter(([t]) => !out.has(t)).map(([t, k]) => ({ t, k })), ...of('idea').filter((r) => r.data.p === p.id).map((r) => ({ id: r.id, t: r.data.t, k: r.data.k }))]; };
const asTrip = (r) => ({ id: r.id, ...r.data, from: fromYmd(r.data.from), created_at: r.created_at });
const trips = () => of('trip').map(asTrip).sort((a, b) => a.from - b.from);
const ended = (t) => apart(t.from, Date.now()) >= t.n;
const now = () => trips().find((t) => !ended(t)) || null;   // the one you're on, or the next one
const seenKey = (t) => `us-viajes-home-${t.id}`;
const seen = (t) => { try { return !!localStorage.getItem(seenKey(t)); } catch { return true; } };
const justBack = () => trips().filter((t) => ended(t) && apart(t.from, Date.now()) - t.n < 14 && !seen(t)).at(-1) || null;
const there3 = () => { const t = now(); return t && apart(t.from, Date.now()) >= 0 ? t : null; };
const on = () => { known(); return !!whose && !!there3(); };
const T = () => (S.album && trips().find((t) => t.id === S.album)) || now() || justBack();   // the trip the page is about
const away = (t, n) => plus(t.from, n);
const dayNo = () => { const t = T(); return t ? Math.min(t.n - 1, Math.max(0, apart(t.from, Date.now()))) : 0; };
const dayOn = () => Math.min(T().n - 1, S.day ?? (on() ? dayNo() : 0));
const items = (t) => of('item', t.id).map((r) => ({ id: r.id, ...r.data }));
const ideasOf = (t) => items(t).filter((x) => x.day == null || x.day >= t.n);
const dayOf = (t, n) => items(t).filter((x) => x.day === n).sort((a, b) => (a.at || '99').localeCompare(b.at || '99'));
const packOf = (t) => of('pack', t.id).map((r) => ({ id: r.id, ...r.data }));
const cardsOf = (t) => of('card', t.id).map((r) => ({ id: r.id, by: r.author, ...r.data })).sort((a, b) => a.day - b.day);
const spendOf = (t) => of('spend', t.id).map((r) => ({ id: r.id, ...r.data }));
const kissesOf = (t) => of('kisses', t.id).reduce((n, r) => n + (r.data.n || 0), 0);
const hk = (n, t = T()) => Math.round(n * t.per);
const num = (n) => n.toLocaleString('en-US');
const money$ = (n) => num(Math.round(n * 100) / 100);
const KINDS = { eat: ['🍜', 'Hungry'], walk: ['👟', 'Let’s explore'], rest: ['🛁', 'Slow down'] };
const guess = (t) => (/\b(eat|food|lunch|dinner|breakfast|brunch|snack|drinks?|bar|caf[eé]|coffee|tea|ramen|sushi|tapas|pizza|restaurant|dessert|ice cream|market|cena|comida|desayuno)/i.test(t) ? 'eat' : /\b(nap|sleep|spa|massage|onsen|bath|pool|rest|relax|beach|siesta|bed)/i.test(t) ? 'rest' : 'walk');
const STARTERS = [['Passport', 'me'], ['Passport', 'her'], ['Comfy shoes', 'me'], ['Comfy shoes', 'her'], ['Phone charger', 'me'], ['Phone charger', 'her'], ['Plug adapter', 'both'], ['Sun cream', 'both'], ['Snacks for the plane', 'both']];
function book(p, from, n) {
  const t = put('trip', { p: p.id, name: p.name, art: p.art, cur: p.cur, per: p.per, say: p.say, from, n });
  for (const { t: name, k } of inside(p)) put('item', { t: name, k, day: null, at: '', done: false }, t.id);
  for (const [name, w] of STARTERS) put('pack', { t: name, who: w === 'both' ? 'both' : uidOf(w), inn: false }, t.id);
  S.asked = null; S.place = null; S.day = null; S.seg = 'days'; S.album = null;
  tellHer(`We’re going to ${p.name}! ${short(fromYmd(from))} to ${short(plus(fromYmd(from), n - 1))} ✈️`);
}
// The other phone hears about it as a little note, but only once it could see the same thing.
const tellHer = (msg) => { if (ready) C.tell(msg.slice(0, 200)); };

// ── Bits ────────────────────────────────────────────────────────
const uidOf = (w) => (w === 'me' ? C.me() : C.her());
const her = () => C.esc(C.name(C.her()));
const side = (u) => (u === 'both' ? 'both' : u === C.me() ? 'me' : 'her');
const face = (u, m) => C.mini(u, m);
const btn = (a, label, cls = '', data = '') => `<button type="button" class="btn ${cls}" data-vj="${a}" ${data}>${label}</button>`;
const rid = (a, key, label) => `<button type="button" class="x vj-x" data-vj="${a}" data-id="${key}" aria-label="${C.esc(label)}">${C.icon('close')}</button>`;
const chip = (key, value, min) => C.dateChip(key, min ? `min="${min}"` : '', value);
const seg = (a, opts, cur, name) => `<div class="pop-kind vj-seg" role="radiogroup" aria-label="${name}">${Object.entries(opts).map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === cur}" class="${k === cur ? 'on' : ''}" data-vj="${a}" data-k="${k}">${l}</button>`).join('')}</div>`;
const add = (f, ph, extra = '') => `<form class="vj-add ${extra ? 'has-x' : ''}" data-vjf="${f}"><input name="t" data-keep="vj-${f}" placeholder="${ph}" maxlength="60" autocomplete="off" enterkeyhint="done" required aria-label="${ph.replace('+ ', '')}">${extra}<button class="btn dark small">Add</button></form>`;
const duo = (m1, m2) => `<span class="vj-duo" aria-hidden="true"><span>${C.char(C.me(), m1)}</span><span>${C.char(C.her(), m2)}</span></span>`;
const stamp = (t, i = 0, tap = true) => `<${tap ? `button data-vj="album" data-id="${t.id}" aria-label="Open ${C.esc(t.name)}"` : 'span'} class="vj-stamp" style="--t:${[-7, 5, -3][i % 3]}deg"><b>${C.esc(t.name)}</b><small>${t.from.toLocaleDateString([], { month: 'short', year: 'numeric' })}</small></${tap ? 'button' : 'span'}>`;
const passport = () => { const l = trips().filter(ended); return `<section class="vj-pass"><h2>Nuestro pasaporte</h2><div>${l.map((t, i) => stamp(t, i)).join('')}${Array.from({ length: Math.max(1, 3 - l.length) }, () => '<span class="vj-stamp none">?</span>').join('')}</div><p>${l.length ? 'Every trip leaves a stamp here. Tap one to look back.' : 'No stamps yet. The first trip fills one in.'}</p></section>`; };
const when = (f, a, b, label) => `<form class="vj-when" data-vjf="${f}"><label>From ${chip('vj-from', a)}</label><label>To ${chip('vj-to', b)}</label><button class="btn dark">${label}</button></form>`;

// ── 1. Dreaming: the list ───────────────────────────────────────
function dream() {
  const all = places();
  const f = ymd(plus(midnight(), 14)), t = ymd(plus(midnight(), 19));
  return `${C.topbar(true)}${C.headline('¿A dónde vamos?')}
  <div class="vj-cols">
    <section class="vj-both"><h2>Nuestra lista</h2>
      ${all.map((x) => `<div class="vj-row ${S.asked === x.id ? 'open' : ''}"><button type="button" class="vj-open" data-vj="place" data-id="${x.id}" aria-label="Open ${C.esc(x.name)}">${art(x.art)}<span><b>${C.esc(x.name)}</b><small>${many(inside(x).length)}</small></span></button>${S.asked === x.id ? btn('choose', 'Not yet', 'small ghost', 'data-id=""') : btn('choose', 'Let’s go', 'small dark', `data-id="${x.id}"`)}
        ${S.asked === x.id ? when('when', f, t, '¡Vámonos!') : ''}</div>`).join('') || '<p class="vj-none">Nowhere yet. Add the first place you’d go together.</p>'}
      ${add('place', '+ Add a place')}
    </section>
    ${passport()}
  </div>`;
}

const many = (n) => (n ? `${n} ${n === 1 ? 'idea' : 'ideas'}` : 'No ideas yet');
// Tapping a place opens it: what to do there, when to go, how to say it. Its ideas go into the plan once you pick dates.
function hoursFrom(tz) {
  const at = (z) => new Date(new Date().toLocaleString('en-US', { timeZone: z })), h = Math.round((at(tz) - at('Asia/Hong_Kong')) / 1800000) / 2;
  return h ? `${Math.abs(h)} ${Math.abs(h) === 1 ? 'hour' : 'hours'} ${h < 0 ? 'behind' : 'ahead of'} Hong Kong` : 'Same time as Hong Kong';
}
function placePage(p) {
  const l = inside(p), open = S.asked === p.id;
  return `${C.topbar(true)}<button type="button" class="vj-backto" data-vj="shut">${C.icon('back')}Nuestra lista</button>
  <div class="vj-place"><div class="vj-side">
    <header class="vj-hero">${art(p.art)}<div><h1 class="vj-mark">${C.esc(p.name)}</h1></div>${duo('excited', 'happy')}</header>
    <section class="vj-box vj-go">${open ? `<h2>When?</h2>${when('when', ymd(plus(midnight(), 14)), ymd(plus(midnight(), 19)), '¡Vámonos!')}${btn('choose', 'Not yet', 'ghost', 'data-id=""')}` : btn('choose', 'Let’s go', 'dark', `data-id="${p.id}"`)}</section>
    ${p.best ? `<section class="vj-facts two"><div><small>Best time to go</small><b>${p.best}</b></div><div><small>There now</small><b data-tz="${p.tz}">${clock(p.tz)}</b><small>${hoursFrom(p.tz)}</small></div></section>` : ''}
  </div><div class="vj-side">
    <section class="vj-box"><h2>What we’d do there</h2>
      ${l.map((x) => `<div class="vj-item"><span class="vj-em" aria-hidden="true">${KINDS[x.k][0]}</span><b>${C.esc(x.t)}</b>${x.id ? rid('bin', x.id, `Delete ${x.t}`) : `<button type="button" class="x vj-x" data-vj="noidea" data-p="${p.id}" data-t="${C.esc(x.t)}" aria-label="Delete ${C.esc(x.t)}">${C.icon('close')}</button>`}</div>`).join('') || '<p class="vj-none">Nothing yet. What would you do first?</p>'}
      ${add('wish', '+ Add an idea')}
      <p class="vj-hint">These go into the plan when you pick dates.</p>
    </section>
    ${phrase(p)}
  </div></div>
  <p class="vj-links"><button class="link" data-vj="unplace" data-id="${p.id}">Take ${C.esc(p.name)} off the list</button></p>`;
}
const phrase = (t) => (t.say ? `<section class="vj-phrase"><small>Say it like a local</small><b>${C.esc(t.say[0])}</b><span>${C.esc(t.say[1])}, “${C.esc(t.say[2])}”</span></section>` : '');

// ── 2. Planning ─────────────────────────────────────────────────
function daysBox(title = '') {
  const t = T(), n = dayOn(), d = dayOf(t, n), today = on() ? dayNo() : -1, ideas = ideasOf(t);
  return `<section class="vj-box">${title}
    <div class="vj-days" role="tablist">${Array.from({ length: t.n }, (_, i) => `<button role="tab" aria-selected="${i === n}" class="${i === n ? 'on' : ''} ${i === today ? 'now' : ''}" data-vj="day" data-n="${i}"><b class="vj-mark">${i + 1}</b><small>${away(t, i).toLocaleDateString([], { weekday: 'short' })}</small></button>`).join('')}</div>
    <h3>${away(t, n).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
    ${d.length ? d.map(item).join('') : '<p class="vj-none">Nothing planned. That’s allowed.</p>'}
    ${add('item', '+ Add a plan', '<span class="vj-at"><input name="at" type="time" data-keep="vj-at" aria-label="Time, if you know it"></span>')}
    <h3>Ideas for the trip</h3>${ideas.length ? `<p class="vj-hint">Tap one to put it on day ${n + 1}.</p>` : ''}
    <div class="vj-ideas">${ideas.map((x) => `<span><button data-vj="use" data-id="${x.id}">${KINDS[x.k][0]} ${C.esc(x.t)}</button>${rid('bin', x.id, `Delete ${x.t}`)}</span>`).join('') || '<span class="vj-hint">All used up.</span>'}</div>
    ${add('idea', '+ Add an idea')}
  </section>`;
}
const item = (x) => `<div class="vj-item ${x.done ? 'done' : ''}">${on() ? `<button class="check" data-vj="tick" data-id="${x.id}" aria-pressed="${!!x.done}" aria-label="${C.esc(x.t)}, done">${x.done ? C.icon('check') : ''}</button>` : `<button class="vj-kind" data-vj="kind" data-id="${x.id}" aria-label="${KINDS[x.k][1]}. Tap to change">${KINDS[x.k][0]}</button>`}<b>${C.esc(x.t)}</b><small>${C.esc(x.at || '')}</small>${rid('off', x.id, `Move ${x.t} back to ideas`)}</div>`;
function caseBox(title = '') {
  const l = packOf(T()), inn = l.filter((x) => x.inn), out = l.filter((x) => !x.inn), all = l.length && !out.length;
  return `<section class="vj-box">${title}
    <div class="vj-case ${all ? 'shut' : ''}"><i class="vj-handle"></i><div class="vj-lid">${all ? `<b class="vj-mark">¡Lista!</b>${duo('excited', 'happy')}` : ''}</div>
      <div class="vj-in">${inn.map((x, i) => `<button class="w-${side(x.who)} ${x.id === S.dropped ? 'drop' : ''}" style="--t:${[-3, 2, -1, 3][i % 4]}deg" data-vj="pack" data-id="${x.id}" aria-label="Take ${C.esc(x.t)} out">${C.esc(x.t)}</button>`).join('')}</div></div>
    <p class="vj-hint">${all ? 'Everything’s in. Tap something to take it back out.' : `${inn.length} of ${l.length} packed. Tap to drop things in.`}</p>
    ${seg('who', { me: 'You', her: her(), both: 'Los dos' }, S.who, 'Whose things')}
    <div class="vj-out">${out.filter((x) => side(x.who) === S.who).map((x) => `<span class="w-${side(x.who)}"><button data-vj="pack" data-id="${x.id}">${C.esc(x.t)}</button>${rid('bin', x.id, `Delete ${x.t}`)}</span>`).join('') || '<span class="vj-hint">All packed.</span>'}</div>
    ${add('pack', '+ Something to pack')}
  </section>`;
}
const papersBox = (title = '') => { const l = of('paper', T().id); return `<section class="vj-box">${title}
    ${l.map((r) => `<div class="vj-paper"><b>${C.esc(r.data.t)}</b>${r.data.code ? `<code>${C.esc(r.data.code)}</code>` : ''}${rid('paperoff', r.id, `Delete ${r.data.t}`)}</div>`).join('') || '<p class="vj-hint">Flights, hotel, tickets: keep the booking codes here, so you both have them.</p>'}
    <form class="vj-add two" data-vjf="paper"><input name="t" data-keep="vj-paper" placeholder="+ Flight, hotel, dinner…" maxlength="60" autocomplete="off" required aria-label="Booking"><input name="code" data-keep="vj-code" placeholder="Code" maxlength="20" autocomplete="off" aria-label="Booking code"><button class="btn dark small">Add</button></form>
  </section>`; };
function planning() {
  const t = T(), n = apart(Date.now(), t.from), pad = C.pad(), h = (x) => (pad ? `<h2>${x}</h2>` : ''), box = { days: daysBox, pack: caseBox, papers: papersBox };
  return `${C.topbar(true)}<div class="vj-plan">
  <header class="vj-hero">${art(t.art)}<div><h1 class="vj-mark">${C.esc(t.name)}</h1><p>${short(t.from)} to ${short(away(t, t.n - 1))}</p></div><span class="vj-left"><b class="vj-mark">${n}</b>${n === 1 ? 'day' : 'days'}</span>${duo(n < 4 ? 'excited' : 'happy', 'happy')}</header>
  ${pad ? `<div class="vj-three">${daysBox(h('Los días'))}${caseBox(h('La maleta'))}${papersBox(h('Los papeles'))}</div>`
    : `${seg('seg', { days: 'Días', pack: 'Maleta', papers: 'Papeles' }, S.seg, 'Part of the plan')}${box[S.seg]()}`}</div>
  ${S.dates ? `<section class="vj-box vj-dates"><h2>New dates</h2>${when('dates', ymd(t.from), ymd(away(t, t.n - 1)), 'Save')}</section>` : ''}
  <p class="vj-links"><button class="link" data-vj="dates">${S.dates ? 'Keep these dates' : 'Change the dates'}</button><button class="link" data-vj="cancel">Cancel this trip</button></p>`;
}

// ── 3. There: the app changes ───────────────────────────────────
const clock = (tz) => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz });
const camera = '<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M52 138Q100 176 148 138" stroke="#2B2724" stroke-width="5" fill="none"/><rect x="76" y="156" width="48" height="33" rx="7" fill="#2B2724"/><rect x="90" y="150" width="18" height="9" rx="3" fill="#2B2724"/><circle cx="100" cy="172" r="11" fill="#8FA8BE"/><circle cx="100" cy="172" r="5" fill="#fff"/></svg>';
const hat = '<svg viewBox="0 0 200 200" aria-hidden="true"><g transform="rotate(-6 104 86)"><path d="M66 88C66 42 144 42 144 88Z" fill="#F3D38B"/><path d="M65 76C90 84 120 84 145 76L145 88H65Z" fill="#E0482F"/><ellipse cx="105" cy="90" rx="78" ry="12" fill="#EBC473"/></g></svg>';
const photo = (c) => { const src = photoOf(c.ph); return src ? `<img src="${C.esc(src)}" alt="Photo of day ${c.day + 1}">` : art(c.art); };
const postcard = (c, i = 0) => `<figure class="vj-post" style="--t:${[-2.5, 2, -1, 2.5][i % 4]}deg">${photo(c)}<figcaption><b class="vj-mark">${C.esc(c.t)}</b><span>${face(c.by, 'happy')}Day ${c.day + 1}</span></figcaption>${c.by === C.me() ? rid('cardoff', c.id, 'Delete this postcard') : ''}</figure>`;
function there() {
  const t = T(), n = dayNo(), d = dayOf(t, n), me = 'happy', top = C.topbar();
  if (S.sub === 'plan') return `${top}${C.headline('El plan')}${C.pad() ? `<div class="vj-three two">${daysBox()}${papersBox('<h2>Los papeles</h2>')}</div>` : `${daysBox()}${papersBox('<h2>Los papeles</h2>')}`}`;
  if (S.sub === 'post') return `${top}${C.headline('Postales')}${postalPage(t, n)}`;
  if (S.sub === 'money') return `${top}${C.headline('La cuenta')}${money(t)}`;
  const pick = S.pick && ideasOf(t).find((x) => x.id === S.pick), mine = cardsOf(t).find((c) => c.day === n);
  const h = new Date().getHours(), hi = h < 5 || h >= 20 ? 'Buenas noches' : h < 12 ? 'Buenos días' : 'Buenas tardes';
  return `${top}<h1 class="hl vj-hi">${hi} desde ${C.esc(t.name)}</h1>
  <div class="vj-home">
    <section class="panel vj-scene"><div class="vj-stage">${art(t.art)}<span class="vj-day"><b class="vj-mark">${n + 1}</b>Día ${n + 1} de ${t.n}</span>
      <span class="vj-us"><span class="a">${C.char(C.me(), me)}${C.kind(C.me()) === 'arch' ? camera : hat}</span><span class="b">${C.char(C.her(), me)}${C.kind(C.her()) === 'arch' ? camera : hat}</span></span></div>
      <div class="tiles tiles-2"><button data-vj="kiss" class="vj-kiss">${C.icon('heart')}<span>Besito de verdad</span><small>${kissesOf(t)} this trip</small></button>
        <button data-vj="sub" data-k="post" class="vj-pc">${mine ? `<span class="vj-thumb">${photo(mine)}</span>` : C.icon('mail')}<span>${mine ? 'Today’s postcard' : 'Make today’s postcard'}</span></button></div>
    </section>
    <section class="vj-box vj-what"><h2>¿Y ahora qué?</h2>
      ${pick ? `<div class="vj-pick" role="status"><span>${KINDS[pick.k][0]}</span><b>${C.esc(pick.t)}</b></div><div class="vj-vote">${btn('again', 'Another', 'white small')}${btn('go', 'Let’s do it', 'dark small')}</div>` : `<div class="vj-kinds">${Object.entries(KINDS).map(([k, [e, l]]) => `<button data-vj="what" data-k="${k}"><span>${e}</span>${l}</button>`).join('')}</div>`}
    </section>
    <section class="vj-box vj-today"><h2>Hoy</h2>${d.length ? d.map(item).join('') : '<p class="vj-none">Nothing planned. Ask “¿Y ahora qué?”.</p>'}${d.length && d.every((x) => x.done) ? '<p class="vj-hint">All done. The rest of today is yours.</p>' : ''}</section>
    <section class="vj-facts"><div><small>Here</small><b>${clock()}</b></div><div><small>Hong Kong</small><b>${clock('Asia/Hong_Kong')}</b></div><button data-vj="sub" data-k="money"><small>Spent</small><b>HK$${num(hk(spendOf(t).reduce((a, x) => a + x.n, 0)))}</b></button></section>
    ${phrase(t)}
    <button class="link vj-undo" data-vj="us">Show our normal Home</button>
  </div>`;
}
function postalPage(t, n) {
  const l = cardsOf(t), mine = l.some((c) => c.day === n);
  return `<div class="vj-posts-page">${mine ? '' : `<form class="vj-box vj-make" data-vjf="post"><label class="vj-photo">${S.photo ? `<img src="${S.photo}" alt="Your photo">` : `${art(t.art)}<span class="btn white small">${C.icon('plus')}Add a photo</span>`}<input type="file" accept="image/*" data-vjphoto aria-label="Add a photo"></label>
    <div class="vj-add"><input name="t" data-keep="vj-post" placeholder="One line about today" maxlength="60" autocomplete="off" enterkeyhint="send" required aria-label="One line about today"><button class="btn dark small">Send</button></div></form>`}
    ${l.length ? `<div class="vj-posts">${l.reverse().map(postcard).join('')}</div>` : ''}<p class="vj-hint">One postcard a day. They all end up in your passport when you’re home.</p></div>`;
}
const unit = (t) => (t.per < .01 ? 10000 : t.per < .2 ? 100 : 1);   // 100 ¥, 10,000 Rp
function money(t) {
  const l = spendOf(t), sum = (w) => l.filter((x) => side(x.by) === w).reduce((a, x) => a + x.n, 0), diff = hk((sum('me') - sum('her')) / 2, t), u = unit(t);
  return `<div class="vj-money"><form class="vj-box" data-vjf="spend"><div class="vj-amt"><label><span>${C.esc(t.cur)}</span><input name="n" data-keep="vj-n" data-vjamt inputmode="decimal" placeholder="0" maxlength="11" autocomplete="off" required aria-label="Amount in ${C.esc(t.cur)}"></label><output>HK$0</output></div>
    <input class="vj-what-for" name="t" data-keep="vj-for" placeholder="What was it?" maxlength="40" autocomplete="off" required aria-label="What was it?">
    <div class="vj-vote">${seg('paid', { me: 'You paid', her: `${her()} paid` }, S.paid, 'Who paid')}<button class="btn dark small">Add</button></div>
    <p class="vj-rate">${num(u)} <input data-vjrate="cur" value="${C.esc(t.cur)}" maxlength="4" autocomplete="off" aria-label="Money there"> = HK$ <input data-vjrate="per" value="${+(t.per * u).toPrecision(4)}" inputmode="decimal" maxlength="8" autocomplete="off" aria-label="What it’s worth in HK$"></p></form>
    <section class="vj-box"><h2>${diff === 0 ? 'You’re even' : diff > 0 ? `${her()} owes you HK$${num(diff)}` : `You owe ${her()} HK$${num(-diff)}`}</h2>
    ${l.reverse().map((x) => `<div class="vj-item">${face(x.by, 'happy')}<b>${C.esc(x.t)}</b><small>${C.esc(t.cur)}${money$(x.n)}<br>HK$${num(hk(x.n, t))}</small>${rid('spendoff', x.id, `Delete ${x.t}`)}</div>`).join('')}
    <p class="vj-hint">Split in half. The rate is a rough one: tap it to put in today’s.</p></section></div>`;
}
const DOCK = [['home', 'home', 'Today'], ['plan', 'calendar', 'Plan'], ['post', 'mail', 'Postcards'], ['money', 'receipt', 'La cuenta']];
const nav = () => `<nav class="nav vj-nav">${DOCK.map(([k, i, l]) => `<button class="nav-b ${S.sub === k && ['diary', 'viajes'].includes(C.tab()) ? 'on' : ''}" data-vj="sub" data-k="${k}">${C.icon(i)}<span>${l}</span></button>`).join('')}</nav>`;

// ── 4. Home again ───────────────────────────────────────────────
function album() {
  const t = T(), done = items(t).filter((x) => x.done).length, l = spendOf(t), spent = hk(l.reduce((a, x) => a + x.n, 0), t), k = kissesOf(t);
  return `${C.topbar(true)}<div class="vj-sum">
  <header class="vj-hero">${art(t.art)}<div><h1 class="vj-mark">${C.esc(t.name)}</h1><p>${short(t.from)} to ${short(away(t, t.n - 1))}</p></div>${stamp(t, 0, false)}${duo('loved', 'loved')}</header>
  <div class="vj-tally"><div><b>${k}</b><small>${k === 1 ? 'besito' : 'besitos'} de verdad</small></div><div><b>${done}</b><small>${done === 1 ? 'thing' : 'things'} we did</small></div><div><b>HK$${num(spent)}</b><small>on the bill</small></div></div></div>
  ${spent && !t.billed ? btn('bill', `${C.icon('receipt')}Print it as one bill in Our dates`, 'dark vj-bill') : ''}
  <div class="vj-posts">${cardsOf(t).map(postcard).join('')}</div>
  <div class="vj-cols two">${passport()}<section class="vj-pass vj-next"><h2>¿Y la próxima?</h2>${duo('excited', 'happy')}${btn('next', now() ? `Back to ${C.esc(now().name)}` : 'Dream up another one', 'dark')}</section></div>`;
}

// ── The way in from Home, and the trip as a countdown ───────────
function tile() {
  known();
  const live = there3(), t = now(), back = !t && justBack(), n = places().length, l = t ? packOf(t) : [];
  return `<button class="go vj-tile" ${live ? 'data-vj="back"' : 'data-action="go" data-go="viajes"'}><span class="go-ic">${C.icon('mail')}</span><span class="vj-mini">${art((t || back)?.art || 'plane')}</span><span class="vj-tt"><span class="go-t">${t ? C.esc(t.name) : 'Viajes'}</span><span class="go-n">${live ? 'You’re there now' : t ? `${l.filter((x) => x.inn).length} of ${l.length} packed` : back ? `${C.esc(back.name)} is in your passport` : `${n} ${n === 1 ? 'place' : 'places'} on our list`}</span></span></button>`;
}
const cds = () => { known(); const t = now(); return t && !there3() ? [{ id: t.id, trip: true, title: t.name, date: ymd(t.from), created_at: t.created_at }] : []; };
const page = () => { known(); if (S.album && T()?.id === S.album) return album(); return there3() ? there() : now() ? planning() : justBack() ? album() : placeBy(S.place) ? placePage(placeBy(S.place)) : dream(); };

// ── Doing things ────────────────────────────────────────────────
const luck = (list) => list[Math.floor(Math.random() * list.length)];
const show = (sel, block) => { C.render(); document.querySelector(sel)?.scrollIntoView({ block, behavior: 'smooth' }); return true; };
const sure = (msg, f) => { if (confirm(msg)) f(); };
const ACT = {
  choose: (d) => { S.asked = d.id || null; return show('.vj-row.open, .vj-go', 'center'); },
  place: (d) => { S.place = d.id; S.asked = null; S.from = scrollY; C.render(); scrollTo(0, 0); return true; }, shut: () => { S.place = S.asked = null; C.render(); scrollTo(0, S.from || 0); return true; },
  noidea: (d) => { put('noidea', { p: d.p, t: d.t }); },
  unplace: (d) => { const p = placeBy(d.id); if (p) sure(`Take ${p.name} off the list?`, () => { S.place = S.asked = null; if (rows.has(p.id)) { of('idea').concat(of('noidea')).filter((r) => r.data.p === p.id).forEach((r) => drop(r.id)); drop(p.id); } else put('gone', { p: p.id }); scrollTo(0, 0); }); },
  seg: (d) => { S.seg = d.k; }, who: (d) => { S.who = d.k; }, day: (d) => { S.day = +d.n; }, paid: (d) => { S.paid = d.k; }, dates: () => { S.dates = !S.dates; if (S.dates) return show('.vj-dates', 'center'); },
  use: (d) => edit(d.id, { day: dayOn() }), off: (d) => edit(d.id, { day: null, at: '', done: false }), bin: (d) => drop(d.id),
  kind: (d) => { const ks = Object.keys(KINDS), k = rows.get(d.id)?.data.k; edit(d.id, { k: ks[(ks.indexOf(k) + 1) % ks.length] }); },
  tick: (d) => edit(d.id, { done: !rows.get(d.id)?.data.done }),
  pack: (d) => { const inn = !rows.get(d.id)?.data.inn; edit(d.id, { inn }); S.dropped = inn ? d.id : null; },
  paperoff: (d) => sure(`Delete “${rows.get(d.id)?.data.t}”?`, () => drop(d.id)), spendoff: (d) => sure(`Delete “${rows.get(d.id)?.data.t}”?`, () => drop(d.id)),
  cardoff: (d) => sure('Delete this postcard?', () => { const ph = rows.get(d.id)?.data.ph; drop(d.id); if (ph) forget(ph); }),
  sub: (d) => { S.sub = d.k; S.day = null; S.pick = null; if (C.tab() !== 'diary') C.go('diary'); else { C.render(); scrollTo(0, 0); } return true; },
  kiss: () => { const t = T(), r = of('kisses', t.id).find((x) => x.author === C.me()); if (r) edit(r.id, { n: r.data.n + 1 }); else put('kisses', { n: 1 }, t.id); navigator.vibrate?.(12); C.render(); const el = document.querySelector('.vj-us'); if (el) C.hearts(el); return true; },
  what: (d) => { S.kind = d.k; const l = ideasOf(T()).filter((x) => x.k === d.k); if (l.length) S.pick = luck(l).id; else C.flash('No ideas left for that. Add some in Plan 💡'); },
  again: () => { const l = ideasOf(T()).filter((x) => x.k === S.kind && x.id !== S.pick); if (l.length) S.pick = luck(l).id; else C.flash('That’s the only one left 🤷'); },
  go: () => { edit(S.pick, { day: dayNo() }); S.pick = null; },
  us: () => { S.peek = true; C.go('diary'); return true; }, back: () => { S.peek = false; S.sub = 'home'; S.album = null; C.go('diary'); return true; },
  cancel: () => { const t = T(); sure(`Cancel ${t.name}? Its plan, suitcase and papers go too, for both of you.`, () => { for (const r of [...rows.values()]) if (r.trip === t.id || r.id === t.id) drop(r.id); S.dates = false; scrollTo(0, 0); }); },
  album: (d) => { S.album = d.id; C.go('viajes'); return true; },
  next: () => { const t = T(); try { localStorage.setItem(seenKey(t), '1'); } catch {} S.album = null; C.go('viajes'); return true; },
  bill: () => { const t = T(), l = spendOf(t); if (S.billing) return; S.billing = true;
    const lines = [C.me(), C.her()].map((by) => ({ by, cents: Math.round(l.filter((x) => x.by === by).reduce((a, x) => a + x.n, 0) * t.per * 100) })).filter((x) => x.cents);
    C.bill(t.name, lines, ymd(t.from)).then((ok) => { S.billing = false; if (ok) { edit(t.id, { billed: true }); C.go('plans/bills'); } }); return true; },
};
const forget = (key) => { photos.delete(key); if (rows.has(key)) return drop(key); if (ready) C.sb().from(TABLE).delete().eq('id', key).then(() => {}, () => {}); };
function dates(f) {
  const [a, b] = [...f.querySelectorAll('input[type=date]')].map((i) => i.value); if (!a || !b) return null;
  if (b < a) return void C.flash('You’d be home before you left 🙃');
  if (b < ymd(midnight())) return void C.flash('That’s already been. Pick days to come 📅');
  const n = apart(fromYmd(a), fromYmd(b)) + 1; if (n > 60) return void C.flash('Up to 60 days, please 🧳');
  return { from: a, n };
}
const FORM = {
  // Typing one of the places the list came with, after taking it off, brings that one back with all that’s in it.
  place: ({ t }) => { const s = SEEDS.find((p) => p.name.toLowerCase() === t.toLowerCase()), off = s && !placeBy(s.id) && of('gone').filter((r) => r.data.p === s.id); if (off?.length) off.forEach((r) => drop(r.id)); else put('place', { name: t.slice(0, 40) }); C.flash('On our list ✈️'); },
  wish: ({ t }) => { put('idea', { p: S.place, t, k: guess(t) }); },
  when: ({ f }) => { const d = dates(f), p = placeBy(S.asked); if (!d || !p) return true; book(p, d.from, d.n); scrollTo(0, 0); },
  dates: ({ f }) => { const d = dates(f); if (!d) return true; edit(T().id, d); S.dates = false; S.day = null; scrollTo(0, 0); },
  item: ({ t, at }) => { put('item', { t, k: guess(t), day: dayOn(), at: at || '', done: false }, T().id); }, idea: ({ t }) => { put('item', { t, k: guess(t), day: null, at: '', done: false }, T().id); },
  pack: ({ t }) => { put('pack', { t, who: S.who === 'both' ? 'both' : uidOf(S.who), inn: false }, T().id); }, paper: ({ t, code }) => { put('paper', { t, code: (code || '').trim() }, T().id); },
  post: ({ t }) => { const trip = T(); let ph = null; if (S.photo) { const r = put('photo', { src: S.photo }, trip.id); photos.set(r.id, S.photo); ph = r.id; } put('card', { day: dayNo(), t, art: trip.art, ph }, trip.id); S.photo = ''; tellHer(`Postcard from ${trip.name} 💌 ${t}`); },
  spend: ({ t, n }) => { const v = parseFloat(n.replace(/,/g, '')); if (!(v > 0)) { C.flash('How much was it? 💸'); return true; } put('spend', { t, n: v, by: uidOf(S.paid) }, T().id); },
};
let today = '';
function setup(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => { const el = e.target.closest?.('[data-vj]'); if (!el) return; e.stopPropagation(); if (ACT[el.dataset.vj]?.(el.dataset, el) !== true) C.render(); }, true);
  document.addEventListener('submit', (e) => { const f = e.target.closest?.('[data-vjf]'); if (!f) return; e.preventDefault(); e.stopPropagation(); const d = Object.fromEntries(new FormData(f)), kind = f.dataset.vjf;
    if (typeof d.t === 'string' && !(d.t = d.t.trim())) return;
    const vals = [...f.querySelectorAll('[data-keep]')].map((i) => [i, i.value]); if (kind !== 'when' && kind !== 'dates') vals.forEach(([i]) => { i.value = ''; });
    if (FORM[kind]({ ...d, f }) === true) { vals.forEach(([i, v]) => { i.value = v; }); return; } document.activeElement?.blur(); C.render(); }, true);
  document.addEventListener('input', (e) => { if (e.target.matches?.('[data-vjamt]')) amt(e.target); if (e.target.name === 'at') atSet(); }, true);
  document.addEventListener('change', async (e) => {
    const el = e.target, k = el.dataset?.vjrate;
    if (k) { const t = T(), v = parseFloat(el.value.replace(/,/g, '')); if (k === 'cur' ? el.value.trim() : v > 0) edit(t.id, k === 'cur' ? { cur: el.value.trim() } : { per: v / unit(t) }); return C.render(); }
    const f = el.matches?.('[data-vjphoto]') && el.files[0]; if (!f) return;
    const src = await shrink(f).catch(() => ''); if (src) { S.photo = src; C.render(); } else C.flash('That photo didn’t open. Try another? 😕');
  }, true);
  today = ymd(midnight());
  setInterval(() => { if (document.hidden || !C.me()) return; const d = ymd(midnight()); if (d !== today) { today = d; return C.render(); }
    document.querySelectorAll('[data-tz]').forEach((b) => { b.textContent = clock(b.dataset.tz); });
    document.querySelectorAll('.vj-home .vj-facts b').forEach((b, i) => { if (i < 2) b.textContent = clock(i ? 'Asia/Hong_Kong' : undefined); }); }, 20000);
}
const amt = (i) => { const o = i.closest('.vj-amt').querySelector('output'); o.textContent = `HK$${num(hk(parseFloat(i.value.replace(/,/g, '')) || 0))}`; };
// iPhone shows an empty time box as nothing at all, so it says Time until there is one.
const atSet = () => document.querySelectorAll('.vj-at').forEach((l) => l.classList.toggle('set', !!l.firstElementChild.value));
// After every redraw: the whole app wears the trip's colours while you're away, and the phone's status bar has to be told.
function mount() {
  const live = !!C.me() && on() && !S.peek, root = document.documentElement;
  if (root.hasAttribute('data-trip') !== live) { root.toggleAttribute('data-trip', live); C.paint(); }
  if (C.tab() !== 'viajes') S.album = S.place = null;
  const i = document.querySelector('[data-vjamt]'); if (i) amt(i);
  const day = document.querySelector('.vj-days .on'), strip = day?.parentElement; if (day) strip.scrollLeft = day.offsetLeft - strip.offsetLeft - (strip.clientWidth - day.offsetWidth) / 2;
  atSet(); S.dropped = null;
}
const peekBar = () => (on() && S.peek ? `<button class="vj-peek" data-vj="back">${duo('happy', 'happy')}<b>You’re in ${C.esc(there3().name)}</b><span>Back to the trip</span></button>` : '');
export const vj = { setup, load, mount, page, tile, nav, cds, home: there, on: () => on() && !S.peek, peekBar };
