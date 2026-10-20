"""SVG helpers for storyboard sketches (viewBox 320x180) and curve thumbnails.

The board sets the palette once: kit.P.update(ink=..., paper=..., a=..., b=..., accent=...).
Red NOTE marks are directions for the team, never part of the film.
"""
import html
import math

P = {"ink": "#0E1116", "paper": "#EEF0F4", "a": "#6961FF", "b": "#352EFF", "accent": "#F4FF1E"}
NOTE = "#E5484D"
SERIF = "Georgia, 'Times New Roman', serif"
SANS = "'Mona Sans', Helvetica, Arial, sans-serif"
MONO = "'JetBrains Mono', Menlo, monospace"


def T(x, y, s, size=20, fill=None, fam=SERIF, w=400, anchor="middle", it=False, op=1, ls=0, stroke=None):
    """Text. stroke=colour draws an outline instead of a fill."""
    fill = fill or P["paper"]
    st = f' stroke="{stroke}" stroke-width="0.8" fill="none"' if stroke else f' fill="{fill}"'
    ital = ' font-style="italic"' if it else ""
    return (f'<text x="{x}" y="{y}" font-size="{size}" font-family="{fam}" font-weight="{w}"'
            f' text-anchor="{anchor}"{st} opacity="{op}" letter-spacing="{ls}"{ital}>{html.escape(s)}</text>')


def C(x, y, r, fill=None, op=1, stroke=None, dash=False):
    s = f' stroke="{stroke}" stroke-width="1"' if stroke else ""
    d = ' stroke-dasharray="3 2"' if dash else ""
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill or P["a"]}" opacity="{op}"{s}{d}/>'


def R(x, y, w, h, fill=None, rx=0, op=1, stroke=None, dash=False):
    s = f' stroke="{stroke}" stroke-width="1"' if stroke else ""
    d = ' stroke-dasharray="3 2"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill or P["a"]}" opacity="{op}"{s}{d}/>'


def A(d, col=NOTE, dash=True):
    """Direction arrow along an SVG path."""
    da = ' stroke-dasharray="4 3"' if dash else ""
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="1.2"{da} marker-end="url(#ah)"/>'


def N(x, y, s, anchor="start"):
    """Small red note."""
    return T(x, y, s, 7, NOTE, MONO, 500, anchor)


def grain(x, y, w, h, n=40, col=None, seed=1):
    out, a = [], seed * 9301
    for _ in range(n):
        a = (a * 9301 + 49297) % 233280
        px = x + (a / 233280) * w
        a = (a * 9301 + 49297) % 233280
        py = y + (a / 233280) * h
        out.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="0.7" fill="{col or P["b"]}" opacity="0.8"/>')
    return "".join(out)


def riso_dot(x, y, r, seed=1):
    """Element-only riso: misregistered second ink plus grain inside the shape."""
    return C(x + 1.5, y - 1.5, r, P["b"]) + C(x, y, r, P["a"]) + grain(x - r * .7, y - r * .7, r * 1.4, r * 1.4, int(r * 2), P["b"], seed)


def odd(x, y, r, col=None, rot=0, op=0.9):
    """Soft odd shape, built in code (no generation needed)."""
    return (f'<path transform="translate({x} {y}) rotate({rot})" d="M{-r},0 C{-r},{-r * .9} {r * .8},{-r * 1.1} {r},{-r * .1} '
            f'C{r * 1.1},{r * .9} {-r * .7},{r * 1.1} {-r},0 z" fill="{col or P["a"]}" opacity="{op}"/>')


def place(eid, x, y, s=1.0, rot=0, sketch=None, label=True):
    """Stand-in for a generated element: its sketch (local box -20..20) with a riso offset pass, tagged with its id.
    Sketches stay sharp: blur in the board would promise blur the film may not motivate."""
    shape = sketch or f'<rect x="-16" y="-16" width="32" height="32" rx="8" fill="{P["a"]}"/>'
    body = f'<g transform="translate(1.6 -1.6)" opacity="0.55">{shape.replace(P["a"], P["b"])}</g>{shape}'
    out = f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{body}</g>'
    if label:
        out += f'<text x="{x}" y="{y + 24 * s + 7}" font-size="6" font-family="{MONO}" fill="{NOTE}" text-anchor="middle">{eid}</text>'
    return out


def svg(bg, body):
    return (f'<svg viewBox="0 0 320 180" role="img" xmlns="http://www.w3.org/2000/svg">'
            f'<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">'
            f'<path d="M0,0 L8,4 L0,8 z" fill="{NOTE}"/></marker></defs>'
            f'<rect width="320" height="180" fill="{bg}"/>{body}</svg>')


# ---------- curves (same numbers as references/motion-language.md section C) ----------
def _spring(k, c, m, n=36):
    x, v, out, dt = 0.0, 0.0, [], 1 / 24
    for _ in range(n):
        for _ in range(20):
            acc = (-k * (x - 1) - c * v) / m
            v += acc * dt / 20
            x += v * dt / 20
        out.append(x)
    return out


def _bez(p1x, p1y, p2x, p2y, n=36):
    def b(t, a, c):
        return 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * c + t ** 3
    out = []
    for i in range(n):
        X, lo, hi = i / (n - 1), 0, 1
        for _ in range(40):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if b(mid, p1x, p2x) < X else (lo, mid)
        out.append(b(lo, p1y, p2y))
    return out


CURVES = {
    "C1": ("confident land", _spring(220, 26, 1)),
    "C2": ("impact slam", _spring(600, 30, .6, 24)),
    "C3": ("letter pop", _spring(300, 20, 1)),
    "C4": ("calm glide", _bez(.4, .14, .3, 1)),
    "C5": ("tense pull", _bez(.7, 0, .84, 0)),
    "C6": ("whip", _bez(.85, 0, .15, 1, 24)),
    "C7": ("pump and dump", _spring(140, 14, 2.2, 48)),
    "C8": ("wobble after hit", [1 + .35 * math.sin(2 * math.pi * 3 * (i / 24)) * math.exp(-5 * i / 24) for i in range(36)]),
    "C9": ("weightless hover", [.5 + .5 * math.sin(2 * math.pi * .25 * i / 24) for i in range(192)]),
    "C10": ("nervous jitter", [.5 + .25 * math.sin(2 * math.pi * 5.7 * i / 24) + .15 * math.sin(2 * math.pi * 3.1 * i / 24 + 1.3)
                               + .1 * math.sin(2 * math.pi * 1.3 * i / 24 + .4) for i in range(48)]),
    "C11": ("tension chirp", [.5 + .5 * (.3 + .7 * i / 72) * math.sin(2 * math.pi * (1.5 * i / 24 + .75 * (i / 24) ** 2)) for i in range(72)]),
    "C12": ("on twos", [_bez(.4, .14, .3, 1, 17)[min(16, (i // 2) * 2)] for i in range(20)]),
}


def curve_svg(cid):
    name, ys = CURVES[cid]
    lo, hi = min(ys + [0]), max(ys + [1])
    pts = " ".join(f"{4 + 88 * i / (len(ys) - 1):.1f},{32 - 26 * (y - lo) / (hi - lo or 1):.1f}" for i, y in enumerate(ys))
    tgt = 32 - 26 * (1 - lo) / (hi - lo or 1)
    return (f'<figure class="curve"><svg viewBox="0 0 96 36" aria-hidden="true">'
            f'<line x1="4" x2="92" y1="{tgt:.1f}" y2="{tgt:.1f}" class="tgt"/>'
            f'<polyline points="{pts}" class="cv"/></svg>'
            f'<figcaption><b>{cid}</b> {name}</figcaption></figure>')
