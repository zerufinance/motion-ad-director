# motion-ad-director

A Claude Code skill for making motion-design ads in code: kinetic type,
generated elements, designed curves, sound, all built in Remotion by a team of
agents.

It came out of a 60-second ad that was made twice. The first version passed
every technical check and was rejected as "a slideshow". The second was rebuilt
with gates the client approves one by one, a technique library with measured
curves, generated objects instead of code drawings, and a review panel that
judges the story apart from the look.

## Install

Copy the folder into your skills directory:

```sh
git clone git@github.com:ayush18pop/motion-ad-director.git
cp -r motion-ad-director ~/.claude/skills/motion-ad-director
```

If your Claude Code uses a different config directory, copy it into the
`skills/` folder there. Restart Claude Code. The skill shows up as
`motion-ad-director`.

## Use

Ask for the film:

> Make a 30-second launch film for our budgeting app, motion design, no
> voice-over, for X and Reels.

Claude loads the skill and walks you through the gates:

1. **Brief.** It writes `MINDSET.md` from your words.
2. **Research.** An agent studies real type-led ads and writes the technique
   library for your film. You pick the techniques.
3. **Storyboard.** A page with one sketched card per screen and options for
   every open decision. You pick.
4. **Element prompts.** A page with one prompt per object, at the image
   model's native sizes. You generate the images and send them back.
5. **Keying.** The images become clean transparent PNGs.
6. **Style frames.** 3 to 5 stills at final quality. You approve the look.
7. **Test shot.** One animated shot. You approve the motion.
8. **Full build.** A workflow runs the story critics, motion director,
   builders, sound designer, editor and a 5-lens review panel with a fix loop.

Nothing builds before you have seen it.

## What is inside

| path | what |
|---|---|
| `SKILL.md` | the process, roles, prompt rules, loop logic, review lenses, do-not list |
| `references/motion-language.md` | 20 text techniques, 12 transitions, 12 curves with spring and bezier numbers, camera, pacing, asset motion |
| `references/mindset-template.md` | the brief every agent reads first |
| `references/agent-prompts.md` | prompts for every role |
| `references/element-prompts.md` | style block, prompt recipe, sizes, keying |
| `references/lessons.md` | what went wrong on the first film and the rule for each |
| `references/zaps-example.md` | the worked example |
| `templates/workflow.js` | the full-build workflow; paths and film settings come in through `args` |
| `templates/storyboard/` | storyboard and element prompt sheet generator (`python3 -I build.py`) |
| `templates/key_elements.py` | green and white keying for generated images |
| `templates/remotion/` | Remotion starter: `lib.tsx`, style frames, `core/curves.ts`, measuring tools |

## Needs

- Claude Code with workflow support for the full build.
- Node 20 or later and Remotion 4 (the templates pin 4.0.271).
- Python 3 with numpy, pillow and scipy for keying.
- ffmpeg for review sheets and loudness checks.
- An image model you can run by hand for the elements.

## Not done yet

The shared motion core (`src/core/` camera, type components, elements,
transitions, Master) is not packaged yet. Only `curves.ts` is. The foundation
engineer prompt in `references/agent-prompts.md` lists what it must contain,
and the workflow builds it for each film.
