"""Builds the storyboard page and the element prompt sheet from board.py.

Usage: python3 -I build.py [out_dir] [sheet_url]
  out_dir   where storyboard.html and elements-sheet.html go (default: here)
  sheet_url published URL of the element sheet, so asset links on the board work

Publish both pages for the user (HTML artifact or the publish skill) and wait
for their picks on every "Pick one" block before going on.
"""
import html
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import board as B  # noqa: E402
from kit import P, curve_svg, place  # noqa: E402

OUT = sys.argv[1] if len(sys.argv) > 1 else HERE
SHEET_URL = sys.argv[2] if len(sys.argv) > 2 else "elements-sheet.html"
INK, PAPER = P["ink"], P["paper"]


def strip():
    parts = []
    for s in B.S:
        a, b = s["f"]
        fg = INK if s["bg"] == PAPER else PAPER
        parts.append(f'<a class="seg" href="#s{s["id"]}" style="flex:{b - a};background:{s["bg"]}" '
                     f'title="{s["id"]} {html.escape(s["name"])}"><span style="color:{fg}">{s["id"]}</span></a>')
    return "".join(parts)


def with_els(s):
    sv = s["svg"]
    back, front = B.ELS.get(s["id"], ("", ""))
    bgr = f'<rect width="320" height="180" fill="{s["bg"]}"/>'
    return sv.replace(bgr, bgr + back, 1).replace("</svg>", front + "</svg>")


def elist(s):
    used = "".join(B.ELS.get(s["id"], ("", "")))
    ids = sorted(e for e in B.ELEMENTS if f">{e}</text>" in used)
    if not ids:
        return "code only"
    return ", ".join(f'<a href="{SHEET_URL}#{e.lower()}">{e} {html.escape(B.ELEMENTS[e][0])}</a>' for e in ids)


def card(s):
    a, b = s["f"]
    li = lambda xs: "".join(f"<li>{html.escape(x)}</li>" for x in xs)  # noqa: E731
    opt = ""
    if s.get("options"):
        items = [f'<div class="opt">{f"<div class=sk>{sv}</div>" if sv else ""}<h4>{html.escape(t)}</h4><p>{html.escape(d)}</p></div>'
                 for t, d, sv in B.OPTS[s["options"]]]
        opt = f'<div class="opts"><h3>Pick one</h3><div class="optgrid">{"".join(items)}</div></div>'
    badge = ' <span class="badge">designed</span>' if s["id"] in B.TRANS else ""
    return f'''
<article class="sc" id="s{s["id"]}">
  <div class="sk main">{with_els(s)}</div>
  <div class="meta">
    <div class="top"><span class="num">{s["id"]}</span><h2>{html.escape(s["name"])}</h2>
      <span class="tc">{s["t"]} · {(b - a) / B.FPS:.1f}s · f{a}–{b}</span></div>
    <div class="cols">
      <div><h3>On screen</h3><ul class="words">{li(s["words"])}</ul></div>
      <div><h3>Motion</h3><ul>{li(s["motion"])}</ul></div>
    </div>
    <div class="curves">{"".join(curve_svg(c) for c in s["curves"])}</div>
    <dl class="row">
      <div><dt>Out</dt><dd>{html.escape(s["out"])}{badge}</dd></div>
      <div><dt>Sound</dt><dd>{html.escape(s["sound"])}</dd></div>
      <div><dt>Assets</dt><dd>{elist(s)}</dd></div>
      <div><dt>Fact</dt><dd>{html.escape(s["facts"])}</dd></div>
    </dl>
  </div>
  {opt}
</article>'''


def page():
    out, last = [], None
    for s in B.S:
        if s["sec"] != last:
            out.append(f'<h2 class="sect">{html.escape(s["sec"])}</h2>')
            last = s["sec"]
        out.append(card(s))
    rows = "".join(f'<tr><td class="n">{s["id"]}</td><td class="t">{s["t"]}</td><td>{"<br>".join(html.escape(w) for w in s["words"])}</td>'
                   f'<td class="why">{html.escape(B.COPY_NOTES.get(s["id"], ""))}</td></tr>' for s in B.S)
    legend = "".join(f'<span><i style="background:{c}"></i>{html.escape(t)}</span>' for c, t in B.LEGEND)
    total = sum(s["f"][1] - s["f"][0] for s in B.S)
    tpl = open(os.path.join(HERE, "template.html")).read()
    for k, v in {
        "<!--PAGE_TITLE-->": html.escape(B.PAGE_TITLE), "<!--TITLE-->": html.escape(B.TITLE),
        "<!--INTRO-->": f"{len(B.S)} screens, {total / B.FPS:.0f} seconds at {B.FPS}fps. " + html.escape(B.INTRO),
        "<!--STORY-->": html.escape(B.STORY), "<!--STRIP-->": strip(), "<!--LEGEND-->": legend,
        "<!--RULES-->": "".join(f"<li>{html.escape(r)}</li>" for r in B.RULES),
        "<!--SCRIPT-->": rows, "<!--SCENES-->": "\n".join(out),
        "<!--ASSETS-->": f'{len(B.ELEMENTS)} generated objects, each a transparent PNG with its own prompt: '
                         f'<a href="{SHEET_URL}">open the prompt sheet</a>. In the sketches they show as rough stand-ins tagged with their id.',
        "--ink-c": INK, "--paper-c": PAPER, "--a-c": P["a"], "--b-c": P["b"],
    }.items():
        tpl = tpl.replace(k, v)
    return tpl


def sheet():
    cards = []
    for eid, (name, screens, depth, size, subj, note, sketch) in B.ELEMENTS.items():
        w, h = map(int, size.split("x"))
        prompt = f"{B.STYLE}\n\nOBJECT: {subj}"
        prev = f'<svg viewBox="-30 -30 60 60" class="pv">{place(eid, 0, 0, 1, 0, sketch, False)}</svg>'
        aspect = "1:1" if w == h else ("3:2" if w > h else "2:3")
        cards.append(f'''<article class="card" id="{eid.lower()}"><div class="head">{prev}<div><span class="id">{eid}</span><h2>{html.escape(name)}</h2>
<p class="note">Screens {screens} · {depth} layer · {html.escape(note)}</p></div></div>
<dl class="spec"><div><dt>Generate at</dt><dd class="num">{w} × {h}</dd></div><div><dt>Aspect</dt><dd class="num">{aspect}</dd></div>
<div><dt>Format</dt><dd>PNG, transparent</dd></div><div><dt>File name</dt><dd class="num">{eid}.png</dd></div></dl>
<div class="pbar"><span>Prompt</span><button type="button" class="copy" data-for="p-{eid}">Copy prompt</button></div>
<pre id="p-{eid}" class="prompt">{html.escape(prompt)}</pre></article>''')
    tpl = open(os.path.join(HERE, "sheet-template.html")).read()
    for k, v in {
        "<!--SHEET_TITLE-->": html.escape(B.SHEET_TITLE), "<!--H1-->": html.escape(B.SHEET_H1),
        "<!--DIR-->": html.escape(B.ELEMENT_DIR), "<!--CARDS-->": "\n".join(cards),
        "<!--CHECKS-->": "".join(f"<li>{html.escape(c)}</li>" for c in B.CHECKS),
    }.items():
        tpl = tpl.replace(k, v)
    return tpl


os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, "storyboard.html"), "w").write(page())
open(os.path.join(OUT, "elements-sheet.html"), "w").write(sheet())
print(len(B.S), "scenes,", sum(s["f"][1] - s["f"][0] for s in B.S), "frames,", len(B.ELEMENTS), "elements ->", OUT)
