// Snow for Christmas: soft flakes drifting down in front of every page, all through December (it stops at midnight as Jan 1 begins), each year.
// ?snow shows it any time. It lives outside #app, so redraws never restart it, and taps go straight through.
// Every flake is the same small six-pointed star in one flat colour, no outline: white in dark mode, just off white in light so it shows on the cream page. Each is
// one element with two CSS animations (falling, swaying), so it stays smooth while the app is busy.
const STAR = 'M0-9V9M-7.8-4.5 7.8 4.5M-7.8 4.5 7.8-4.5';
const FLAKE = `<svg viewBox="-12 -12 24 24"><path d="${STAR}"/></svg>`;
const forced = new URLSearchParams(location.search).has('snow');
const inSeason = (d = new Date()) => forced || d.getMonth() === 11;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const big = matchMedia('(min-width: 700px) and (min-height: 600px)');   // iPad
const rnd = (a, b) => a + Math.random() * (b - a);

function flake(i, n) {
  const near = Math.random();   // nearer flakes are bigger, faster and clearer
  const size = (4.5 + near * 3) * (big.matches ? 1.15 : 1);
  const fall = 19 - near * 8 + rnd(-1, 1), sway = rnd(3, 5.5);
  const f = document.createElement('i');
  f.className = 'fl';
  // spread evenly across, and already part-way down, so it's snowing from the first moment
  f.style.cssText = `left:${((i * .618 % 1) * 100 + rnd(-50, 50) / n).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;opacity:${(.85 + near * .15).toFixed(2)};--sway:${rnd(8, 22).toFixed(0)}px;animation-duration:${fall.toFixed(1)}s,${sway.toFixed(1)}s;animation-delay:${(-rnd(0, fall)).toFixed(1)}s,${(-rnd(0, sway * 2)).toFixed(1)}s`;
  f.innerHTML = FLAKE;
  return f;
}
export function setupSnow() {
  const sync = () => {
    const on = inSeason() && !still.matches, was = document.querySelector('.snow'), n = big.matches ? 95 : 50;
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
  setInterval(sync, 30000);   // and right on New Year's midnight if you're both looking at it
}
