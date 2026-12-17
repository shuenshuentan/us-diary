# Builds a smooth cloud outline: bumps joined by small rounded dips (fillets) instead of sharp V's.
import math
def fmt(v): return f"{v:.1f}".rstrip('0').rstrip('.')
def cloud(bumps, f, left_x, right_x, corner, bottom=200):
    pts = []
    # fillet between consecutive bumps
    joins = []
    for (c1, c2) in zip(bumps, bumps[1:]):
        (x1, y1, r1), (x2, y2, r2) = c1, c2
        a, b = r1 + f, r2 + f
        dx, dy = x2 - x1, y2 - y1; d = math.hypot(dx, dy)
        # point along the line and offset upward (outside, in the dip)
        t = (a * a - b * b + d * d) / (2 * d)
        h = math.sqrt(max(a * a - t * t, 0))
        mx, my = x1 + dx * t / d, y1 + dy * t / d
        # perpendicular pointing up (negative y)
        px, py = -dy / d, dx / d
        if py > 0: px, py = -px, -py
        fx, fy = mx + px * h, my + py * h
        t1 = (x1 + (fx - x1) * r1 / a, y1 + (fy - y1) * r1 / a)
        t2 = (x2 + (fx - x2) * r2 / b, y2 + (fy - y2) * r2 / b)
        joins.append((t1, t2))
    x0, y0, r0 = bumps[0]
    xn, yn, rn = bumps[-1]
    path = []
    if corner:
        path.append(f"M{fmt(left_x + corner)} {bottom} A{corner} {corner} 0 0 1 {fmt(left_x)} {fmt(bottom - corner)}")
    else:
        path.append(f"M{fmt(left_x)} {bottom}")
    # up the left side to the first bump's side
    start = (left_x, y0) if left_x <= x0 - r0 + .01 else None
    sx, sy = x0 - r0, y0
    path.append(f"L{fmt(left_x)} {fmt(sy)}" if abs(left_x - sx) < .01 else f"L{fmt(left_x)} {fmt(sy)} L{fmt(sx)} {fmt(sy)}")
    cur = (sx, sy)
    def arc(r, p, large=0, sweep=1): return f"A{fmt(r)} {fmt(r)} 0 {large} {sweep} {fmt(p[0])} {fmt(p[1])}"
    def ang(c, p): return math.atan2(p[1] - c[1], p[0] - c[0])
    for i, (cx, cy, r) in enumerate(bumps):
        end = joins[i][0] if i < len(joins) else (cx + r, cy)
        a0, a1 = ang((cx, cy), cur), ang((cx, cy), end)
        sweepang = (a1 - a0) % (2 * math.pi)
        path.append(arc(r, end, 1 if sweepang > math.pi else 0, 1))
        if i < len(joins):
            path.append(arc(f, joins[i][1], 0, 0))
            cur = joins[i][1]
    ex = xn + rn
    path.append(f"L{fmt(right_x)} {fmt(yn)}" if abs(right_x - ex) > .01 else "")
    if corner:
        path.append(f"L{fmt(right_x)} {fmt(bottom - corner)} A{corner} {corner} 0 0 1 {fmt(right_x - corner)} {bottom}")
    else:
        path.append(f"L{fmt(right_x)} {bottom}")
    path.append("Z")
    return " ".join(p for p in path if p)

small = cloud([(30, 180, 22), (44, 146, 26), (84, 110, 38), (136, 104, 34), (162, 140, 28), (174, 178, 22)], f=5, left_x=8, right_x=196, corner=12)
wide = cloud([(10, 132, 42), (66, 90, 42), (134, 80, 46), (192, 122, 40)], f=6, left_x=-32, right_x=232, corner=0)
print(small); print(wide)
open('/home/claude/cloudgen/test.html','w').write(f'''<body style="margin:0;background:#F8F5F0;display:flex;gap:20px;padding:20px">
<svg width="400" height="400" viewBox="0 0 200 200"><path d="{small}" fill="#F98DCB"/></svg>
<svg width="400" height="400" viewBox="0 0 200 200" style="background:#fff"><path d="{wide}" fill="#F98DCB"/></svg></body>''')
