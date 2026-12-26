// Cucharita: hold the moon on Home to say good night, and the box at the top becomes your bed until morning.
// Whoever gets in second is the big spoon. Late at night it dims, and a tap makes you snuggle (nobody is told). In the
// morning the first one up can leave a kiss on the other's forehead. Everything travels as a nudge, like a besito; app.js
// hands over what it needs in cu.setup. The drawing was made in a mockup first: the numbers were all tuned by eye.
import { headPath, COLORS, character } from './characters.js';
const other = (k) => (k === 'arch' ? 'cloud' : 'arch');
const FACE = { arch: [100, 120], cloud: [102, 152] }, SIZE = { arch: .5, cloud: .44 };
const eyesOf = (k, m) => character(k, m).match(/<g class="ch-eyes">([\s\S]*)<\/g><\/g><\/svg>/)[1];
// Claudia lies on her side like you do, in her own outline from Home. A cloud is wider than it is tall, so on her side she is drawn
// a little smaller, and far enough out of the blanket that every bump shows.
const BIG = { arch: [256, 123, 74, .46], cloud: [247, 129, 64, .42] }, LITTLE = { arch: [260, 155, 76], cloud: [251, 150, 84, .42] };
const UP = { arch: [192, 93, 0], cloud: [192, 111, 0] };
// A kiss lands on the side of the forehead that faces up out of the bed. BROW is that spot on the one asleep, MOUTH the kisser's.
const BROW = { arch: [73, 79], cloud: [68, 118] }, MOUTH = { arch: [104, 163], cloud: [104, 189] }, LEAN = { arch: 24, cloud: 14 };
// Claudia is soft and low: she leans over without rising, so only her head shows above you and the blanket.
const LOW = { arch: [-4, 1], cloud: [-9, -2] };
const at = (k, [x, y, r], [px, py], s = SIZE[k]) => { const a = r * Math.PI / 180, dx = (px - FACE[k][0]) * s, dy = (py - FACE[k][1]) * s; return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)]; };
// How far the one who's up has to lean for their mouth to meet that spot.
const reach = (up, z) => { const to = at(z, LITTLE[z], BROW[z], LITTLE[z][3]), from = at(up, [0, 0, LEAN[up]], MOUTH[up]); return [to[0] - from[0] - UP[up][0] + LOW[up][0], to[1] - from[1] - UP[up][1] + LOW[up][1]].map((n) => n.toFixed(1)); };
// The mark a kiss leaves: one flat, round little heart, a soft tint on each of your colours, drawn like everything else on you two.
const mark = (c) => `<g class="cu-lips"><path d="M0 13C-9 7 -15 1 -15 -5.500C-15 -10.500 -11.500 -13.500 -7.500 -13.500C-4 -13.500 -1.500 -11.500 0 -8.500C1.500 -11.500 4 -13.500 7.500 -13.500C11.500 -13.500 15 -10.500 15 -5.500C15 1 9 7 0 13Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/></g>`;
// Claudia is a cloud all the way down: more puffs under the head, never a straight side.
const puffs = (a) => a.map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('');
const PUFFS = puffs([[49, 187, 7], [152, 186, 7], [74, 196, 28], [130, 196, 28], [103, 205, 44], [68, 238, 29], [138, 238, 29], [103, 250, 46], [60, 280, 30], [146, 280, 30], [103, 296, 46], [60, 320, 30], [146, 320, 30]]);
// Lying down, the body under the blanket is slimmer than the head, so the cloud keeps its outline.
const BODY = puffs([[49, 187, 7], [152, 186, 7], [66, 214, 30], [138, 214, 30], [102, 225, 50], [66, 250, 30], [138, 250, 30], [102, 270, 50], [66, 290, 30], [138, 290, 30], [102, 310, 50]]);
// On Home her cloud sits on a flat bottom. In bed there is no floor under her, so the two lowest bumps curl all the way round instead.
const headIn = (k) => (k === 'cloud' ? headPath(k).replace('M28 200', 'M45.3 190A20 20 0 0 1 28 200').replace('174 200 Z', '155 189Z') : headPath(k));
// Whoever is in front, lying down: the side of the head on the bed is pressed flat (made by lay.mjs).
const LAID = {
  arch: 'M38 330L38 327.5L38 325L38 322.5L38 320L38 317.5L38 315L38 312.5L38 310L38 307.5L38 305L38 302.5L38 300L38 297.5L38 295L38 292.5L38 290L38 287.5L38 285L38 282.5L38 280L38 277.5L38 275L38 272.5L38 270L38 267.5L38 265L38 262.5L38 260L38 257.5L38 255L38 252.5L38 250L38 247.5L38 245L38 242.5L38 240L38 237.5L38 235L38 232.5L38 230L38 227.5L38 225L38 222.5L38 220L38 217.5L38 215L38 212.5L38 210L38 207.5L38 205L38 202.5L38 200L38 197.5L38 195L38 192.5L38 190L38 187.5L38 185L38 182.5L38 180L38 177.5L38 175L38 172.5L38 170L38 167.5L38 165L38 162.5L38 160L38 157.5L38 155L38 152.5L38 150L38 147.5L38 145L38 142.5L38 140L38 137.5L38 135L38 132.5L38 130L38 127.5L38 125L38 122.5L38 120L38 117.5L38 115L38 112.5L38 110L38 107.5L38 105L38.1 102.5L38.2 100L38.5 97.5L38.8 95L39.2 92.6L39.7 90.1L40.3 87.7L41 85.3L41.8 82.9L42.7 80.6L43.6 78.3L44.7 76L45.8 73.8L47.1 71.6L48.4 69.5L49.8 67.4L51.3 65.4L52.8 63.5L54.5 61.6L56.2 59.8L58 58L59.9 56.4L61.8 54.8L63.8 53.3L65.9 51.9L68 50.6L70.2 49.4L72.4 48.2L74.7 47.2L77 46.2L79.4 45.4L81.7 44.6L84.2 44L86.6 43.4L89 42.9L91.5 42.5L94 42.3L96.5 42.1L99 42L101.5 42L104 42.1L106.5 42.3L109 42.6L111.4 43L113.9 43.5L116.3 44.1L118.7 44.8L121.1 45.5L123.4 46.4L125.7 47.4L128 48.5L130.2 49.6L132.4 50.8L134.5 52.1L136.6 53.4L138.6 54.8L140.6 56.2L142.5 57.7L144.3 59.3L146.1 60.9L147.8 62.5L149.4 64.2L151 66L152.4 67.8L153.8 69.6L155.1 71.5L156.3 73.5L157.4 75.5L158.4 77.5L159.3 79.5L160.2 81.6L160.9 83.8L161.4 85.9L161.7 88.1L162 90.2L162.1 92.4L162.1 94.7L162 96.9L161.9 99.2L161.6 101.7L161.2 104.6L160.8 107.4L160.4 110.3L160 113.2L159.6 116.1L159.1 119L158.6 122L158.1 125L157.6 128L157.1 131.1L156.6 134.1L156.2 136.5L155.8 138.9L155.4 141.3L155 143.7L154.6 146.1L154.1 148.5L153.7 150.9L153.3 153.3L152.8 155.7L152.4 158.1L151.9 160.5L151.4 162.9L151 165.2L150.5 167.6L150 170L149.5 172.4L149.1 174.8L148.6 177.1L148.1 179.5L147.6 181.9L147.1 184.3L146.6 186.6L146.1 189L145.5 191.4L145 193.8L144.5 196.1L144 198.5L143.5 200.9L142.9 203.2L142.4 205.6L141.9 208L141.3 210.3L140.8 212.7L140.3 215.1L139.7 217.4L139.2 219.8L138.6 222.2L138.1 224.5L137.5 226.9L137 229.3L136.4 231.6L135.9 234L135.3 236.3L134.8 238.7L134.2 241.1L133.7 243.4L133.1 245.8L132.5 248.2L132 250.5L131.4 252.9L130.9 255.2L130.3 257.6L129.7 259.9L129.2 262.3L128.6 264.7L128 267L127.5 269.4L126.9 271.7L126.3 274.1L125.7 276.5L125.2 278.8L124.6 281.2L124 283.5L123.5 285.9L122.9 288.2L122.3 290.6L121.7 293L121.2 295.3L120.6 297.7L120 300L119.4 302.4L118.8 304.7L118.3 307.1L117.7 309.4L117.1 311.8L116.5 314.2L116 316.5L115.5 318.5L115.3 319.1L115.1 319.7L114.9 320.3L114.7 320.8L114.5 321.4L114.3 322L114 322.5L113.8 323.1L113.5 323.6L113.2 324.2L112.9 324.7L112.5 325.3L112.1 325.8L111.6 326.3L111.1 326.8L110.6 327.3L109.9 327.7L109.1 328.2L108.3 328.6L107.2 328.9L106.1 329.3L104.7 329.5L103.1 329.8L101.2 329.9L99 330L96.5 330L94 330L91.5 330L89 330L86.5 330L84 330L81.5 330L79 330L76.5 330L74 330L71.5 330L69 330L66.5 330L64 330L61.5 330L59 330L56.5 330L54 330L51.5 330L49 330L46.5 330L44 330L41.5 330L39 330Z',
  cloud: 'M45.3 190L43.9 192.1L42.3 194L40.4 195.6L38.4 197.1L36.2 198.2L33.8 199.1L31.4 199.7L28.9 200L26.4 199.9L24 199.6L21.5 198.9L19.2 198L17.1 196.7L15.1 195.2L13.3 193.5L11.7 191.6L10.4 189.5L9.3 187.2L8.6 184.8L8.1 182.3L8 179.8L8.2 177.4L8.6 174.9L9.3 172.5L10.3 170.2L11.5 168L13 166L14.7 164.2L16.6 162.5L18.6 161.1L19.9 159L20.1 156.5L19.3 154.1L18.6 151.7L18.2 149.2L18 146.8L18 144.3L18.3 141.8L18.8 139.3L19.6 137L20.6 134.7L21.8 132.5L23.2 130.4L24.8 128.5L26.5 126.7L28.5 125.1L30.5 123.7L32.7 122.5L35.1 121.6L37.4 120.8L39.9 120.3L42.4 120L44.6 118.9L46 116.9L46.3 114.4L46.1 111.9L46 109.4L46.2 107L46.4 104.5L46.9 102L47.5 99.6L48.3 97.2L49.2 94.9L50.3 92.6L51.5 90.4L52.8 88.3L54.3 86.3L56 84.4L57.7 82.6L59.6 81L61.5 79.4L63.6 78L65.7 76.7L68 75.6L70.3 74.6L72.6 73.8L75 73.1L77.5 72.6L80 72.3L82.5 72.1L85 72.1L87.4 72.2L89.9 72.5L92.4 73L94.8 73.6L97.2 74.4L99.5 75.3L101.7 76.4L103.9 77.7L106 79L108.2 80.2L110.6 80.3L112.8 79.1L114.7 77.5L116.7 76L118.8 74.7L121 73.5L123.3 72.5L125.7 71.6L128.1 71L130.5 70.5L133 70.1L135.5 70L138 70.1L140.5 70.3L143 70.7L145.4 71.3L147.8 72.1L150.1 73L152.3 74.1L154.5 75.4L156.5 76.8L158.5 78.3L160.3 80L162 81.8L163.5 83.7L164.9 85.7L166.2 87.9L167.3 90.1L168.2 92.4L168.9 94.7L169.5 97.1L169.9 99.6L170.1 102.1L170.1 104.5L169.9 107L169.7 109.5L170.6 111.8L172.5 113.3L174.5 114.2L176.4 115.3L177.9 116.6L179.3 118L180.5 119.6L181.5 121.4L182.3 123.3L182.9 125.3L183.4 127.5L183.7 129.8L183.9 132.3L184 134.8L184 137.4L183.8 140L183.5 142.6L183.1 145.2L182.6 147.8L182 150.3L181.3 152.7L180.7 155.1L180.7 157.7L181.3 159.7L182.1 161.3L182.8 163L183.4 164.9L183.8 166.9L184 169.1L184.2 171.5L184.2 173.9L184.1 176.3L183.9 178.8L183.6 181.3L183.2 183.7L182.7 186.1L182.1 188.3L181.4 190.5L180.6 192.4L179.7 194.2L178.7 195.8L177.5 197.1L176.3 198.2L174.9 199L173.4 199.5L171.8 199.7L170 199.6L168.2 199.2L166.2 198.6L164.2 197.6L162.1 196.4L160.1 194.9L158.2 193.2L156.6 191.3L155.2 189.3L152.8 189L150.3 189L147.8 189.1L145.3 189.1L142.8 189.1L140.3 189.1L137.8 189.2L135.3 189.2L132.8 189.2L130.3 189.2L127.8 189.2L125.3 189.3L122.8 189.3L120.3 189.3L117.8 189.3L115.3 189.4L112.8 189.4L110.3 189.4L107.8 189.4L105.3 189.5L102.8 189.5L100.3 189.5L97.8 189.5L95.3 189.5L92.8 189.6L90.3 189.6L87.8 189.6L85.3 189.6L82.8 189.7L80.3 189.7L77.8 189.7L75.3 189.7L72.8 189.7L70.3 189.8L67.8 189.8L65.3 189.8L62.8 189.8L60.3 189.9L57.8 189.9L55.3 189.9L52.8 189.9L50.3 190L47.8 190L45.3 190Z',
};
// One of you, placed by where the face goes. The body runs on under the blanket.
function who(k, [x, y, rot, size = SIZE[k]], mood, { cls = '', kiss = false, style = '' } = {}) {
  const [fx, fy] = FACE[k], end = cls.startsWith('cu-up') ? 262 : 330, b = k === 'arch' ? `M38 190H162V${end}H38Z` : '';
  const [gap, drop] = k === 'arch' ? [33, 30] : [30, 22];   // cheeks where Home puts them, clear of the glasses
  const blush = [-gap, gap].map((d) => `<ellipse cx="${fx + d}" cy="${fy + drop}" rx="10" ry="6" fill="${k === 'arch' ? '#FF5FA2' : '#E0408F'}" opacity=".45"/>`).join('');
  return `<g transform="translate(${x} ${y})"><g class="cu-who ${cls}" style="${style}" data-k="${k}"><g class="cu-nestle"><g transform="rotate(${rot}) scale(${size}) translate(${-fx} ${-fy})">
    <path d="${cls.startsWith('cu-front') && b ? '' : b || (cls.startsWith('cu-up') ? PUFFS : BODY)}" fill="${COLORS[k]}"/><path d="${cls.startsWith('cu-front') ? LAID[k] : headIn(k)}" fill="${COLORS[k]}"/>${cls.startsWith('cu-up') ? `<g class="cu-open">${eyesOf(k, mood)}</g><g class="cu-shut">${eyesOf(k, 'calm')}</g>` : eyesOf(k, mood)}<g class="cu-blush">${blush}</g>${kiss ? `<g transform="translate(${BROW[k]}) rotate(${-rot + 12})">${mark(k === 'arch' ? '#D9917C' : '#EF6790')}</g>` : ''}</g></g></g></g>`;
}
const star = ([x, y, r], i) => `<circle class="cu-star" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${-i * .9}s"/>`;
const STARS = [[196, 20, 1.6], [228, 40, 1.2], [262, 16, 1.8], [288, 46, 1.2], [180, 50, 1.2], [346, 62, 1.5], [132, 12, 1.2]];
// The blanket: one, shared, tucked in up to the chin. Each part is drawn five ways, point for point, so it can grow from
// one to the next: nobody in bed, Shuen, both with Claudia behind, Claudia, both with Claudia in front. Where she is, the top corner drapes over her shoulder.
const SHAPE = {
  quilt: ['M-120 214V136C-70 136 -10 136 40 136C90 136 140 136 187.3 136C220 136 233 143 237 155C241 168 241 186 241 214C241 217 230 217 222 214C203.7 209 189.7 217 171 217C150 217 142 210 126 210C108 210 100 217 82 217C64 217 56 210 38 210C20 210 12 217 -6 217C-24 217 -32 210 -50 210C-70 210 -90 217 -120 214Z', 'M-120 214V136C-70 136 -10 136 30 135C84 133 122 119 180.3 118C222 116 240 122 240 150C241 166 241 186 241 214C241 217 230 217 222 214C203.7 209 189.7 217 171 217C150 217 142 210 126 210C108 210 100 217 82 217C64 217 56 210 38 210C20 210 12 217 -6 217C-24 217 -32 210 -50 210C-70 210 -90 217 -120 214Z', 'M-120 214V136C-70 136 -20 136 22 134C80 130 118 106 178 100C206 93 231 90 235 102C240 116 241 160 241 214C241 217 230 217 222 214C203.7 209 189.7 217 171 217C150 217 142 210 126 210C108 210 100 217 82 217C64 217 56 210 38 210C20 210 12 217 -6 217C-24 217 -32 210 -50 210C-70 210 -90 217 -120 214Z', 'M-120 214V136C-70 136 -10 136 30 135C84 132 122 113 182 108.5C212 104 250 100 246.5 124C244 144 241 175 241 214C241 217 230 217 222 214C203.7 209 189.7 217 171 217C150 217 142 210 126 210C108 210 100 217 82 217C64 217 56 210 38 210C20 210 12 217 -6 217C-24 217 -32 210 -50 210C-70 210 -90 217 -120 214Z', 'M-120 214V136C-70 136 -20 136 22 134C80 129 116 103 176 97.5C206 89 250 82 248 108C246 134 241 172 241 214C241 217 230 217 222 214C203.7 209 189.7 217 171 217C150 217 142 210 126 210C108 210 100 217 82 217C64 217 56 210 38 210C20 210 12 217 -6 217C-24 217 -32 210 -50 210C-70 210 -90 217 -120 214Z'],
  fold: ['M175.7 136C215.3 135 233 143 237 155C241 168 241 186 241 214C241 217 230 217 222 214C223 188 222 174 217.7 162C211.8 149 199 139 175.7 136Z', 'M166.3 119C222 111 240 122 240 150C241 166 241 186 241 214C241 217 230 217 222 214C223 188 222 172 216.5 157C209.5 139 194.3 123 166.3 119Z', 'M165 101.5C206 92 231.500 89 235.3 102C240 116 241 160 241 214C241 217 230 217 222 214C223 186 222 168 216.5 150C209 126 194 106 165 102Z', 'M168 109.5C212 102.6 251 98.6 246.8 124C244 144 241 175 241 214C241 217 230 217 222 214C223 188 222 172 216.5 157C210 134 196 115 168 110Z', 'M164 98.8C204 86.8 251.5 80 248.3 108C246 134 241 172 241 214C241 217 230 217 222 214C223 186 222 168 216.5 150C210 122 193 103 164 98.8Z'],
  seams: ['M-120 160C-20 160 60 160 110 160C150 160 185 160 220 162M-120 185C20 185 130 185 224 186M-30 136C-24 154 -24 184 -28 218M28 136C36 154 36 184 32 218M88 136C96 154 96 184 92 218M148 136C159.3 154 159.3 184 154.7 218', 'M-120 160C-20 160 50 160 100 155C140 151 182.7 145 217.7 156M-120 185C20 185 130 180 224 183M-30 136C-24 154 -24 184 -28 218M28 135C36 154 36 184 32 218M88 129C98 150 98 184 94 218M148 120C164 144 164 182 157 218', 'M-120 160C-20 160 48 158 98 149C138 141 182.7 134 216.5 148M-120 185C20 185 130 176 224 180M-30 136C-24 154 -24 184 -28 218M28 134C37 154 37 184 32 218M88 122C100 146 100 184 94 218M148 104C166.3 136 166.3 180 157 218', 'M-120 160C-20 160 50 160 100 155C140 149 182.7 140 217 153M-120 185C20 185 130 180 224 183M-30 136C-24 154 -24 184 -28 218M28 135C36 154 36 184 32 218M88 127C98 149 98 184 94 218M148 113C165 140 164 182 157 218', 'M-120 160C-20 160 48 158 98 149C138 141 182.7 134 216.5 148M-120 185C20 185 130 176 224 180M-30 136C-24 154 -24 184 -28 218M28 134C37 154 37 184 32 218M88 122C100 146 100 184 94 218M148 107C166.3 136 166.3 180 157 218'],
};
const fit = (inn, big, up) => (up ? (up === 'arch' ? 3 : 1) : inn.arch && inn.cloud ? (big === 'cloud' ? 2 : 4) : inn.cloud ? 3 : 1);
const ease = (p) => (p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p));
// Two of a part's outlines as matching points, each [move or line, from x, from y, to x, to y], so every bit of cloth can move in its own time.
function cloth(from, to) {
  const cmds = (d) => d.match(/[MCVHZ][^MCVHZ]*/g).map((c) => [c[0], ...(c.match(/-?[\d.]+/g) || []).map(Number)]), A = cmds(from), B = cmds(to), out = [], pa = [0, 0], pb = [0, 0];
  const cubic = (p, n, i, u, k) => { const w = 1 - u; return w ** 3 * p[k] + 3 * w * w * u * n[i + k] + 3 * w * u * u * n[i + 2 + k] + u ** 3 * n[i + 4 + k]; };
  A.forEach((m, j) => {
    const n = B[j], k = m[0];
    if (k === 'Z') return out.push(null);
    if (k === 'C') for (let i = 1; i < m.length; i += 6) {
      for (let q = 1; q <= 18; q++) out.push(['L', cubic(pa, m, i, q / 18, 0), cubic(pa, m, i, q / 18, 1), cubic(pb, n, i, q / 18, 0), cubic(pb, n, i, q / 18, 1)]);
      pa[0] = m[i + 4]; pa[1] = m[i + 5]; pb[0] = n[i + 4]; pb[1] = n[i + 5];
    } else {
      if (k !== 'V') { pa[0] = m[1]; pb[0] = n[1]; } if (k !== 'H') { pa[1] = m.at(-1); pb[1] = n.at(-1); }
      out.push([k === 'M' ? 'M' : 'L', ...pa, ...pb]);
    }
  });
  return out;
}
// Getting in. Someone crawls up the bed under the blanket: it swells over them, steeper in front and trailing behind, and once they've passed
// it falls into the shape of everyone in bed. As the head comes out on the pillow, the last of the air rolls back down to the foot.
const CRAWL = 2400;
function crawl(el, from, to) {
  const parts = [...el.querySelectorAll('[data-shape]')].map((n) => { const w = SHAPE[n.dataset.shape]; return [n, cloth(w[from], w[to]), w[to]]; }), t0 = performance.now(), top = from ? 31 : 37;
  const at = (ms) => {
    if (ms >= CRAWL) { for (const [n, , end] of parts) n.setAttribute('d', end); return; }
    const p = Math.min(1, ms / 1400), c = -34 + 236 * (.55 * p + .45 * ease(p) - .016 * Math.sin(6 * Math.PI * p));   // where they are, a shuffle at a time
    const h = top * ease(ms / 420) * (1 - ease((ms - 1080) / 720)) * (1 - .07 * Math.cos(6 * Math.PI * p)), passed = c + 46 + 140 * ease((ms - 760) / 800);
    const q = Math.max(0, (ms - 1400) / 1000), roll = 190 - 250 * q, air = 5 * ease(q / .3) * (1 - ease((q - .3) / .7));
    for (const [n, pts] of parts) {
      let d = '';
      for (const o of pts) {
        if (!o) { d += 'Z'; continue; }
        const t = ease((passed - o[1]) / 142), x = o[1] + (o[3] - o[1]) * t, y = o[2] + (o[4] - o[2]) * t, u = (x - c) / (x > c ? 40 : 58), g = h * Math.exp(-u * u), a = (x - roll) / 46;
        const high = Math.max(0, Math.min(1.1, (210 - y) / 74)), room = 1 - .32 * Math.max(0, Math.min(1, (136 - y) / 34));   // the hem barely lifts, and there's less slack over someone already in bed
        d += `${o[0]}${(x + .2 * g * u * high * (1 - ease((x - 190) / 40))).toFixed(1)} ${(y - g * room * (.1 + .9 * high) - air * Math.exp(-a * a) * high).toFixed(1)}`;
      }
      n.setAttribute('d', d);
    }
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return at(CRAWL);
  el.crawlAt = at;
  const step = () => { const ms = performance.now() - t0; at(ms); if (ms < CRAWL) requestAnimationFrame(step); }; step();
}
// The pillow: one plain, plump shape, flat where it rests on the mattress and fullest by the headboard. Heads lie on top of it.
const PILLOW = 'M212 187C196 187 193 166 208 158C232 146 270 137 302 134C324 132 335 143 335 160V171C335 182 329 187 319 187Z';
const zs = [0, 1, 2].map((i) => `<text class="cu-z" x="288" y="80" font-size="${13 + i * 5}" style="animation-delay:${-i * 1.2}s">z</text>`).join('');
// The arm stays under the blanket; only a hand comes out from the fold, holding whoever is in front.
const paw = (k, [x1, y1, x2, y2]) => `<path class="cu-arm" d="M${x1} ${y1}L${x2} ${y2}" stroke="${COLORS[k]}"/>`;

export function bed({ inn, big, day, up, kiss, viewer, enter }) {
  const lit = other(big), both = inn.arch && inn.cloud, faceIn = (k) => (day && k === viewer && kiss ? 'happy' : 'calm');
  let back = '', front = '', paws = '';
  if (up) {   // morning: one of you is up, the other still tucked in
    const z = other(up), [kx, ky] = reach(up, z);
    back = who(up, UP[up], up === viewer ? 'lookr' : 'happy', { cls: 'cu-up cu-rise', style: `--kx:${kx}px;--ky:${ky}px;--kr:${LEAN[up]}deg` });
    front = who(z, LITTLE[z], faceIn(z), { cls: 'cu-front', kiss: !!kiss || up === viewer });
  } else if (both) {
    // If the first one in is the big spoon, they scoot back to make room.
    const [bx, by] = BIG[big], [lx, ly] = LITTLE[big];
    back = who(big, BIG[big], 'calm', { cls: `cu-back ${enter === big ? 'cu-in' : enter ? 'cu-scoot' : ''}`, style: `--sx:${lx - bx}px;--sy:${ly - by}px` });
    front = who(lit, LITTLE[lit], 'calm', { cls: `cu-front ${enter === lit ? 'cu-in' : ''}` });
    paws = `<g class="${enter ? 'cu-late' : ''}">${paw(big, [215, 179, 239, 180])}</g>`;
  } else {
    const k = inn[big] ? big : lit;
    front = who(k, LITTLE[k], 'calm', { cls: `cu-front ${enter ? 'cu-in' : ''}` });
  }
  const stitch = (c) => `fill="none" stroke="var(${c})" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 9"`;
  const shape = (n, attrs) => `<path data-shape="${n}" d="${SHAPE[n][fit(inn, big, up)]}" ${attrs}/>`;
  return `<svg class="cu-svg" viewBox="0 0 360 220" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <defs><clipPath id="cu-bed"><rect x="-200" y="-300" width="620" height="489"/></clipPath><clipPath id="cu-behind"><rect x="-200" y="-300" width="620" height="468"/></clipPath><clipPath id="cu-q">${shape('quilt', '')}</clipPath></defs>
    ${day ? `<circle class="cu-sun" cx="318" cy="44" r="25" fill="#F7C948"/>` : STARS.map(star).join('') + `<path d="M322 24a20 20 0 1 0 14 26 16 16 0 0 1-14-26Z" fill="#F4E3A1"/>`}
    <rect x="318" y="100" width="300" height="500" rx="16" fill="var(--wood)"/>
    <path d="${PILLOW}" fill="var(--pillow)"/>
    ${back ? `<g clip-path="url(#${enter && enter === lit ? 'cu-bed' : 'cu-behind'})">${up ? back : `<g class="cu-breath-h">${back}</g>`}</g>` : ''}
    <g clip-path="url(#cu-bed)"><g class="cu-breath-h b">${front}${paws}</g></g>
    <rect x="-160" y="185" width="492" height="26" rx="12" fill="var(--matt)"/>
    <path d="M-120 205H338V600H-120Z" fill="var(--frame)"/>
    <g class="cu-breath">${shape('quilt', 'fill="var(--quilt)"')}<g clip-path="url(#cu-q)">${shape('seams', stitch('--stitch'))}</g>${shape('fold', 'fill="var(--sheet)"')}</g>
    ${day ? '' : `<g class="${enter ? 'cu-late' : ''}">${zs}</g>`}
  </svg>`;
}

// ── what gets sent, and what it means ──
export const NIGHT = { BED: 'se fue a la camita 🌙', JOIN: 'se metió en la camita contigo 🥄', KISS: 'te dejó un besito en la frente 💋', UP: 'se levantó ☀️' };
const GETS_IN = [NIGHT.BED, NIGHT.JOIN], ALL = Object.values(NIGHT);
export const isNight = (m) => ALL.includes(m);
const HOUR = 36e5, OPENS = 21, DAWN = 5, NOON = 12, LONG = 3 * HOUR;
let app = null, met = false, sent = [];   // sent: my own rows from this visit, so a reload that started a moment too early can't lose them
// The night runs from 6 PM to noon. step: 0 the moon is out, 1 one in bed, 2 both, 3 both fast asleep, 4 morning, null nothing to show.
export function nightOf(rows, me, now = Date.now()) {
  const d = new Date(now), h = d.getHours(), you = other(me), none = { step: null, inn: {}, big: you, kiss: null, up: null };
  if (h >= NOON && h < 18) return none;
  const start = new Date(d); if (h < NOON) start.setDate(start.getDate() - 1); start.setHours(18, 0, 0, 0);
  const dawn = new Date(start); dawn.setDate(dawn.getDate() + 1); dawn.setHours(DAWN, 0, 0, 0);
  const tonight = rows.filter((r) => isNight(r.message) && r.t >= +start && r.t < +start + 18 * HOUR).sort((a, b) => a.t - b.t);
  const bed = {}, up = {}, kisses = [];
  for (const r of tonight) {
    if (r.message === NIGHT.KISS) kisses.push(r); else if (r.message === NIGHT.UP) up[r.k] = r.t; else if (!(bed[r.k] && !(up[r.k] > bed[r.k]))) bed[r.k] = r.t;
  }
  const gone = (k) => up[k] > bed[k], slept = (k) => bed[k] && (!gone(k) || up[k] >= +dawn), last = Math.max(bed.arch || 0, bed.cloud || 0);
  if (now >= +dawn && (!last || now - last > LONG || [me, you].some((k) => slept(k) && gone(k)))) {
    if (!slept(me) || !slept(you) || gone(me)) return none;
    const kiss = kisses.find((r) => r.t >= +dawn)?.k || null;
    return { step: 4, inn: { arch: 1, cloud: 1 }, big: bed[me] > bed[you] ? me : you, kiss, up: kiss || (gone(you) ? you : me) };
  }
  const inn = {}; for (const k of [me, you]) if (bed[k] && !gone(k)) inn[k] = 1;
  if (!inn[me] && !inn[you]) return h >= OPENS || h < DAWN ? { ...none, step: 0 } : none;
  if (!inn[me] || !inn[you]) return { ...none, step: 1, inn };
  return { ...none, step: (h >= 3 && h < DAWN) || now - last > HOUR ? 3 : 2, inn, big: bed[me] > bed[you] ? me : you };
}

const moonIc = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="cu-ring0" cx="32" cy="32" r="28"/><circle class="cu-ring" cx="32" cy="32" r="28" pathLength="1"/><path d="M37 17A16 16 0 1 0 47 40 13 13 0 0 1 37 17Z" fill="#F4E3A1"/></svg>`;
const moon = (t) => `<button type="button" class="cu-moon" aria-label="${t}">${moonIc}<span>${t}</span></button>`;
const RISE = '<button type="button" class="cu-pill" data-up>¡Arriba!</button>', TOUCH = 400, HOLD = 1100;
const OFF = { step: null, inn: {}, big: 'cloud', kiss: null, up: null };
let S = OFF, me = 'arch', node = null, sig = '', was = null, clock = null;
const inBed = () => S.step >= 1 && S.step <= 3 && S.inn[me];
const seen = { get: (k = '') => { try { return localStorage.getItem('us-cu-seen' + k) || ''; } catch { return ''; } }, set: (v, k = '') => { try { localStorage.setItem('us-cu-seen' + k, v); } catch {} } };
const rowsNow = () => { const own = new Set(sent.map((r) => r.id)); return [...app.rows().filter((r) => !own.has(r.id)), ...sent]; };
// Where every animation in the bed had got to, so a redraw of Home (which takes the bed out and puts it back) carries on from there.
const anims = () => (node?.isConnected && node.getAnimations ? node.getAnimations({ subtree: true }) : []);
export const cu = {
  setup(a) { app = a; },
  // First thing in every redraw of Home: work out the night, and note how far along the bed is.
  sync() {
    clock = new Map(); for (const a of anims()) if (a.animationName) { const m = clock.get(a.effect.target) || {}; m[a.animationName] = a.currentTime; clock.set(a.effect.target, m); }
    const dark = !!cu.dim(); me = app.me(); S = app.can() ? nightOf(rowsNow(), me) : OFF;
    if (!!cu.dim() !== dark || (!met && cu.known())) { met = cu.known(); app.theme(); }   // (also the first time it's loaded: the page may have opened dark for a night that's over)
  },
  changed: () => !!app?.can() && JSON.stringify(nightOf(rowsNow(), app.me())) !== JSON.stringify(S),
  moon: () => (S.step === 0 ? moon('Hold to sleep') : ''),
  box: () => (S.step ? '<div class="panel-top cu" id="cu-slot"></div>' : ''),
  dim: () => (inBed() ? (S.step === 3 ? 'cu-night cu-deep' : 'cu-night') : ''),
  held: () => !!hold,
  known: () => met || !!app?.can(),   // signed in and loaded, so an empty night really is one
  // The bed is kept between redraws of Home, so nothing replays when something else on the page changes.
  mount() {
    document.body.classList.remove('cu-night', 'cu-deep');
    const slot = document.getElementById('cu-slot'); if (!slot) { if (S.step === 0 || S.step === null) { was = {}; node = null; sig = ''; } return; }
    const d = cu.dim(); if (d) document.body.classList.add(...d.split(' '));
    const now = JSON.stringify([S, me]);
    if (now !== sig || !node) {
      // The kiss is already playing here: drawing the bed again would play it twice.
      if (node && S.step === 4 && S.kiss === me && node.dataset.kissed) sig = now;
      else {
        const fresh = S.step < 3 && Object.keys(S.inn).filter((k) => !(was || {})[k]), id = app.rows().find((r) => r.k !== me && GETS_IN.includes(r.message));
        // Someone just got in: they crawl up the bed. The first time you open the app, that's them if it was only just now and you haven't seen it yet.
        let enter = null;
        if (was) enter = fresh && fresh.length ? (fresh.length === 2 ? S.big : fresh[0]) : null;
        else if (fresh && S.inn[other(me)] && id && Date.now() - id.t < 10 * 6e4 && seen.get() !== id.id && (S.step === 1 || S.big !== me)) enter = other(me);
        if (id) seen.set(id.id);
        node = draw(enter); sig = now; was = { ...S.inn }; clock = null;
        const kiss = S.step === 4 && S.kiss && S.kiss !== me && app.rows().find((r) => r.k !== me && r.message === NIGHT.KISS);
        if (kiss && seen.get('-kiss') !== kiss.id) replay(node, kiss.id);
      }
    }
    slot.replaceWith(node);
    if (clock?.size) for (const a of anims()) { const t = clock.get(a.effect.target)?.[a.animationName]; if (t != null) a.currentTime = t; }
  },
};
// They left you a kiss while you slept: the first time you look, you see them lean over and give it to you.
function replay(el, id) {
  el.classList.add('cu-can'); let ready = 0;
  const wait = setInterval(() => {
    if (node !== el) return clearInterval(wait);
    if (!el.isConnected || document.hidden || document.querySelector('#splash')) return void (ready = 0);
    if (++ready < 9) return; clearInterval(wait); seen.set(id, '-kiss');   // about a second to take in the scene first
    el.classList.add('cu-kissing');
    setTimeout(() => { el.classList.remove('cu-can'); navigator.vibrate?.(15); hearts(el, 3); }, TOUCH);
    setTimeout(() => el.classList.remove('cu-kissing'), 1250);
  }, 120);
}
function draw(enter = null) {
  const el = document.createElement('div'), you = other(me), both = S.inn.arch && S.inn.cloud, day = S.step === 4, name = (k) => app.name(k);
  let title, sub, act = '';
  if (S.step === 1 && S.inn[me]) { title = 'Buenas noches'; sub = `${name(you)} is still up`; }
  else if (S.step === 1) { title = `${name(you)}’s in bed`; sub = 'There’s room for you'; act = moon('Hold to get in'); }
  else if (S.step === 2) { title = 'Cucharita'; sub = S.big === me ? 'You’re the big spoon' : `${name(S.big)}’s the big spoon`; }
  else if (S.step === 3) { title = 'Shhh…'; sub = 'You’re both asleep'; }
  else if (S.kiss === me) { title = 'Buenos días'; sub = 'Kiss delivered'; act = RISE; }
  else if (S.kiss) { title = 'Buenos días'; sub = `${name(S.kiss)} left you a kiss`; act = RISE; }
  else if (S.up !== me) { title = 'Buenos días'; sub = `${name(you)} is already up`; act = RISE; }
  else { title = 'Buenos días'; sub = `${name(you)} is still asleep`; act = '<button type="button" class="cu-pill" data-kiss>Un besito en la frente</button>'; }
  el.className = `panel-top cu ${day ? 'cu-day' : ''} ${S.step === 3 ? 'cu-3am' : ''} ${enter ? 'cu-entering' : ''} ${both && !day ? 'cu-two' : ''} ${day && !S.kiss ? 'cu-can' : ''}`;
  el.innerHTML = `${bed({ inn: S.inn, big: S.big, day, up: day ? S.up : null, kiss: S.kiss, viewer: me, enter })}<p class="panel-name"></p><p class="panel-sub"></p>${act}`;
  el.querySelector('.panel-name').textContent = title; el.querySelector('.panel-sub').textContent = sub;
  if (enter) setTimeout(() => { el.classList.remove('cu-entering'); el.querySelectorAll('.cu-in, .cu-late, .cu-scoot').forEach((n) => n.classList.remove('cu-in', 'cu-late', 'cu-scoot')); if (both) hearts(el, 3); }, 2700);
  if (enter) crawl(el, both ? (enter === 'cloud' ? 1 : 3) : 0, fit(S.inn, S.big));
  if (day) setTimeout(() => el.querySelector('.cu-rise')?.classList.remove('cu-rise'), 900);
  return el;
}
function hearts(el, n = 4) {
  for (let i = 0; i < n; i++) { const h = document.createElement('i'); h.className = 'cu-heart'; h.style.cssText = `--dx:${(i - (n - 1) / 2) * 22}px;animation-delay:${i * 90}ms`; h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8a5.500 5.500 0 0 1 10-3 5.500 5.500 0 0 1 10 3c0 4-3 7.500-10 13Z" fill="#FF5FA2"/></svg>'; el.append(h); setTimeout(() => h.remove(), 1900); }
}
// Says it: shows straight away here, and goes to the other one's phone. If it can't be sent, it's undone and says so.
async function say(message) {
  const row = { id: `cu-${Math.random()}`, k: me, message, t: Math.max(Date.now(), ...rowsNow().map((r) => r.t)) + 1 }; sent.push(row); app.render();   // (always the newest until its real time comes back, even if this phone's clock is off)
  let real = null; try { real = await app.send(message, GETS_IN.includes(message)); } catch (err) { console.error(err); }
  if (real) return void Object.assign(row, real);
  sent = sent.filter((r) => r !== row); if (node) delete node.dataset.kissed; app.failed();
}
let snugT, letGo = 0;
document.addEventListener('click', (ev) => {
  const box = ev.target.closest?.('.panel-top.cu'); if (!box) return;
  if (ev.target.closest('[data-up]')) return void say(NIGHT.UP);
  if (ev.target.closest('[data-kiss]')) {
    ev.target.closest('button').remove(); box.classList.add('cu-kissing'); box.dataset.kissed = 1;
    // The mark, the blush and the hearts all come the moment they touch.
    setTimeout(() => { box.classList.remove('cu-can'); box.querySelector('.panel-sub').textContent = 'Kiss delivered'; navigator.vibrate?.(15); hearts(box, 3); say(NIGHT.KISS); }, TOUCH);
    setTimeout(() => { box.classList.remove('cu-kissing'); if (!box.querySelector('.cu-pill')) box.insertAdjacentHTML('beforeend', RISE); }, 1250); return;
  }
  if (ev.target.closest('.cu-moon') || S.step === 4 || box.classList.contains('cu-entering') || Date.now() < letGo) return;
  // Tap them in the night: they tuck in closer for a moment. Nobody gets a notification.
  box.classList.remove('cu-snug'); void box.offsetWidth; box.classList.add('cu-snug'); clearTimeout(snugT); snugT = setTimeout(() => box.classList.remove('cu-snug'), 2600);
  if (S.inn.arch && S.inn.cloud) { hearts(box, 3); app.snug(); }
});
// Hold the moon: the ring fills and the box gets darker as you do. Letting go early lights it back up.
// Already in bed? Holding the bed gets you out again: the room gets lighter instead.
let hold = null;
const getIn = () => say(S.inn[other(me)] ? NIGHT.JOIN : NIGHT.BED);
const drop = () => { if (!hold) return; cancelAnimationFrame(hold.raf); hold.top.style.removeProperty('--p'); hold.top.classList.remove('cu-holding', 'cu-leaving'); hold = null; };
document.addEventListener('pointerdown', (ev) => {
  const b = ev.target.closest?.('.cu-moon'), out = !b && inBed() && ev.target.closest?.('.panel-top.cu:not(.cu-entering)'); if ((!b && !out) || ev.button) return;
  drop(); const h = hold = { moon: !!b, top: b ? b.closest('.panel-top') : out, t: performance.now(), x: ev.clientX, y: ev.clientY }, wait = out ? 350 : 0;
  const tick = () => {
    if (hold !== h) return; const p = Math.max(0, Math.min(1, (performance.now() - h.t - wait) / HOLD));
    if (p || !out) { h.top.classList.add(out ? 'cu-leaving' : 'cu-holding'); h.top.style.setProperty('--p', p); }
    if (p < 1) h.raf = requestAnimationFrame(tick); else { navigator.vibrate?.(20); drop(); if (out) { letGo = Date.now() + 800; say(NIGHT.UP); } else getIn(); }
  };
  tick();
});
addEventListener('pointerup', () => { if (hold?.moon && performance.now() - hold.t < 350) app.hint(); });   // just a tap: say it needs holding
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, drop);
addEventListener('pointermove', (ev) => { if (hold && Math.hypot(ev.clientX - hold.x, ev.clientY - hold.y) > 24) drop(); });
document.addEventListener('contextmenu', (ev) => { if (ev.target.closest?.('.cu, .cu-moon')) ev.preventDefault(); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.closest?.('.cu-moon')) { ev.preventDefault(); getIn(); } });
// The night moves on by itself: bedtime comes, it gets late, morning arrives.
const look = () => { if (!document.hidden && cu.changed()) app.render(); };
setInterval(look, 2e4); document.addEventListener('visibilitychange', look);
