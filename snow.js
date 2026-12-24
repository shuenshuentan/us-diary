// Snow for Christmas: soft flakes drifting down in front of every page, from Dec 1 to Reyes (Jan 6), each year.
// ?snow shows it any time. It lives outside #app, so redraws never restart it, and taps go straight through.
// Each flake is two CSS transforms (falling, swaying), so it stays smooth while the app is busy.
const FLAKE = '<svg viewBox="-12 -12 24 24">' + [0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="M0 0V-10M-3.2-8.6 0-5.8 3-8.8"/>`).join('') + '</svg>';
const forced = new URLSearchParams(location.search).has('snow');
const inSeason = (d = new Date()) => forced || d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const big = matchMedia('(min-width: 700px) and (min-height: 600px)');   // iPad
const rnd = (a, b) => a + Math.random() * (b - a);

function flake(i, n) {
  const drawn = i % 5 === 0;   // one in five is a hand-drawn snowflake, the rest are soft dots
  const near = Math.random();   // nearer flakes are bigger, faster and clearer
  const size = (drawn ? 11 + near * 7 : 3 + near * 5) * (big.matches ? 1.2 : 1);
  const fall = 19 - near * 8 + rnd(-1, 1), sway = rnd(3, 5.5);
  const f = document.createElement('i');
  f.className = drawn ? 'fl fl-drawn' : 'fl';
  // spread evenly across, and already part-way down, so it's snowing from the first moment
  f.style.cssText = `left:${((i * .618 % 1) * 100 + rnd(-50, 50) / n).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;opacity:${(.5 + near * .4).toFixed(2)};animation-duration:${fall.toFixed(1)}s;animation-delay:${(-rnd(0, fall)).toFixed(1)}s`;
  f.innerHTML = `<b style="--sway:${rnd(8, 22).toFixed(0)}px;animation-duration:${sway.toFixed(1)}s;animation-delay:${(-rnd(0, sway * 2)).toFixed(1)}s">${drawn ? FLAKE : ''}</b>`;
  return f;
}
export function setupSnow() {
  const sync = () => {
    const on = inSeason() && !still.matches, was = document.querySelector('.snow'), n = big.matches ? 46 : 26;
    if (was && on && was.childElementCount === n) return;
    was?.remove();
    if (!on) return;
    const box = document.createElement('div');
    box.className = 'snow'; box.setAttribute('aria-hidden', 'true');
    box.append(...Array.from({ length: n }, (_, i) => flake(i, n)));
    document.body.append(box);
  };
  sync();
  still.addEventListener('change', sync); big.addEventListener('change', sync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });   // the season can start or end while it's open
}
