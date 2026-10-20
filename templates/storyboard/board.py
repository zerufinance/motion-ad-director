"""The film's board: the only file you edit. build.py turns it into two pages.

This example is a 20-second teaser for a made-up budgeting app called "Tally".
Replace everything. Keep the shape: every scene names its words, motion
(technique ids A/B/F), curves (C ids), transition out, sound, fact id and assets.
"""
from kit import A, C, N, P, R, T, MONO, SANS, SERIF, odd, place, riso_dot, svg

P.update(ink="#101114", paper="#F2F0EA", a="#FF5A36", b="#C2341A", accent="#3DDC97")
INK, PAPER, IA, IB = P["ink"], P["paper"], P["a"], P["b"]

TITLE = "Tally teaser, screen by screen"
PAGE_TITLE = "Tally Storyboard"
FPS = 24
STORY = "Your money leaves in small bites. You never see the bites. Now you can."
INTRO = ("Sketches show each screen at its key moment. Red marks are directions for us, not part of the film. "
         "Each screen names its text technique (A), transition (B) and curve (C) from the motion language.")
RULES = [
    "Frame 0 is already moving. No fades, no cross-dissolves anywhere.",
    "Hard cuts inside a section; a designed transition only between sections.",
    "Every entrance differs from the one before it. One hero motion per screen.",
    "Texture only on objects and shapes. Never on the background, never inside letters.",
    "The accent colour appears once, on the logo at the end.",
]
LEGEND = [(PAPER, "light screen"), (INK, "dark screen"), (IA, "colour flip")]

# ---------- generated elements ----------
# Style block: one per film, pasted above every element prompt. See references/element-prompts.md.
STYLE = (f"Risograph print illustration of a single object, printed in two inks: {IA} and {IB}, with {INK} for the few line "
         "details. White paper shows through as the highlight colour. Visible riso grain, coarse halftone dots in the shaded areas, "
         f"and a slight misregistration: the {IB} pass sits 3 pixels up and to the right, showing as a thin sliver on one side of "
         "each shape. Flat cut-paper shapes, bold simple silhouette that reads at thumbnail size, slightly chunky toy-like "
         "proportions. No gradients, no glow, no soft shadows, no 3D render, no photo realism, no extra colours. No text, letters, "
         "numbers or logos anywhere. One object only, centred, with about 10% empty margin on every side, nothing touching the "
         "edges, no ground shadow. Transparent background.")
ELEMENT_DIR = "elements/raw/"

# id: (name, screens, layer, size, subject, motion note, sketch in local box -20..20 or None)
ELEMENTS = {
    "E01": ("Coin", "01, 02", "mid", "1024x1024",
            "A plain round coin seen straight on, thick rim, a simple star-shaped emboss in the centre, no letters.",
            "Hovers out of step with its copies (F2); one copy gets bitten.",
            f'<circle r="15" fill="{IA}"/><circle r="11" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>'),
    "E02": ("Wallet", "02", "near", "1536x1024",
            "A soft leather wallet lying open, seen from the front, a little worn at the corners, empty.",
            "Enters from the left on an F1 arc, lands on C1, coins leak out of it.",
            f'<rect x="-18" y="-10" width="36" height="22" rx="4" fill="{IA}"/><rect x="-18" y="-10" width="36" height="6" fill="{IB}"/>'),
    "E03": ("Magnifying glass", "03", "near", "1024x1536",
            "A magnifying glass held at an angle, thick round rim, short handle, the lens a flat pale shape.",
            "Swings in on an arc and stops over the number; the camera pushes through its lens (B5).",
            f'<circle cy="-6" r="12" fill="none" stroke="{IA}" stroke-width="5"/><rect x="-3" y="6" width="6" height="14" rx="2" fill="{INK}"/>'),
}

# ---------- scenes ----------
S = []


def scene(**k):
    S.append(k)


