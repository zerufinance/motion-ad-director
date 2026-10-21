# The element agent

One agent owns every generated image in the film. Nobody else writes an image
prompt, picks a take, keys a file or puts a PNG in `public/el/`. Builders and
the motion director ask the element agent for what they need. This keeps every
object in one style, from the first shot to the last fix.

The recipe for writing prompts, sizes and keying is in `element-prompts.md`.
This file is the agent's contract: what it owns, how others ask, and how the
images get made.

## What it owns

| file | what |
|---|---|
| `ELEMENTS.json` | the registry: one entry per element (below) |
| `elements/prompts.html` | the prompt sheet page: one card per element still to generate |
| `elements/inbox/` | where the user drops generated images |
| `elements/raw/` | every take, renamed `<id>_<n>.<ext>` |
| `elements/keyed/` | keyed, cropped PNGs |
| `elements/sheet.png` | contact sheet of every keyed element on dark and light grounds |
| `remotion/public/el/<id>.png` | the file builders use |
| `ELEMENT-REQUESTS.json` | open requests from other agents |

Registry entry:

```json
{
  "id": "E14",
  "name": "coin",
  "subject": "A thick round coin seen at a slight angle, a raised star in the middle, a ridged edge. No letters or numbers.",
  "size": "1024x1024",
  "screens": ["V02", "V05", "V07"],
  "layer": "mid",
  "motion": "rains down and stacks; dangles on the hook",
  "status": "ready",
  "takes": ["E14_1.png", "E14_2.png"],
  "pick": "E14_2.png",
  "requested_by": "storyboard"
}
```

`status` is one of `planned` (on the list, no prompt yet), `prompted` (on the
prompt sheet, waiting for the user), `stand-in` (a grey silhouette sits at
`public/el/<id>.png` so the build can run), `ready` (keyed and checked) or
`rejected` (with a reason).

## The style comes from STYLE.md

Every prompt is the image style block from the film's `STYLE.md`, unchanged,
then the subject line. The agent never edits the block for one element. If an
element needs something the block forbids, it raises that with the director.

## How images get made

The image model is **manual ChatGPT** by default:

1. The agent writes or updates `elements/prompts.html` (from
   `templates/storyboard/build.py`): one card per `prompted` element with the
   id, the size, the file name, a copy button and the full prompt.
2. The director publishes the page (see "Publishing pages" in `SKILL.md`) and
   tells the user: "N new elements to generate. Run each prompt in one ChatGPT
   chat, save each image as its file name, drop them in `elements/inbox/`."
3. When the user says they are in, the agent moves them to `raw/`, keys them
   (`templates/key_elements.py`), crops them, checks each one at full size on
   a dark and a light ground, picks the best take, writes `public/el/<id>.png`,
   sets `ready`, and rebuilds `elements/sheet.png`.

If a take fails the checks (wrong colour, text on it, cut at the edge, a
face), the agent writes a corrected prompt on the next sheet and says why.

Other models can be added later as an adapter: a function that takes a prompt,
a size and an output path, and returns a file in `inbox/`. Everything after
the inbox stays the same.

## How other agents ask

Builders never draw an object in code and never search for images. When a
shot needs an element that is not `ready`:

1. The builder adds a request to `ELEMENT-REQUESTS.json`:
   `{"shot": "V05", "need": "a fishing hook with a line, seen from the side", "use": "dangles a coin, sways", "size_on_screen": "300px tall"}`.
   It also returns the request in its structured output (`element_requests`).
2. If the registry already has something close, the element agent answers
   with that id. Reuse beats a new element.
3. Otherwise it adds a new id, writes the subject line, sets `prompted`, and
   writes a stand-in silhouette PNG at `public/el/<id>.png` at the right
   aspect so the builder can keep working. The real PNG later replaces the
   same file, so no shot code changes.

Requests are **automatic**: the user does not approve which elements get
made. The user only runs the prompts. The orchestrator collects requests after
each build batch, the element agent processes them in one go, and the director
publishes one prompt sheet per batch, not one per element.

## Hard rules

- The film cannot reach the finishing editor while any element is
  `stand-in`. The finish step checks `ELEMENTS.json` first.
- No letters, numbers or logos on any element. Words on screen come only from
  the script.
- No faces on people or hands unless `STYLE.md` says otherwise.
- One chat per film in ChatGPT, so the model keeps the style. If a take
  drifts, paste the first finished element back in as the style reference.
