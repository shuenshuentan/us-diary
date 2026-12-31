// Nuestro 2026: a swipe-through recap of the year, starring the two of you.
// mountRecap(root, data) draws it. Everything it says comes from `data`, so the app can pass in what it has saved.
import { character } from './characters.js';

const INK = '#1E1E1E';
const HEART = 'M0 12C-8 6-13 1-13-5-13-10-9-13-6-13-3-13-1-11 0-9 1-11 3-13 6-13 9-13 13-10 13-5 13 1 8 6 0 12Z';
const NAMES = { arch: 'Shuen', cloud: 'Claudia' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const day = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
const niceDay = (key) => day(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── the two of you, inside a scene ──
const inner = (kind, mood) => character(kind, mood).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
export const who = (kind, mood, x, s, extra = '', lift = 0) =>
  `<g transform="translate(${x} ${440 - 200 * s - lift}) scale(${s})"><g class="who who-${kind}" data-who="${kind}"><g class="face">${inner(kind, mood)}</g>${extra}</g></g>`;
export const setMood = (root, kind, mood) => { const f = root.querySelector(`[data-who="${kind}"] .face`); if (f && f.dataset.m !== mood) { f.dataset.m = mood; f.innerHTML = inner(kind, mood); } };
export const nudge = (el, cls, ms) => { if (!el) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

const hat = (x, y, a, c, d) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-25 5C-15-19-8-39-1-61 9-41 19-18 26 4 10 11-10 12-25 5Z" fill="${c}"/>
  <path d="M-19-11C-7-5 9-6 20-13M-11-32C-4-28 6-29 11-34" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-1-61l-9-11M-1-61l1-15M-1-61l11-9" stroke="#FFFBF5" stroke-width="5" stroke-linecap="round"/></g>`;
const CONF = ['#F98DCB', '#8E9C4C', '#E0482F', '#8FA8BE', '#FFFBF5', '#C3A8EE'];
// Confetti falls straight down from the top of the picture to h. Each piece gets its own column in a shuffled order, and
// its own height and speed, so no lines show up between them.
const confetti = (n, h = 450) => {
  let q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
  const mix = () => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let i = 0; i < 9; i++) rnd();
  const cols = mix(), rows = mix();
  return `<g class="conf">${Array.from({ length: n }, (_, i) => {
    const x = (cols[i] + rnd()) / n * 440 - 20, at = (rows[i] + rnd()) / n, t = (h / 440 + .35) * (5 + 2.5 * rnd());
    return `<g transform="translate(${x.toFixed(1)} 0)"><g class="drop" style="--h:${h}px;transform:translateY(${(at * h).toFixed(1)}px);animation-duration:${t.toFixed(2)}s;animation-delay:${(-at * t).toFixed(2)}s"><path class="bit" style="animation-delay:${(-3 * rnd()).toFixed(2)}s" d="${['M-5-3 5-5 6 3-4 5Z', 'M-4 0a4.5 4.5 0 1 0 9 .5 4.5 4.5 0 1 0-9-.5Z', 'M-7 2C-3-5 2 6 7-2L8 2C3 9-3-1-6 6Z'][i % 3]}" fill="${CONF[i % CONF.length]}"/></g></g>`;
  }).join('')}</g>`;
};

// ── little drawings for the photos: the first word that fits the date's title wins ──
const moonHill = (sky, orb, hill, hill2) => `<rect width="170" height="150" fill="${sky}"/><path d="M118 20c12-2 21 6 20 18-1 11-10 18-20 17-11-1-18-9-17-19 1-9 8-15 17-16Z" fill="${orb}"/><path d="M0 104C22 92 38 58 62 50 82 46 98 92 126 98 146 88 158 86 170 90V150H0Z" fill="${hill}"/><path d="M0 128C40 110 96 128 170 116V150H0Z" fill="${hill2}"/>`;
const lantern = (c, d) => `<path d="M85 14C84 24 86 28 85 36" stroke="${d}" stroke-width="4" fill="none"/><path d="M58 44C68 34 102 33 113 44 128 62 127 90 112 106 98 114 70 114 57 105 43 88 44 60 58 44Z" fill="${c}"/><path d="M73 40C62 62 63 90 72 110M98 40C108 62 107 90 98 110" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M62 38H108M64 111H107" stroke="${d}" stroke-width="8" stroke-linecap="round"/><path d="M85 114v24M76 116l-3 18M94 116l3 18" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
const tinyPair = `<g transform="translate(14 42) scale(.62)">${inner('arch', 'sad')}</g><g transform="translate(62 46) scale(.6)">${inner('cloud', 'grumpy')}</g>`;
const bg = (c, art) => `<rect width="170" height="150" fill="${c}"/>${art}`;
const DOODLES = [
  [/jail|prison/i, bg('#D9DCE2', `${tinyPair}<path d="M0 8H170M0 143H170" stroke="#5F6B7E" stroke-width="13"/>${[16, 50, 86, 120, 155].map((x, i) => `<path d="M${x} 6C${x + 2} 50 ${x - 2 + i % 2 * 3} 100 ${x} 145" stroke="#5F6B7E" stroke-width="7" fill="none"/>`).join('')}`)],
  [/cocktail|pub|bar\b|drink/i, bg('#6B5A8C', `<path d="M24 34H100L66 82 64 124" stroke="#FFF3E2" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M36 46H89L63 78Z" fill="#F98DCB"/><path d="M44 127H84M88 24 60 70" stroke="#FFF3E2" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="25" r="8" fill="#E0482F"/><path d="M112 66H150L145 126H117Z" fill="#BFE0F2"/><path d="M110 54H153L146 129H116Z" stroke="#FFF3E2" stroke-width="5" fill="none" stroke-linejoin="round"/>`)],
  [/neon/i, bg('#5A3F6E', `<path d="M85 118C48 90 32 70 36 48 40 28 70 24 85 50 100 24 131 28 134 49 137 70 120 92 85 118Z" fill="none" stroke="#F98DCB" stroke-width="13" stroke-linejoin="round"/><path d="M85 118C48 90 32 70 36 48 40 28 70 24 85 50 100 24 131 28 134 49 137 70 120 92 85 118Z" fill="none" stroke="#FFF0F8" stroke-width="4" stroke-linejoin="round"/><path d="M20 22l10 9M150 22l-10 9M18 118l13-7M152 118l-13-7" stroke="#F2CF63" stroke-width="6" stroke-linecap="round"/>`)],
  [/picnic/i, bg('#CFDDA0', `<path d="M10 118 44 92H132L162 120 150 144H20Z" fill="#FFFBF5"/><path d="M30 104H148M22 122H158M62 92 48 144M88 92V144M114 92 128 144" stroke="#E46A72" stroke-width="6"/><path d="M56 62C58 22 112 22 114 62" stroke="#A8703C" stroke-width="7" fill="none"/><path d="M42 60H128L120 108H50Z" fill="#D9A15C"/><path d="M45 74H125M48 90H122" stroke="#A8703C" stroke-width="4"/>`)],
  [/peak.*night|viewing point|night/i, moonHill('#4B5D86', '#F7E6A6', '#38486B', '#2F3D5C') + '<path d="M18 122h5M34 128h5M52 120h5M74 128h5M96 122h5M116 130h5M138 122h5M150 130h5M26 138h5M64 138h5M106 140h5" stroke="#F7D774" stroke-width="5"/>'],
  [/peak|hike|mountain/i, moonHill('#BFE0F2', '#F7C948', '#8FAE63', '#6E9348') + '<path d="M18 34c4-9 15-8 18-1 8-3 13 3 11 9H14c-3-4-1-8 4-8Z" fill="#FFFBF5"/>'],
  [/making lantern/i, bg('#C5D8E8', lantern('#F2B84B', '#B8742A'))],
  [/lantern/i, bg('#F7DC8B', lantern('#E0584A', '#A8352B'))],
  [/ice cream/i, bg('#FCD6EC', `<path d="M56 72 85 142 115 71Z" fill="#DDA45F"/><path d="M68 90 89 111M80 78 102 96M103 82 78 111" stroke="#B57A3B" stroke-width="4"/><path d="M50 72C38 62 44 44 58 44 58 20 110 18 113 43 128 45 132 62 119 73 108 82 98 70 88 79 76 84 66 74 50 72Z" fill="#FFFBF5"/><path d="M60 45C62 20 109 19 113 43 100 54 76 54 60 45Z" fill="#F98DCB"/><circle cx="87" cy="20" r="9" fill="#E0482F"/>`)],
  [/sephora|makeup/i, bg('#F9D5E5', `<path d="M56 132V84H98V131Z" fill="#3F4A5E"/><path d="M62 86V62H92V86Z" fill="#E8C27A"/><path d="M66 64V34C74 24 84 20 89 18V64Z" fill="#E0482F"/><path d="M128 130c-14 0-18-12-15-20l8-38h13l8 38c3 9-1 20-14 20Z" fill="#C3A8EE"/><path d="M120 72V44H135V72Z" fill="#8F7CC4"/>`)],
  [/shopping/i, bg('#E9E2F4', `<path d="M42 54H100L107 134H34Z" fill="#8FA8BE"/><path d="M55 64C52 26 90 26 87 64" stroke="#56718A" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M94 76H142L148 135H88Z" fill="#F98DCB"/><path d="M106 84C104 54 132 54 131 84" stroke="#C4508F" stroke-width="6" fill="none" stroke-linecap="round"/>`)],
  [/arcade|game/i, bg('#F4B98E', `<path d="M34 98H138L146 136H26Z" fill="#56627A"/><path d="M66 98 62 52" stroke="#3F4A5E" stroke-width="10" stroke-linecap="round"/><circle cx="61" cy="42" r="20" fill="#E0482F"/><circle cx="54" cy="35" r="5" fill="#F9A394"/><ellipse cx="102" cy="112" rx="10" ry="6" fill="#F2CF63"/><ellipse cx="124" cy="121" rx="10" ry="6" fill="#F98DCB"/>`)],
  [/bath/i, bg('#F9D5E5', `<path d="M20 78H152C150 116 136 126 86 126 38 126 22 114 20 78Z" fill="#FFFBF5"/><path d="M42 124 36 139M130 124 137 139" stroke="#C98BAF" stroke-width="8" stroke-linecap="round"/><g fill="#BFE0F2"><circle cx="38" cy="70" r="14"/><circle cx="60" cy="62" r="18"/><circle cx="86" cy="68" r="15"/><circle cx="110" cy="60" r="18"/><circle cx="134" cy="70" r="13"/></g><path d="M14 78H158" stroke="#E7D6DF" stroke-width="8" stroke-linecap="round"/><path d="M85 34V20" stroke="#fff" stroke-width="7"/><path d="M85 17c-5-5-2-9 1-14 4 5 5 10-1 14Z" fill="#F2B84B"/>`)],
  [/garden|botanic|plant/i, bg('#DCE8B8', `<path d="M85 140C84 104 86 78 85 44" stroke="#5E8A3A" stroke-width="7" fill="none"/><path d="M84 104C54 104 38 88 34 66 62 66 82 80 84 104ZM87 90C112 92 134 76 138 52 112 52 90 64 87 90Z" fill="#7FA04C"/><g fill="#F98DCB"><circle cx="85" cy="20" r="13"/><circle cx="66" cy="34" r="13"/><circle cx="104" cy="34" r="13"/><circle cx="73" cy="54" r="13"/><circle cx="97" cy="54" r="13"/></g><circle cx="85" cy="39" r="11" fill="#F7C948"/>`)],
  [/pizza/i, bg('#F8E1CF', `<path d="M24 42C60 20 112 20 147 44L88 142Z" fill="#F6CF6B"/><path d="M22 44C60 18 112 18 149 45" stroke="#D08B45" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="68" cy="66" r="11" fill="#E05A47"/><circle cx="104" cy="70" r="11" fill="#E05A47"/><circle cx="86" cy="100" r="10" fill="#E05A47"/><path d="M80 58q8-8 14 0-7 7-14 0Z" fill="#6F8436"/>`)],
  [/cook/i, bg('#FBEFC4', `<path d="M36 64H134L128 126H43Z" fill="#E46A72"/><path d="M22 78H36M134 78H149" stroke="#B4454F" stroke-width="11" stroke-linecap="round"/><path d="M30 62H140" stroke="#B4454F" stroke-width="11" stroke-linecap="round"/><path d="M62 46c-8-11 8-16 0-30M86 46c-8-11 8-16 0-30M110 46c-8-11 8-16 0-30" stroke="#C9A65A" stroke-width="6" fill="none" stroke-linecap="round"/>`)],
  [/shari|kakig|shaved/i, bg('#BFE0F2', `<path d="M36 84C30 58 60 24 86 20 112 26 142 58 134 84Z" fill="#FFFBF5"/><path d="M52 50C62 30 78 22 86 20 104 25 116 36 122 50 112 66 104 50 94 60 84 72 78 52 68 60 62 64 56 58 52 50Z" fill="#F98DCB"/><path d="M26 84H144C140 116 116 126 85 126 54 126 30 116 26 84Z" fill="#8FA8BE"/><path d="M64 136H108" stroke="#6D8AA3" stroke-width="10" stroke-linecap="round"/>`)],
  [/pici|pasta/i, bg('#F6D9B8', `<ellipse cx="85" cy="92" rx="70" ry="42" fill="#FFFBF5"/><path d="M42 92c6-28 34-32 46-18 14-14 40-4 38 16-4 24-32 28-44 16-14 12-38 6-40-14Z" fill="#F2CF63"/><path d="M54 92c4-16 24-18 30-4 4 12-10 16-14 6M96 84c14-8 24 6 16 16-8 8-20 4-18-6M66 108c12 8 26 4 34-4" stroke="#D29B3C" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M78 72q8-10 16-1-6 9-16 1Z" fill="#6F8436"/>`)],
  [/tapas|lamma/i, bg('#C5D8E8', `<ellipse cx="85" cy="102" rx="68" ry="32" fill="#FFFBF5"/><path d="M44 106C36 92 44 80 58 82 74 80 76 98 66 108 58 114 48 112 44 106Z" fill="#F4A97E"/><path d="M52 88c8 4 8 12 2 18" stroke="#E0744A" stroke-width="4" fill="none"/><path d="M116 106 98 24" stroke="#A8703C" stroke-width="4" stroke-linecap="round"/><ellipse cx="104" cy="50" rx="13" ry="11" fill="#8E9C4C"/><ellipse cx="109" cy="72" rx="13" ry="11" fill="#E0482F"/><ellipse cx="114" cy="94" rx="13" ry="11" fill="#8E9C4C"/>`)],
];
const doodle = (title, i) => (DOODLES.find(([re]) => re.test(title)) || [0, bg(['#FCD6EC', '#C5D8E8', '#FBEFC4'][i % 3], `<g transform="translate(85 78) scale(3.4)"><path d="${HEART}" fill="${['#F98DCB', '#8FA8BE', '#F2B84B'][i % 3]}"/></g>`)])[1];
function caption(full) {
  let title = full.replace(/\s*\([^)]*\)?/g, ' ').replace(/[^\p{L}\p{N}\p{P} ]/gu, '').replace(/\s+/g, ' ').trim() || full;   // no asides or emoji
  title = title[0].toUpperCase() + title.slice(1);
  const lines = ['', ''];
  let k = 0;
  for (const w of title.split(' ')) { if (k < 1 && (lines[0] + ' ' + w).trim().length > 21) k = 1; if ((lines[k] + ' ' + w).trim().length > 21 && k) { lines[1] += '…'; break; } lines[k] = (lines[k] + ' ' + w).trim(); }
  return lines.filter(Boolean);
}
const photo = (d, i) => { const c = caption(d.title); return `<path d="M-101-118C-40-121 60-116 101-119 104-40 100 70 102 121 40 118-50 123-102 119-99 50-104-40-101-118Z" fill="#FFFDF8"/>
  <svg x="-85" y="-102" width="170" height="150" viewBox="0 0 170 150">${doodle(d.title, i)}</svg>
  <text text-anchor="middle" class="cap" y="${c.length > 1 ? 70 : 78}">${c.map((l, j) => `<tspan x="0" dy="${j ? 18 : 0}">${esc(l)}</tspan>`).join('')}</text><text text-anchor="middle" class="cap-d" y="110">${esc(niceDay(d.on))}</text>`; };

