"""
Four SVG charts for the report, hand-written like the rest of the portfolio:
validated reference palette, light and dark steps inside each file, a <title> on every mark.
"""
from html import escape

STYLE = """<style>
  svg { --surface:#ffffff; --ink:#1d1d1f; --ink2:#424245; --muted:#6e6e73; --grid:#e8e8ed; --axis:#d2d2d7;
        --s1:#0071e3; --s2:#ff9500; --s3:#34c759; --base:#1d1d1f; --up:#d70015; --down:#0071e3; }
  @media (prefers-color-scheme: dark) {
    svg { --surface:#15171c; --ink:#f5f5f7; --ink2:#c7c9d1; --muted:#8b8f9a; --grid:#23262e; --axis:#343844;
          --s1:#4f8cff; --s2:#ff9f0a; --s3:#32d74b; --base:#f5f5f7; --up:#ff6961; --down:#4f8cff; }
  }
  text { font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", sans-serif; fill: var(--ink2); font-size: 12px; }
  .title { fill: var(--ink); font-size: 17px; font-weight: 700; letter-spacing: -.01em; }
  .muted { fill: var(--muted); font-size: 11px; }
  .val { fill: var(--ink); font-variant-numeric: tabular-nums; paint-order: stroke; stroke: var(--surface);
         stroke-width: 4px; stroke-linejoin: round; }
  .inbar { fill: #ffffff; font-weight: 600; font-variant-numeric: tabular-nums; }
</style>"""


def _svg(w, h, body, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" '
            f'aria-label="{escape(label)}">{STYLE}<rect width="{w}" height="{h}" rx="16" fill="var(--surface)"/>'
            f'{"".join(body)}</svg>\n')



def _scale(d0, d1, r0, r1):
    return lambda v: r0 + (v - d0) / (d1 - d0) * (r1 - r0)


def pct(x, d=0):
    return f"{x * 100:.{d}f}%"


def architecture(cells, families, title, subtitle):
    """cells: {(grade, family): [(title, boundary)]}; grades from the top down, one column per family."""
    grades = sorted({g for g, _ in cells} | set(range(1, max(g for g, _ in cells) + 1)), reverse=True)
    W, top, row = 1060, 104, 46
    x0 = 70
    cw = (W - x0 - 20) / len(families)
    H = top + row * len(grades) + 50
    body = [f'<text class="title" x="24" y="34">{escape(title)}</text>',
            f'<text x="24" y="56">{escape(subtitle)}</text>']
    for j, f in enumerate(families):
        body.append(f'<text x="{x0 + cw * j + cw / 2:.1f}" y="{top - 12}" text-anchor="middle" '
                    f'style="font-weight:600">{escape(f)}</text>')
    for i, g in enumerate(grades):
        y = top + i * row
        body.append(f'<text x="{x0 - 14}" y="{y + row / 2 + 4:.1f}" text-anchor="end" style="font-weight:600">{g}</text>')
        body.append(f'<line x1="{x0}" y1="{y:.1f}" x2="{W - 20}" y2="{y:.1f}" stroke="var(--grid)"/>')
        for j, f in enumerate(families):
            items = cells.get((g, f), [])
            for k, (t, edge) in enumerate(items):
                h = (row - 8) / len(items)
                ry = y + 4 + k * h
                fill = "var(--s2)" if edge else "var(--s1)"
                body.append(f'<rect x="{x0 + cw * j + 4:.1f}" y="{ry:.1f}" width="{cw - 8:.1f}" height="{h - 2:.1f}" '
                            f'rx="6" fill="{fill}" opacity="{0.9 if edge else 0.16}"><title>{escape(t)}: grade {g}'
                            f'{" (near a break: back to the committee)" if edge else ""}</title></rect>')
                cls = "inbar" if edge else ""
                size = 11.5 if len(t) < 24 else 10.5
                body.append(f'<text class="{cls}" x="{x0 + cw * j + cw / 2:.1f}" y="{ry + h / 2 + 3:.1f}" '
                            f'text-anchor="middle" style="font-size:{size}px">{escape(t)}</text>')
    body.append(f'<text class="muted" x="24" y="{H - 30}">Grade</text>')
    ly = H - 18
    body.append(f'<rect x="{x0}" y="{ly - 10}" width="22" height="12" rx="3" fill="var(--s1)" opacity="0.16"/>'
                f'<text class="muted" x="{x0 + 28}" y="{ly}">role in its grade</text>')
    body.append(f'<rect x="{x0 + 160}" y="{ly - 10}" width="22" height="12" rx="3" fill="var(--s2)" opacity="0.9"/>'
                f'<text class="muted" x="{x0 + 188}" y="{ly}">within 10 points of a break: back to the committee</text>')
    return _svg(W, H, body, title)


