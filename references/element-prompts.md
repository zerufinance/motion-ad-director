# Element prompts

The objects in the film (a stopwatch, a hand, a coin) are generated images, not
code drawings. Code-drawn placeholder objects were rejected next to real type.
Code builds only type, flat soft shapes, dots, tiles, lines and charts.

Only the element agent uses this file (`element-agent.md`). The style block
for a film is the one in its `STYLE.md`; the block below is the riso-indigo
preset, kept here as the worked example.

## The flow

1. The storyboard names every element with an id (E01...), its screens, its
   layer (near, mid, far), its size and the motion it will get.
2. `templates/storyboard/build.py` writes the prompt sheet: one card per
   element with the size, file name, a copy button and the full prompt.
3. Publish the sheet. The user runs the image model by hand.
4. Key the returned images (`templates/key_elements.py`), crop to the object,
   and look at each one on a dark and a light ground before use.
5. Copy the keyed PNGs into `remotion/public/el/`.

## The style block

One style block per film, pasted above every subject. It fixes the medium,
the inks, the texture, the silhouette, what is banned, the framing and the
background. The subject line changes; the block never does. The example film
used:

```
Risograph print illustration of a single object, printed in two inks: electric
indigo #6961FF and deep ultramarine #352EFF, with ink-black #0E1116 for the few
line details. White paper shows through as the highlight colour. Visible riso
grain, coarse halftone dots in the shaded areas, and a slight misregistration:
the ultramarine pass sits 3 pixels up and to the right of the indigo, showing as
a thin sliver on one side of each shape. Flat cut-paper shapes, bold simple
silhouette that reads at thumbnail size, slightly chunky toy-like proportions.
No gradients, no glow, no soft shadows, no 3D render, no photo realism, no extra
colours, no yellow. No text, letters, numbers or logos anywhere. One object
only, centred, with about 10% empty margin on every side, nothing touching the
edges, no ground shadow. Transparent background.
```

What each part is for:
- **Medium and inks, as hex.** Two print inks plus black keeps every element in
  one family. Name the brand accent as banned ("no yellow") so the mark keeps
  it to itself.
- **Texture inside the object.** The riso look lives in the image, so the film
  never needs grain over the frame.
- **Silhouette that reads at thumbnail size.** Elements are seen small on a
  phone.
- **No text, letters, numbers, logos.** Image models write gibberish, and every
  word on screen must come from the script.
- **One object, centred, 10% margin.** Keying and cropping stay clean; nothing
  is cut at the edge.
- **Transparent background.** Asked for in every prompt.

## Writing the subject line

`OBJECT:` then one or two sentences: the object, the view ("seen straight on",
"from the side"), the pose, two physical details, and what must be absent.

- Good: "An old mechanical stopwatch seen straight on, round case, crown button
  on top, one hand pointing to almost a full minute. No numbers on the dial,
  only plain tick marks."
- Good: "A cartoon hand and forearm reaching forward to grab, fingers spread
  wide, seen from above, wrist at the bottom edge of the object."
- Bad: "A cool stopwatch." (no view, no pose, numbers will appear on the dial)

Say "faceless" for any person or hand. For a figure that will be rigged, ask
for the parts separately (torso, head, upper arm, forearm, hand) with round
joints and 20px of extra material at each joint, hidden under the parent.

## Sizes

Generate at the model's native sizes so nothing is cropped or padded:

| aspect | size | use |
|---|---|---|
| 1:1 | 1024 × 1024 | round or compact objects |
| 3:2 | 1536 × 1024 | wide objects (a nozzle, banknotes, an anvil) |
| 2:3 | 1024 × 1536 | tall objects (a rocket, a figure, a hand) |

Pick by the object's own shape, not by where it sits in the frame. If an
element will be zoomed past 1.5x its on-screen size, upscale it before use.

## Getting a clean background

1. Ask for "transparent background, PNG".
2. If it comes back with a background, ask again with the same words.
3. Last resort: "flat pure green #00FF00 background" and add `_green` to the
   file name. White backgrounds also key, but white inside the object (a clock
   face, a highlight) is only safe because the keyer floods from the border.

Keep every element in the same chat, so the style stays consistent. If one
drifts, paste the first finished image back in as a style reference.

## Keying

`python3 -I templates/key_elements.py <raw_dir> <out_dir> [picks.json]`

- Already transparent PNGs: specks removed, cropped.
- Green takes: alpha from how much green beats red and blue, then green spill
  removed (green is clamped to the brighter of red and blue).
- White takes: near-white flooded from the border only, 1.2px feather.
- Every take: alpha islands under 0.2% of the image are dropped, then the
  result is cropped to its bounding box.
- When several takes share an id, list the pick in `picks.json`. The example
  film preferred green takes where two existed; they key cleaner.

Check each output at full size on a dark and a light ground. Look for a green
or white fringe, holes inside the object, and stray specks.

## Check before use

- Only the film's inks, black and white paper.
- No letters, numbers or logos anywhere, including on coins, bags and screens.
- Nothing touches the image edge.
- Grain and the offset sliver visible when zoomed in.
- No faces on figures or hands.