// ── the pizza: five slices, so eating one is one bite of the score ──
const wedge = (i, r) => { const a = -Math.PI / 2 + i / 5 * 2 * Math.PI, b = a + 2 * Math.PI / 5; return `M0 0L${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(r * Math.cos(b)).toFixed(1)} ${(r * Math.sin(b)).toFixed(1)}Z`; };
const pieArt = `<path d="M2-103C36-106 74-80 92-46 108-10 102 34 78 66 52 98 10 108-28 99-68 90-98 56-102 16-106-26-88-66-54-88-36-99-18-103 2-103Z" fill="#C98E52"/><path d="M1-97C34-99 70-75 86-43 101-9 95 32 73 62 48 92 9 101-27 93-64 84-92 52-96 15-99-25-82-62-50-83-34-93-17-97 1-97Z" fill="#E8B26A"/>
  <path d="M0-80C44-80 78-46 79-2 80 42 46 78 2 79-44 80-79 45-80 1-80-44-45-80 0-80Z" fill="#E0663F"/><path d="M1-75C42-75 73-42 74-2 74 40 42 73 2 74-42 74-74 42-75 1-74-42-42-75 1-75Z" fill="#F6CF6B"/>
  ${[[28, -42], [55, 14], [16, 50], [-34, 44], [-54, -12], [-20, -46], [24, 6], [-14, 10]].map(([x, y]) => `<circle cx="${x + 1.5}" cy="${y + 2}" r="13" fill="#B53A31"/><circle cx="${x}" cy="${y}" r="12" fill="#E05A47"/><circle cx="${x - 4}" cy="${y - 3}" r="2" fill="#F59A86"/>`).join('')}
  ${[[4, -22, 20], [46, -18, 70], [38, 40, -30], [-10, 34, 10], [-44, 18, 60], [-34, -32, -40]].map(([x, y, a]) => `<path d="M-9 0Q0-10 9 0 0 9-9 0Z" fill="#6F8436" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')}`;