def points_by_level(rows, breaks, families, title, subtitle):
    """rows: (family, level number, points, boundary). One row per family, a dot per level, grades as bands."""
    W, top, band = 860, 110, 52
    H = top + band * len(families) + 40
    x0, x1 = 150, W - 30
    lo, hi = breaks[0] - 75, breaks[-1] + 90
    x = _scale(lo, hi, x0, x1)
    body = [f'<text class="title" x="24" y="34">{escape(title)}</text>',
            f'<text x="24" y="56">{escape(subtitle)}</text>']
    edges = [lo] + list(breaks) + [hi]
    for g in range(len(edges) - 1):
        if g % 2 == 0:
            body.append(f'<rect x="{x(edges[g]):.1f}" y="{top - 24}" width="{x(edges[g + 1]) - x(edges[g]):.1f}" '
                        f'height="{band * len(families) + 24}" fill="var(--grid)" opacity="0.6"/>')
        body.append(f'<text class="muted" x="{(x(edges[g]) + x(edges[g + 1])) / 2:.1f}" y="{top - 8}" '
                    f'text-anchor="middle">grade {g + 1}</text>')
    for v in breaks:
        body.append(f'<text class="muted" x="{x(v):.1f}" y="{H - 16}" text-anchor="middle">{v}</text>')
    body.append(f'<text class="muted" x="{x0 - 12}" y="{H - 16}" text-anchor="end">points</text>')
    for i, f in enumerate(families):
        y = top + i * band + band / 2
        body.append(f'<text x="{x0 - 12}" y="{y + 4:.1f}" text-anchor="end">{escape(f)}</text>')
        body.append(f'<line x1="{x0}" y1="{y:.1f}" x2="{x1}" y2="{y:.1f}" stroke="var(--axis)"/>')
        for fam, n, p, e in sorted(rows):
            if fam != f:
                continue
            fill = "var(--s2)" if e else "var(--s1)"
            body.append(f'<circle cx="{x(p):.1f}" cy="{y:.1f}" r="{7 if e else 5.5}" fill="{fill}" '
                        f'stroke="var(--surface)" stroke-width="1.5"><title>{escape(f)} L{n}: {p:.0f} points'
                        f'{" (near a break)" if e else ""}</title></circle>')
            body.append(f'<text class="val" x="{x(p):.1f}" y="{y - 11:.1f}" text-anchor="middle" '
                        f'style="font-size:11px">L{n}</text>')
    return _svg(W, H, body, title)


def leave_one_out(rows, title, subtitle):
    """rows: (subfactor label, share lost women-dominated, men-dominated). Paired bars."""
    W, top, band = 720, 112, 52
    H = top + band * len(rows) + 30
    x0, x1 = 250, W - 70
    hi = max(max(a, b) for _, a, b in rows) * 1.15
    x = _scale(0, hi, x0, x1)
    body = [f'<text class="title" x="24" y="34">{escape(title)}</text>',
            f'<text x="24" y="56">{escape(subtitle)}</text>']
    for k, (name, c) in enumerate((("Women-dominated roles", "var(--s2)"), ("Men-dominated roles", "var(--s1)"))):
        lx = x0 + k * 200
        body.append(f'<rect x="{lx}" y="78" width="12" height="12" rx="2" fill="{c}"/><text x="{lx + 18}" y="88">{name}</text>')
    for i, (label, a, b) in enumerate(rows):
        yy = top + i * band
        body.append(f'<text x="{x0 - 12}" y="{yy + 24}" text-anchor="end">{escape(label)}</text>')
        for k, (v, c, who) in enumerate(((a, "var(--s2)", "women-dominated"), (b, "var(--s1)", "men-dominated"))):
            ry = yy + 4 + k * 20
            body.append(f'<rect x="{x0}" y="{ry}" width="{max(x(v) - x0, 1):.1f}" height="17" rx="3" fill="{c}">'
                        f'<title>{escape(label)}: {who} roles lose {pct(v, 1)} of their points</title></rect>')
            body.append(f'<text class="val" x="{x(v) + 8:.1f}" y="{ry + 13}">{pct(v, 1)}</text>')
    return _svg(W, H, body, title)


def rank_shift(rows, title, subtitle):
    """rows: (role, kit rank, new rank, women's share). Slope from the kit's order to this one."""
    W, H = 720, 620
    xa, xb, y0, y1 = 250, 470, 100, H - 40
    n = max(max(a, b) for _, a, b, _ in rows)
    y = _scale(1, n, y0, y1)
    body = [f'<text class="title" x="24" y="34">{escape(title)}</text>',
            f'<text x="24" y="56">{escape(subtitle)}</text>',
            f'<text class="muted" x="{xa}" y="{y0 - 16}" text-anchor="middle">four factors (kit)</text>',
            f'<text class="muted" x="{xb}" y="{y0 - 16}" text-anchor="middle">14 subfactors</text>']
    for role, a, b, w in rows:
        moved = abs(a - b) >= 3
        c = "var(--s2)" if b < a else "var(--s1)" if b > a else "var(--axis)"
        body.append(f'<line x1="{xa}" y1="{y(a):.1f}" x2="{xb}" y2="{y(b):.1f}" stroke="{c if moved else "var(--axis)"}" '
                    f'stroke-width="{2.2 if moved else 1}"><title>{escape(role)}: rank {a} to {b}, '
                    f'{pct(w)} women</title></line>')
        if moved:
            body.append(f'<text x="{xb + 10}" y="{y(b) + 4:.1f}" style="font-size:11px">{escape(role)} '
                        f'({"+" if b < a else "−"}{abs(a - b)})</text>')
    body.append(f'<text class="muted" x="{xa - 10}" y="{y(1) + 4:.1f}" text-anchor="end">rank 1</text>')
    body.append(f'<text class="muted" x="{xa - 10}" y="{y(n) + 4:.1f}" text-anchor="end">rank {n}</text>')
    return _svg(W, H, body, title)
