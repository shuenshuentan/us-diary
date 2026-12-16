# Makes the hand-drawn box shapes. Each box gets its own wonky outline (uneven corners, sides that
# bow in and out) and a slight tilt. Writes them into style.css between the WONKY markers.
import random, re, urllib.parse
from pathlib import Path

def outline(seed, r=26, amp=10, w=200, h=200):
    # Edges only ever wobble inwards (a box can't paint outside itself), so text near the edge stays visible.
    rnd = random.Random(seed)
    v = lambda k=1: rnd.random() * amp * k            # inward amount
    b = lambda: (rnd.random() - .35) * amp * 1.7      # how much a side bows in (mostly) or flattens
    j = lambda k=1: (rnd.random() - .5) * 2 * amp * k
    rs = [max(10, r + j(1.6)) for _ in range(4)]
    p = [f"M{rs[0] + v(.6):.1f} {v(.7):.1f}",
         f"Q{w * .5 + j(2.5):.1f} {b():.1f} {w - rs[1] - v(.6):.1f} {v(.7):.1f}",
         f"Q{w - v(.3):.1f} {v(.3):.1f} {w - v(.7):.1f} {rs[1] + v(.6):.1f}",
         f"Q{w - b():.1f} {h * .5 + j(2.5):.1f} {w - v(.7):.1f} {h - rs[2] - v(.6):.1f}",
         f"Q{w - v(.3):.1f} {h - v(.3):.1f} {w - rs[2] - v(.6):.1f} {h - v(.7):.1f}",
         f"Q{w * .5 + j(2.5):.1f} {h - b():.1f} {rs[3] + v(.6):.1f} {h - v(.7):.1f}",
         f"Q{v(.3):.1f} {h - v(.3):.1f} {v(.7):.1f} {h - rs[3] - v(.6):.1f}",
         f"Q{b():.1f} {h * .5 + j(2.5):.1f} {v(.7):.1f} {rs[0] + v(.6):.1f}",
         f"Q{v(.3):.1f} {v(.3):.1f} {rs[0] + v(.6):.1f} {v(.7):.1f}Z"]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="none"><path d="{"".join(p)}"/></svg>'
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg) + '")'

rules, n = [], 0
def wonky(sel, r=26, amp=10, tilt=1.0):
    global n
    n += 1
    m = outline(n * 31 + 7, r, amp)
    rot = ((n * 37) % 9 - 4) * .45 * tilt
    rules.append(f"{sel}{{-webkit-mask-image:{m};mask-image:{m};-webkit-mask-size:100% 100%;mask-size:100% 100%;border-radius:0!important;rotate:{rot:.2f}deg}}")

wonky('.panel-top', 30, 8, .5)
wonky('.tiles-2 button:nth-child(1)', 24, 12)
wonky('.tiles-2 button:nth-child(2)', 30, 12)
wonky('.go-love', 30, 9, .6)
for i in range(1, 6): wonky(f'.gos .go:nth-child({i})', 20 + i * 5, 12)
for i in range(1, 3): wonky(f'.nums .num:nth-child({i})', 26, 12)
for i in range(3): wonky(f'.feed .card:nth-of-type(3n+{i})', 26, 8, .4)
for i in range(2): wonky(f'.feed .nudge-row:nth-of-type(2n+{i})', 40, 9, .4)
for i in range(3): wonky(f'.being-body .thing:nth-child(3n+{i})', 24, 10, .7)
for i in range(4): wonky(f'.cd-grid .cd:nth-child(4n+{i})', 24, 12)
for i in range(3): wonky(f'.watch-list .watch:nth-child(3n+{i})', 20, 9, .4)
for i in range(3): wonky(f'.been:nth-of-type(3n+{i})', 20, 9, .4)
for i in range(2): wonky(f'.answers .answer:nth-child(2n+{i})', 24, 9, .4)
for i in range(4): wonky(f'.sets .set:nth-child(4n+{i})', 24, 9, .4)
for sel in ['.watch-pick', '.cal-row', '.jar-stage', '.past']: wonky(sel, 26, 9, .4)

css = Path(__file__).resolve().parent.parent / 'style.css'
text = css.read_text()
block = "/* WONKY:start (made by tools/wobble.py) */\n" + "\n".join(rules) + "\n.panel { background: none; overflow: visible; }\n.panel-top { background: var(--box); }\n.tiles { margin-top: 8px; gap: 8px; background: none; border: 0; }\n.tiles-2 button { border-radius: 0; }\n/* WONKY:end */"
text = re.sub(r"/\* WONKY:start.*?WONKY:end \*/", "", text, flags=re.S).rstrip() + "\n\n" + block + "\n"
css.write_text(text)
print(len(rules), 'shapes')