// The scale sits on its own group: iPhone drops it while the group inside is popping in.
const rosette = (s, c = '#F2B84B', d = '#E0482F') => `<g transform="scale(${s})"><g class="ros"><path d="M-10 12-20 48-7 40 0 50 4 14ZM10 12 22 46 9 40 2 50-3 14Z" fill="${d}"/><path d="${Array.from({ length: 48 }, (_, i) => { const t = i / 48 * 2 * Math.PI, r = 25 + 3.4 * Math.cos(t * 12); return `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; }).join('')}Z" fill="${c}"/><circle r="17" fill="#FFFBF5"/><text class="mk" text-anchor="middle" y="9" font-size="25" fill="${d}">1</text></g></g>`;

const storm = `<path d="M-74 26C-92 20-90-6-70-8-72-32-42-44-28-30-18-54 24-54 30-28 50-40 76-22 68-4 90-4 92 24 72 27 30 34-34 33-74 26Z" fill="#76849C"/><path d="M-34-8A13 13 0 0 0-8-6ZM10-6A13 13 0 0 0 36-8Z" fill="#fff"/><circle cx="-20" cy="-2" r="5" fill="${INK}"/><circle cx="22" cy="-2" r="5" fill="${INK}"/><path d="M-38-20-8-12M40-20 10-12" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
const bolt = '<path class="bolt" d="M4 32-14 62 2 60-10 92 22 52 6 54 16 32Z" fill="#F2CF63"/>';

// ── the pages ──
function pagesOf(d, last) {
  const total = d.dates.length, byDay = {};
  d.dates.forEach((x) => { (byDay[x.on] ||= []).push(x); });
  const [topDay, topList] = Object.entries(byDay).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))[0] || [];
  const jail = topList?.some((x) => /jail/i.test(x.title));
  const first = d.dates.map((x) => x.on).sort()[0];
  const k = d.besitos, kt = k.arch + k.cloud, kw = k.arch === k.cloud ? null : k.arch > k.cloud ? 'arch' : 'cloud';
  const g = d.grumpy, gw = !g || g.arch === g.cloud ? null : g.arch > g.cloud ? 'arch' : 'cloud';
  const [best] = d.pizza, worst = d.pizza.length > 1 ? d.pizza[d.pizza.length - 1] : null;
  const tower = (kind, x, base) => { const n = k[kind] ? Math.max(1, Math.round(k[kind] / Math.max(k.arch, k.cloud) * 6)) : 0;
    return `<g class="tower" data-t="${kind}" style="transform-origin:${x}px ${base}px">${Array.from({ length: n }, (_, i) => `<g transform="translate(${x + [0, 4, -4, 3, -2, 1][i]} ${base - 15 - i * 29}) rotate(${[-6, 9, -11, 7, -5, 8][i]}) scale(1.5)"><path d="${HEART}" fill="${['#E46A72', '#FF6FA8', '#F07C86'][(i + (kind === 'arch' ? 0 : 1)) % 3]}"/></g>`).join('')}
      <text class="mk" text-anchor="middle" x="${x}" y="${base - 15 - n * 29}" font-size="42">${k[kind]}</text></g>`; };
  const list = [];
  list.push({ id: 'cover', c: 'butter', big: '2026', h: 'Our year, reviewed very seriously', p: 'By a committee of two.',
    art: `${confetti(30)}${who('arch', 'happy', -28, 1.5, hat(100, 45, -8, '#E0482F', '#F9A394'))}${who('cloud', 'excited', 118, 1.45, hat(78, 80, 7, '#8FA8BE', '#DCE6EE'))}` });
  if (total) list.push({ id: 'dates', c: 'blue', big: total, count: total, h: `${total === 1 ? 'date' : 'dates'} since ${niceDay(first)}`,
    p: topList.length > 1 ? `Your busiest day was ${niceDay(topDay)}: ${topList.length} dates in one day.${jail ? ' One of them was jail.' : ''}` : 'Every one of them made the album.',
    tip: 'Tap the photos', label: 'Next photo',
    art: `${who('arch', 'peekup', -12, .98)}${who('cloud', 'peekup', 206, .98)}<g class="pile" transform="translate(200 142)"><g transform="rotate(8)"><path d="M-101-118 101-119 102 121-102 119Z" fill="#F1E9DA"/></g><g transform="rotate(-6)"><path d="M-101-118 101-119 102 121-102 119Z" fill="#FAF4E8"/></g><g class="under"></g><g class="shot"></g></g>` });
  if (best) list.push({ id: 'pizza', c: 'peach', h: best.name, kick: 'Best pizza of the year', sample: d.sample,
    p: `${best.score} out of 5 slices.${!worst || Number(worst.score) >= Number(best.score) ? '' : Number(worst.score) < 3.5 ? ` ${worst.name} came last with ${worst.score}, and we don’t talk about it.` : ` Even last place, ${worst.name}, got ${worst.score}.`}`, tip: 'Take a slice', label: 'Take a slice of pizza',
    art: `${who('arch', 'hungry-r', -12, .98)}${who('cloud', 'hungry-l', 206, .98)}<g transform="translate(200 142)"><path d="M0-122C70-124 124-66 123 2 122 70 66 122-2 122-70 122-124 66-123-2-122-68-68-120 0-122Z" fill="#FFFBF5"/><path d="M0-108C62-109 109-60 108 1 108 62 60 108-1 108-62 108-109 60-108-1-108-60-60-107 0-108Z" fill="#F3E6D2"/>
      ${[0, 1, 2, 3, 4].map((i) => `<clipPath id="rw${i}"><path d="${wedge(i, 130)}"/></clipPath><g class="slice" data-i="${i}"><g clip-path="url(#rw${i})">${pieArt}</g><path d="${wedge(i, 96)}" fill="none" stroke="#C98E52" stroke-width="2.5"/></g>`).join('')}</g><g transform="translate(300 58) rotate(10)">${rosette(1.15)}</g>` });
  if (kt) list.push({ id: 'besitos', c: 'pink', big: kt, count: kt, sample: d.sample, h: 'besitos sent',
    p: `Since ${niceDay(d.since)}. ${kw ? `${NAMES[kw]} is ahead by ${Math.abs(k.arch - k.cloud)}. Rematch in 2027?` : 'A perfect tie. Suspicious.'}`, tip: 'Tap for one more', label: 'Give each other a besito',
    art: `${tower('arch', 86, 276)}${tower('cloud', 283, 304)}${who('arch', 'lookr', -14, 1)}${who('cloud', 'lookl', 203, 1)}<g class="burst"></g>` });
  if (g) list.push({ id: 'grumpy', c: 'grey', h: 'Who was the grumpiest?', p: 'The storm cloud knows.', sample: d.sample, tip: 'Tap the cloud', label: 'Reveal who was grumpiest', g, gw,
    art: `${who('arch', 'neutral', -12, 1.08, gw === 'arch' ? `<g class="medal" transform="translate(136 168)">${rosette(.56)}</g>` : '')}${who('cloud', 'neutral', 194, 1.05, gw === 'cloud' ? `<g class="medal" transform="translate(163 169)">${rosette(.56)}</g>` : '')}<g class="storm"><g transform="scale(1.2)">${bolt}${storm}</g></g>` });
  const spots = [[-75, 0], [-25, 2], [25, -1], [75, 1], [-50, 44], [0, 46], [50, 43], [-26, 89], [25, 90], [-1, 133], [-74, 42], [74, 43]];
  // Twelve each, as it's done in Spain: a bunch for each of you, and a tap is one grape each.
  const bunch = (kind, x) => `<g class="bunch" data-b="${kind}" transform="translate(${x} 74) scale(.76)"><g class="stem"><path d="M2-30C0-46 6-56 2-72" stroke="#7A5B34" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M4-42C22-72 58-70 74-52 58-28 28-22 4-42Z" fill="#6E8C3F"/><path d="M8-43C28-50 46-54 66-52" stroke="#93AE5C" stroke-width="4" fill="none" stroke-linecap="round"/></g>
      ${[10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<g transform="translate(${spots[i][0]} ${spots[i][1]})"><g class="grape" data-i="${i}"><path d="M0-27C16-28 27-14 26 2 25 18 14 28-1 27-17 27-27 15-26-1-26-16-16-27 0-27Z" fill="${['#A9C15A', '#B7CC6A', '#9DB44E'][i % 3]}"/><path d="M-13-8C-11-14-8-17-3-18" stroke="#E4EFB4" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>`).join('')}</g>`;
  list.push({ id: 'uvas', c: 'lilac', big: 12, h: 'uvas each for good luck', p: 'One for each month of 2027.', tip: 'Eat them together, one by one', label: 'Eat a grape each',
    art: `${confetti(36)}${bunch('arch', 87)}${bunch('cloud', 304)}${who('arch', 'peekup', -14, 1)}${who('cloud', 'peekup', 203, 1)}<g class="burst"></g>` });
  if (last) list.push(last);   // the time capsule (capsule.js), which draws and runs its own page
  return list;
}

// The card on Home that opens it: the two of you in party hats, peeking up from the bottom edge.
export function recapTile(cls = '', note = '') {
  return `<button class="rcard ${cls}" data-action="open-recap" aria-label="Open Nuestro 2026">
    <span class="rcard-t">Nuestro<b>2026</b></span><span class="rcard-n">${esc(note || 'Our year, reviewed very seriously')}</span>
    <svg class="rcard-conf" viewBox="38 0 172 130" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">${confetti(26, 130)}</svg>
    <svg class="rcard-two" viewBox="0 60 430 380" aria-hidden="true">${who('arch', 'happy', -28, 1.5, hat(100, 45, -8, '#E0482F', '#F9A394'))}${who('cloud', 'excited', 118, 1.45, hat(78, 80, 7, '#8FA8BE', '#DCE6EE'))}</svg>
  </button>`;
}

// close: called by the X in the corner (leave it out and there is no X).
export function mountRecap(root, data, { close, turned, last } = {}) {
  const pages = pagesOf(data, last);
  root.className = 'recap';
  root.innerHTML = `<div class="rc-ground"></div><div class="rc-pages" tabindex="-1">${pages.map((p) => `
    <section class="rc-page rc-${p.c}" data-id="${p.id}" aria-label="${esc(p.kick || p.h)}">
      <div class="rc-text">${p.kick ? `<p class="rc-kick">${esc(p.kick)}</p>` : ''}${p.big ? `<p class="rc-big mk">${p.big}</p>` : ''}<h2>${esc(p.h)}</h2><p class="rc-p">${esc(p.p)}</p>${p.sample ? '<p class="rc-sample">Made-up result for now</p>' : ''}${p.more || ''}</div>
      <div class="rc-art">${p.tip ? `<button class="rc-tap" aria-label="${esc(p.label)}">` : '<div class="rc-tap">'}<svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${p.art}</svg>${p.tip ? '</button>' : '</div>'}</div>
      <div class="rc-floor">${p.tip ? `<p class="rc-tip">${esc(p.tip)}</p>` : ''}</div>
    </section>`).join('')}</div>
    <div class="rc-nav"><button class="rc-back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5C12 8 10 10 8 12 10 14 12 16 15 19"/></svg></button><span class="rc-dots" aria-hidden="true">${pages.map(() => '<i></i>').join('')}</span><button class="rc-next">Next</button></div>
    ${close ? '<button class="rc-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6 18 18M18 6 6 18"/></svg></button>' : ''}`;
  const ground = root.querySelector('.rc-ground'), pager = root.querySelector('.rc-pages'), secs = [...root.querySelectorAll('.rc-page')], dots = [...root.querySelectorAll('.rc-dots i')];
  const back = root.querySelector('.rc-back'), next = root.querySelector('.rc-next');
  let at = -1, settle = 0;
  // Every page is see-through: the colour is one sheet behind them all, which fades to the next page's as you turn. The phone's
  // status bar only follows after a moment, so it's told while that fade is running and both get there together.
  let toned = -1, gliding = 0;
  const tone = (i) => {
    if (i === toned || !secs[i]) return;
    toned = i; const c = getComputedStyle(secs[i]), colour = root.style.backgroundColor = c.outlineColor; ground.style.backgroundColor = c.textDecorationColor;
    clearTimeout(settle); if (!turned || !root.classList.contains('live')) return;
    const tell = () => { if (root.isConnected) turned(colour); };
    settle = setTimeout(() => { tell(); settle = setTimeout(tell, 450); }, 110);   // and once more when it's all still, in case the phone wasn't looking
  };
  const go = (i) => { tone(i); clearTimeout(gliding); gliding = setTimeout(() => { gliding = 0; tone(at); }, 700); pager.scrollTo({ left: i * pager.clientWidth, behavior: calm() ? 'auto' : 'smooth' }); };
  const countUp = (el, to) => { if (calm()) return; const t0 = performance.now(); const tick = (t) => { const x = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  function show(i) {
    if (i === at || !secs[i]) return;
    at = i;
    secs.forEach((s, j) => { s.classList.toggle('on', j === i); s.inert = j !== i; });
    dots.forEach((x, j) => x.classList.toggle('on', j === i));
    back.style.visibility = i ? '' : 'hidden';
    next.textContent = i === secs.length - 1 ? 'Again' : i ? 'Next' : 'Open it';
    if (pages[i].count) countUp(secs[i].querySelector('.rc-big'), pages[i].count);
  }
  pager.addEventListener('scroll', () => { const i = Math.round(pager.scrollLeft / pager.clientWidth); if (i !== at) { show(i); if (!gliding) tone(i); } }, { passive: true });
  // a finger taking over mid-turn decides from there
  pager.addEventListener('touchstart', () => { clearTimeout(gliding); gliding = 0; }, { passive: true });
  const life = new AbortController(), { signal } = life;
  addEventListener('resize', () => { pager.scrollTo({ left: Math.max(0, at) * pager.clientWidth, behavior: 'auto' }); }, { signal });
  next.addEventListener('click', () => { if (at === secs.length - 1) { Object.values(reset).forEach((f) => f()); go(0); } else go(at + 1); });
  back.addEventListener('click', () => go(at - 1));
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(Math.min(at + 1, secs.length - 1)); if (e.key === 'ArrowLeft') go(Math.max(at - 1, 0)); if (e.key === 'Escape') shut(); }, { signal });
  const shut = () => { if (!close) return; life.abort(); close(); };
  root.querySelector('.rc-x')?.addEventListener('click', shut);

  const sec = (id) => root.querySelector(`[data-id="${id}"]`), tapOn = (id, f) => sec(id)?.querySelector('.rc-tap').addEventListener('click', f);
  const tip = (id, t) => { sec(id).querySelector('.rc-tip').textContent = t; };
  const reset = {};
  const burst = (s, x, y, n = 7) => { const b = s.querySelector('.burst'); if (!b || calm()) return; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = Array.from({ length: n }, (_, i) => `<g transform="translate(${x} ${y})"><path class="fly" style="--dx:${(i - (n - 1) / 2) * 24}px;--dy:${-70 - (i * 37) % 60}px;animation-delay:${i * 40}ms" d="${HEART}" fill="${['#E46A72', '#FF6FA8', '#FFFBF5'][i % 3]}"/></g>`).join(''); b.append(g); setTimeout(() => g.remove(), 1500); };
  const chomp = (s, kind, then) => { setMood(s, kind, 'happy'); nudge(s.querySelector(`[data-who="${kind}"]`), 'chomp', 520); setTimeout(() => setMood(s, kind, then), 700); };

  // dates: the top photo flies off and the next one is underneath
  if (sec('dates')) {
    const s = sec('dates'), order = [...data.dates].sort((a, b) => a.on.localeCompare(b.on)); let i = 0, busy = false;
    const shot = s.querySelector('.shot'), under = s.querySelector('.under'), n = order.length;
    const draw = () => { shot.innerHTML = photo(order[i], i); under.innerHTML = photo(order[(i + 1) % n], i + 1); };
    draw(); tip('dates', `Tap the photos · 1 of ${n}`);
    tapOn('dates', () => { if (busy || n < 2) return; const done = () => { shot.classList.remove('off'); i = (i + 1) % n; draw(); tip('dates', `Tap the photos · ${i + 1} of ${n}`); busy = false;
      const jail = /jail/i.test(order[i].title); setMood(s, 'arch', jail ? 'sad' : 'peekup'); setMood(s, 'cloud', jail ? 'grumpy' : 'peekup'); };
      if (calm()) return done(); busy = true; shot.style.setProperty('--d', i % 2 ? -1 : 1); shot.classList.add('off'); setTimeout(done, 380); });
    reset.dates = () => { i = 0; draw(); tip('dates', `Tap the photos · 1 of ${n}`); };
  }
  if (sec('pizza')) {
    const s = sec('pizza'), slices = [...s.querySelectorAll('.slice')]; let i = 0;
    reset.pizza = () => { i = 0; slices.forEach((x) => { x.classList.remove('gone'); }); tip('pizza', 'Take a slice'); setMood(s, 'arch', 'hungry-r'); setMood(s, 'cloud', 'hungry-l'); };
    tapOn('pizza', () => { if (i >= 5) return reset.pizza(); const kind = i % 2 ? 'cloud' : 'arch', el = slices[i++];
      el.style.setProperty('--tx', kind === 'arch' ? '-116px' : '104px'); el.classList.add('gone');
      setTimeout(() => chomp(s, kind, i >= 5 ? 'loved' : kind === 'arch' ? 'hungry-r' : 'hungry-l'), 330);
      if (i >= 5) setTimeout(() => { if (i >= 5) { setMood(s, 'arch', 'loved'); setMood(s, 'cloud', 'loved'); } }, 1100);
      tip('pizza', i >= 5 ? 'All gone. Tap for another one' : `Take a slice · ${5 - i} left`); });
  }
  if (sec('besitos')) {
    const s = sec('besitos'); let t = 0;
    tapOn('besitos', () => { clearTimeout(t); setMood(s, 'arch', 'loved'); setMood(s, 'cloud', 'loved'); nudge(s.querySelector('.rc-art'), 'rc-smooch', 900); burst(s, 196, 330);
      t = setTimeout(() => { setMood(s, 'arch', 'lookr'); setMood(s, 'cloud', 'lookl'); }, 1100); });
  }
  // grumpy: the cloud wanders until you tap it, then parks over the winner. Poking the winner makes it worse.
  if (sec('grumpy')) {
    const s = sec('grumpy'), p = pages.find((x) => x.id === 'grumpy'), lose = p.gw === 'arch' ? 'cloud' : 'arch', both = ['arch', 'cloud'], h = s.querySelector('h2'), sub = s.querySelector('.rc-p'); let step = 0;
    s.classList.add(`gw-${p.gw || (p.g.arch ? 'tie' : 'none')}`);
    const words = ['Hmpf.', 'I am NOT grumpy.', 'Grrrrrr.'];
    reset.grumpy = () => { step = 0; s.classList.remove('told'); h.textContent = p.h; sub.textContent = p.p; tip('grumpy', p.tip); setMood(s, 'arch', 'neutral'); setMood(s, 'cloud', 'neutral'); };
    // A tie (the cloud stays between you), or nobody at all (the cloud leaves with nothing to do).
    if (!p.gw) tapOn('grumpy', () => {
      const tie = p.g.arch;
      if (!step) { h.textContent = tie ? 'It’s a tie' : 'Nobody. Not once'; sub.textContent = tie ? `Grumpy ${plural(tie, 'time')} each. The cloud can’t choose.` : 'The storm cloud is out of a job.'; s.classList.add('told'); }
      both.forEach((k) => { setMood(s, k, !tie ? 'happy' : ['meh', 'grumpy', 'cross'][Math.min(step, 2)]); if (tie) nudge(s.querySelector(`[data-who="${k}"]`), 'rc-shook', 500); });
      step++; tip('grumpy', !tie ? 'Very suspicious' : step === 1 ? 'Now poke them' : words[Math.min(step - 2, 2)]);
    });
    else tapOn('grumpy', () => {
      if (!step) { step = 1; s.classList.add('told'); h.textContent = `${NAMES[p.gw]}, of course`; sub.textContent = `Grumpy ${plural(p.g[p.gw], 'time')}. ${NAMES[lose]} managed ${p.g[lose] ? `only ${p.g[lose]}` : 'zero'}.`;
        setTimeout(() => { if (step) { setMood(s, p.gw, 'meh'); setMood(s, lose, 'happy'); nudge(s.querySelector(`[data-who="${p.gw}"]`), 'rc-shook', 500); } }, 650); tip('grumpy', `Now poke ${NAMES[p.gw]}`); return; }
      setMood(s, p.gw, step === 1 ? 'grumpy' : 'cross'); nudge(s.querySelector(`[data-who="${p.gw}"]`), 'rc-shook', 500); nudge(s.querySelector('.storm'), 'zap', 500); tip('grumpy', words[Math.min(step - 1, 2)]); step++; });
  }
  {
    const s = sec('uvas'), both = ['arch', 'cloud'], ORDER = [9, 7, 8, 4, 6, 5, 10, 11, 0, 3, 1, 2], grapes = [...s.querySelectorAll('.grape')]; let i = 0;
    const big = s.querySelector('.rc-big'), h = s.querySelector('h2'), sub = s.querySelector('.rc-p'), P = pages.find((x) => x.id === 'uvas');
    // On New Year's Eve it counts down to midnight, by the phone's own clock, and the grapes wait until then. From midnight it's
    // the twelve bells, as in Spain: one every 3 seconds, a grape each per bell, on their own (your hands are full of grapes).
    const mid = +new Date(2027, 0, 1), left = () => { const ms = mid - Date.now(); return ms > 0 && ms <= 864e5 ? Math.ceil(ms / 1000) : 0; };
    const bell = () => { const ms = Date.now() - mid; return ms >= 0 && ms < 36000 ? Math.floor(ms / 3000) + 1 : 0; };
    let was = 0, awake = null;
    const clock = () => {
      const n = left(), k = n ? 0 : bell();
      stayOn(s.classList.contains('on') && ((n > 0 && n <= 900) || k > 0));
      if (n) {
        if (n === was) return;
        was = n; s.classList.add('counting'); s.classList.toggle('ten', n <= 10);
        const two = (x) => String(x).padStart(2, '0'), hr = Math.floor(n / 3600), m = Math.floor(n / 60) % 60; s.classList.toggle('hours', hr > 0);
        digits(n <= 10 ? `${n}` : hr ? `${hr}:${two(m)}:${two(n % 60)}` : `${m}:${two(n % 60)}`);
        h.textContent = n <= 10 ? '¡Uvas listas!' : 'until 2027'; sub.textContent = 'Then one uva each per bell, every 3 seconds.';
        if (n <= 10) tip('uvas', 'Get ready'); else if (s.querySelector('.rc-tip').textContent === P.tip) tip('uvas', 'Saving them for midnight');
        return;
      }
      if (was) { s.classList.remove('counting', 'ten', 'hours'); reset.uvas(); return; }
      if (k <= i) return;
      s.classList.add('struck'); while (i < k) eat();
      digits(`${k}/12`); h.textContent = k === 12 ? '¡La última!' : '¡Uva!'; sub.textContent = 'One each, every time the number changes.'; tip('uvas', 'One uva every 3 seconds');
      nudge(big, 'rc-ring', 500); navigator.vibrate?.(60);
    };
    const digits = (t) => { big.innerHTML = [...t].map((c) => `<i class="${/\d/.test(c) ? '' : 'c'}">${c}</i>`).join(''); };
    // the phone mustn't go dark on you in the last minutes
    const stayOn = (yes) => { if (yes === !!awake) return; if (!yes) { awake.then?.((l) => l?.release()).catch(() => {}); awake = null; return; }
      if (document.visibilityState !== 'visible') return; const mine = awake = Promise.resolve(navigator.wakeLock?.request('screen')).catch(() => null); mine.then((l) => l?.addEventListener('release', () => { if (awake === mine) awake = null; })); };
    reset.uvas = () => { i = 0; was = 0; s.classList.remove('feliz', 'struck'); grapes.forEach((x) => x.classList.remove('gone')); big.textContent = 12; h.textContent = P.h; sub.textContent = P.p; tip('uvas', P.tip); setMood(s, 'arch', 'peekup'); setMood(s, 'cloud', 'peekup'); clock(); };
    clock(); const ticking = setInterval(() => { if (root.isConnected) return clock(); clearInterval(ticking); stayOn(false); }, 100);
    let pokes = 0;
    tapOn('uvas', () => { if (left()) { nudge(s.querySelector('.rc-art'), 'rc-early', 500); tip('uvas', ['Not yet!', 'No cheating before midnight', 'Patience, bebé', 'Hands off the uvas'][pokes++ % 4]); return; }
      if (bell() || i >= 12) { burst(s, 196, 300, 9); return; }
      eat(); });
    function eat() {
      const n = ORDER[i++];
      grapes.filter((x) => +x.dataset.i === n).forEach((el) => { const [gx, gy] = el.parentNode.getAttribute('transform').match(/-?\d+/g).map(Number);
        el.style.setProperty('--tx', `${-gx}px`); el.style.setProperty('--ty', `${380 - gy}px`); el.classList.add('gone'); });
      setTimeout(() => { if (i && i < 12) both.forEach((k) => chomp(s, k, 'peekup')); }, 300);
      if (i < 12) { big.textContent = 12 - i; h.textContent = i === 11 ? 'uva each to go. Big finish' : 'uvas each to go'; }
      else setTimeout(() => { if (i < 12) return; s.classList.remove('struck'); big.textContent = '2027'; h.textContent = '¡Feliz año, bebé!'; sub.textContent = 'Same two, one more year.'; tip('uvas', 'Besito de medianoche'); s.classList.add('feliz'); setMood(s, 'arch', 'loved'); setMood(s, 'cloud', 'loved'); nudge(s.querySelector('.rc-art'), 'rc-smooch', 900); burst(s, 196, 300, 9); }, bell() ? 2400 : 750);
    }
  }
  if (last) last.start(sec(last.id), root);
  show(0); tone(0); requestAnimationFrame(() => root.classList.add('live'));   // only fades once it's open
  // straight to one page, for when a card points at it
  const jump = (id) => { const i = pages.findIndex((x) => x.id === id); if (i > 0) { pager.scrollTo({ left: i * pager.clientWidth, behavior: 'instant' }); show(i); tone(i); } };
  return { go, show, jump };
}
