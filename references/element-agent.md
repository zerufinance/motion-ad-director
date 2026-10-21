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

Read `Image mode:` in the film's `MINDSET.md` (asked at G0):
`chatgpt-browser` = the automatic path below; `prompt-sheet` = the manual path.
If the line is missing, ask the director. The automatic path falls back to
manual when the browser fails.

### Automatic: the ChatGPT browser (`Image mode: chatgpt-browser`)

A separate Brave window with its own profile (`~/.config/brave-chatgpt`),
logged into the user's ChatGPT once, with remote control on 127.0.0.1:9333.
The agent runs every prompt itself; nobody waits for the user.

1. Check it is up: `curl -fsS http://127.0.0.1:9333/json/version`. If not,
   start it:
   `setsid nohup /opt/brave-bin/brave --user-data-dir=$HOME/.config/brave-chatgpt --remote-debugging-port=9333 --remote-debugging-address=127.0.0.1 --no-first-run https://chatgpt.com/ >/tmp/brave-chatgpt.log 2>&1 < /dev/null &`
2. Check the login: `node templates/chatgpt-image.cjs --check` (needs
   `playwright-core`; on this machine `NODE_PATH=<zaps-demo>/node_modules`).
   If it says LOGGED OUT, ask the user to log in in that window once, and use
   the manual path meanwhile.
3. Write every `prompted` element into one jobs file,
   `[{"prompt": "Create an image. <style block> Subject: <subject>", "out": "elements/inbox/<id>_<take>.png"}]`,
   and run `node templates/chatgpt-image.cjs --batch jobs.json`. It runs at
   most 3 tabs at once (the user's limit; never run two batches at the same
   time). Each job opens a new chat in its own tab, waits up to 6 minutes for
   the image, saves the full-size PNG (transparent when the prompt asks for
   it) and closes the tab. One image: `chatgpt-image.cjs "<prompt>" out.png`.
   On failure it saves `<out>.fail.png`, a screenshot of the page: look at it
   (rate limit, captcha, logged out) and fall back to manual for the rest.
4. Then go on with the intake below (step 3 of the manual path).

ChatGPT's chat-history memory can carry a subject from one chat into another
(a hippo prompt came back as a duck; a frog came back beside a cat). Look at
every image for the right subject. Temporary chat does not help: it refuses
images. The real fix is the user turning off "Reference chat history" in
ChatGPT settings, personalisation, memory.

Never type the user's passwords anywhere and never log into their email. The
plan has image limits; if ChatGPT refuses or limits, stop and say so.

### Manual (`Image mode: prompt-sheet`, and the fallback)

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

Other models plug in the same way as `chatgpt-image.cjs`: a command that takes
a prompt and an output path and writes a file in `inbox/`. Everything after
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
- Manual path: one chat per film in ChatGPT, so the model keeps the style.
  The automatic path uses a new chat per image; the unchanged style block keeps
  them in one family. If a take
  drifts, paste the first finished element back in as the style reference.