scene(id="01", sec="The problem", t="0:00", f=(0, 60), bg=PAPER, name="Small bites",
      words=["$4.99", "$2.49", "$11.99"],
      motion=["Frame 0 moving: $4.99 slams in (A9 split and slide, C2)",
              "Hard cut, same frame: the number jumps to $2.49, then $11.99, 10 frames each (jump cut)",
              "A coin (E01) hovers at the right; on each cut a bite appears in it"],
      curves=["C2", "C9"], out="Hard cut + colour flip", sound="Dry tick on each cut. A small crunch on each bite.",
      facts="F01", options="hook",
      svg=svg(PAPER, T(130, 104, "$4.99", 54, INK, MONO, 700) + N(40, 150, "jump cut x3, 10f each") +
              A("M200,60 C220,50 240,50 250,62")))

scene(id="02", sec="The problem", t="0:02.5", f=(60, 156), bg=IA, name="Leaking",
      words=["you never see", "the bites."],
      motion=["The wallet (E02) arcs in from the left and lands (F1, C1)",
              "Coins leak from it and fall on C5, leaving frame",
              "Two lines rise from their baselines, 3 frames apart (A10)"],
      curves=["C1", "C5"], out="Push through the magnifying lens (B5)", sound="Soft leather thud on land. Coins tinkle away.",
      facts="-",
      svg=svg(IA, T(220, 84, "you never see", 18, PAPER, SERIF) + T(220, 108, "the bites.", 18, PAPER, SERIF, it=True) +
              riso_dot(70, 140, 6) + riso_dot(84, 160, 5, 2) + A("M60,120 L70,150")))

scene(id="03", sec="The turn", t="0:06.5", f=(156, 336), bg=PAPER, name="Now you can",
      words=["$38.46", "a month."],
      motion=["Inside the lens: the bites add up, the counter rolls to $38.46 (A15 on C4)",
              "Hold 72 frames; slow push 2% per second (D)",
              "a month. lands under it in italic (C1)"],
      curves=["C4", "C1"], out="Hard cut to black, 4 frames", sound="Music drops away. Room tone. One low note on the land.",
      facts="F02",
      svg=svg(PAPER, T(160, 96, "$38.46", 50, INK, MONO, 700) + T(160, 128, "a month.", 16, INK, SERIF, it=True) +
              C(160, 86, 70, "none", 1, IA) + N(230, 168, "hold 72f, push 2%/s")))

scene(id="04", sec="The end", t="0:14", f=(336, 480), bg=INK, name="The mark",
      words=["Tally"],
      motion=["A dot holds 24 frames, then morphs into the logo (A17, C1). The accent colour lands here only",
              "Wordmark rises beside it (A10). Hold to the end"],
      curves=["C1"], out="End", sound="One bright spark on the morph, a warm low hit under the wordmark.",
      facts="-", options="end",
      svg=svg(INK, C(110, 90, 12, P["accent"]) + T(190, 102, "Tally", 32, PAPER, SANS, 800)))

# elements per screen: (behind type, in front of type)
ELS = {
    "01": (odd(300, 18, 20, IB, 20), place("E01", 270, 110, 1.5, 0, ELEMENTS["E01"][6])),
    "02": ("", place("E02", 60, 100, 1.6, -8, ELEMENTS["E02"][6])),
    "03": ("", place("E03", 270, 40, 1.0, 20, ELEMENTS["E03"][6])),
}
TRANS = {"02": "B5", "03": "black"}  # designed transitions get a badge
COPY_NOTES = {"01": "Three prices, no verbs. The bites do the talking.", "03": "The film's only long hold."}

OPTS = {
    "hook": [
        ("A · Prices only (recommended)", "Fastest read, pure type.", None),
        ("B · Bitten coin first", "The coin opens the film; the price lands on the first bite.", None),
    ],
    "end": [
        ("A · Logo + wordmark", "Clean, brand only.", None),
        ("B · Logo + one line", "Adds 'see every bite.' under the wordmark.", None),
    ],
}

SHEET_TITLE = "Tally Elements"
SHEET_H1 = "Three elements for the Tally teaser"
CHECKS = [
    "Only the two inks, black and white paper. No other colours.",
    "No letters, numbers or logos anywhere.",
    "Nothing touches the edge of the image; about 10% empty margin all round.",
    "Grain and dots visible when zoomed in; the thin offset sliver on one side of shapes.",
]
