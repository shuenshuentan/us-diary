# The sketched pen border: a hand-drawn line round each box, in a darker shade of that box's colour.
# Writes the rules into style.css between the PEN markers.
import random, re, urllib.parse
from pathlib import Path

def pen(seed):
    r = random.Random(seed); j = lambda a=1.6: (r.random() - .5) * 2 * a
    d = (f"M{8 + j()} {3 + j(1.2)} C{35 + j(3)} {2 + j(1.5)} {65 + j(3)} {4 + j(1.5)} {91 + j()} {3 + j(1.2)} "
         f"Q{97 + j()} {3 + j()} {97 + j(1)} {11 + j()} C{98 + j(1.5)} {35 + j(3)} {96 + j(1.5)} {65 + j(3)} {97 + j(1)} {89 + j()} "
         f"Q{97 + j()} {97 + j()} {90 + j()} {97 + j(1)} C{65 + j(3)} {98 + j(1.5)} {35 + j(3)} {96 + j(1.5)} {10 + j()} {97 + j(1)} "
         f"Q{3 + j()} {97 + j()} {3 + j(1)} {89 + j()} C{2 + j(1.5)} {65 + j(3)} {4 + j(1.5)} {35 + j(3)} {3 + j(1)} {11 + j()} "
         f"Q{3 + j()} {2.5 + j()} {14 + j(2)} {4.5 + j(1.5)}")
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">'
           f'<path d="{d}" fill="none" stroke="#000" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>')
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg) + '")'

def line(vertical, seed):
    r = random.Random(seed); j = lambda: (r.random() - .5) * 3
    d = f"M3 0 C{1.5 + j() * .4} 30 {4.5 + j() * .4} 70 {2.8 + j() * .3} 100" if vertical else f"M0 3 C30 {1 + j() * .4} 70 {5 + j() * .4} 100 {2.5 + j() * .3}"
    vb = "0 0 6 100" if vertical else "0 0 100 6"
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" preserveAspectRatio="none"><path d="{d}" fill="none" stroke="#000" '
           'stroke-width="3.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>')
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg) + '")'

boxes = ['.panel', '.num', '.card', '.go', '.answer', '.cd', '.set', '.been', '.nudge-row', '.past']
rules = [", ".join(f"{b}::after" for b in boxes) + " { content: ''; position: absolute; inset: 0; z-index: 2; pointer-events: none; background: var(--edge, #C9BDA8); -webkit-mask: var(--pen) center / 100% 100% no-repeat; mask: var(--pen) center / 100% 100% no-repeat; }"]
rules.append(", ".join(boxes) + " { position: relative; }")
for i in range(5):
    rules.append(", ".join(f"{b}:nth-child(5n+{i})" for b in boxes) + f" {{ --pen: {pen(i * 13 + 5)}; }}")
rules.append(f".panel {{ --pen: {pen(99)}; }}")
# each box's own darker shade
rules += [
    ".go-love { --edge: #E39DC5; }", ".go-q, .num.hot, .cd.first { --edge: #6D879E; }", ".go-jar { --edge: #AEB87E; }",
    ".go-cd { --edge: #BBAEDB; }", ".go-been { --edge: #D6AD88; }", ".go-watch { --edge: #CFB257; }",
    ".card.sealed { --edge: color-mix(in srgb, var(--c) 72%, #1E1E1E); }",
]
# the lines between the two buttons under Claudia's box
rules.append(".tiles { border-top: 0; background: var(--box); gap: 0; position: relative; }")
rules.append(f".tiles::before, .tiles::after {{ content: ''; position: absolute; z-index: 2; background: #C9BDA8; pointer-events: none; }}")
rules.append(f".tiles::before {{ left: 4%; right: 4%; top: -3px; height: 6px; -webkit-mask: {line(False, 3)} center / 100% 100% no-repeat; mask: {line(False, 3)} center / 100% 100% no-repeat; }}")
rules.append(f".tiles::after {{ top: 10%; bottom: 12%; left: calc(50% - 3px); width: 6px; -webkit-mask: {line(True, 4)} center / 100% 100% no-repeat; mask: {line(True, 4)} center / 100% 100% no-repeat; }}")

css = Path(__file__).resolve().parent.parent / 'style.css'
text = css.read_text()
block = "/* PEN:start (made by tools/pen.py) */\n" + "\n".join(rules) + "\n/* PEN:end */"
text = re.sub(r"\n*/\* PEN:start.*?PEN:end \*/\n?", "\n", text, flags=re.S).rstrip() + "\n\n" + block + "\n"
css.write_text(text)
print(len(rules), 'rules')
