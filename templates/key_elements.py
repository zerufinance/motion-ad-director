"""Key generated element images to transparent PNGs, cropped to the object.

Three kinds of input:
- already transparent PNG: kept as is, specks removed, cropped.
- green take (file name contains "_green", or flat #00FF00 background):
  alpha from how much green beats red/blue, then green spill removed.
- white take (anything else): flood-fill near-white from the border only, so
  white inside the object (a clock face, a highlight) stays.

File names: the element id first, for example E02.png, E02_green.png,
E02_take3.jpg. When several takes share an id, list the pick in picks.json:
  {"E02": "E02_take3.jpg", "E05": "E05_green.png"}

Usage: python3 -I key_elements.py <raw_dir> <out_dir> [picks.json]
Then open every output at full size on a dark AND a light ground.
Needs numpy, pillow, scipy.
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ID = re.compile(r"^([A-Za-z]+\d+)")


def key_green(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lead = g - np.maximum(r, b)  # how green a pixel is
    alpha = 1 - np.clip((lead - 40) / 80, 0, 1)
    a[..., 1] = np.minimum(g, np.maximum(r, b))  # despill: green never above the brighter of red/blue
    return a, alpha


def key_white(a):
    near = (a.min(axis=2) > 225) & (np.ptp(a, axis=2) < 25)
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    alpha = 1 - ndimage.gaussian_filter(bg.astype(float), 1.2)  # 1.2px feather
    alpha[bg & ndimage.binary_erosion(bg, iterations=2)] = 0
    return a, alpha


def looks_green(a):
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    g_lead = border[:, 1] - np.maximum(border[:, 0], border[:, 2])
    return np.median(g_lead) > 120


def key(path):
    im = Image.open(path)
    if im.mode == "RGBA" and np.asarray(im)[..., 3].min() < 250:
        rgba = np.asarray(im).astype(float)
        a, alpha = rgba[..., :3], rgba[..., 3] / 255
        kind = "alpha"
    else:
        a = np.asarray(im.convert("RGB")).astype(float)
        green = "_green" in os.path.basename(path).lower() or looks_green(a)
        a, alpha = key_green(a) if green else key_white(a)
        kind = "green" if green else "white"
    # drop specks: keep only alpha islands bigger than 0.2% of the image
    solid = alpha > 0.5
    lab, n = ndimage.label(solid)
    if n:
        sizes = ndimage.sum(solid, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > solid.size * 0.002])
        alpha = alpha * ndimage.binary_dilation(keep, iterations=3)
    out = Image.fromarray(np.dstack([np.clip(a, 0, 255), alpha * 255]).astype(np.uint8), "RGBA")
    box = out.getbbox()
    return (out.crop(box) if box else out), kind


def main(raw, out, picks_path=None):
    os.makedirs(out, exist_ok=True)
    picks = json.load(open(picks_path)) if picks_path else {}
    files = sorted(f for f in os.listdir(raw) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")))
    chosen = dict(picks)
    for f in files:
        m = ID.match(f)
        if m and m.group(1) not in chosen:
            chosen[m.group(1)] = f
    for eid, f in sorted(chosen.items()):
        im, kind = key(os.path.join(raw, f))
        im.save(os.path.join(out, f"{eid}.png"))
        print(eid, f, kind, im.size)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(*sys.argv[1:4])
