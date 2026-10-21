# Style · {name}

Feel in one line: {for example "printed, tactile, calm, a little dry"}.

## Palette

| token | hex | job |
|---|---|---|
| ground dark | | main background |
| ground light | | flip background |
| accent 1 | | elements, highlights |
| accent 2 | | second ink, misregistration |
| muted | | quiet lines |
| brand | | the brand mark ONLY |

## Type

| use | font | weight / axes | size on 1920x1080 |
|---|---|---|---|
| display | | | 200-400 px |
| line | | | 96-140 px |
| small line | | | 64 px minimum for anything read |
| numbers (if any) | | | |

Font files go in `remotion/public/fonts/`. Load them in `src/lib.tsx`.

## Image style block (paste above every element prompt, unchanged)

```
{medium} illustration of a single object, {inks as hex}. {texture}.
{silhouette rule}. No {banned things}. No text, letters, numbers or logos
anywhere. One object only, centred, about 10% empty margin on every side,
nothing touching the edges, no ground shadow. Transparent background.
```

## Texture

- Lives on: {elements, shapes, wipes}.
- Never on: {the background, inside text}.

## Motion feel

- Calm: {curve ids, for example C1, C4, C9 hover at 0.25 Hz}.
- Tense: {C10 jitter, C11 chirp}.
- Impact: {C2 snap, C8 ring, shake under 6 Hz}.
- Camera: {max zoom speed, log zooms only}.

## Sound feel

{Music palette, tempo range, SFX materials.}

## References

- {image or film}: {what to take from it}.

## Type by emotion

Per type scene: the feeling, the face, why (see `styles/README.md`).
