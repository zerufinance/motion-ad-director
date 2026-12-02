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

Claude loads the skill and walks you through the gates. Each gate is a page
you open, and it asks you what to pick before going on:

0. **Style.** Pick a preset from `styles/` (the first is `riso-indigo`) or
   describe a new look. It is written to `STYLE.md` and can be saved as a
   new preset.
1. **Brief.** It writes `MINDSET.md` from your words.
2. **Story.** A story writer drafts the beats as pictures with few words,
   three critics judge them, and you revise together until you say the story
   is final. Nothing visual is made before that.
3. **Research.** Only for a new style: an agent extends the technique library.
4. **Storyboard.** One sketched card per screen, with options for open
   decisions.
5. **Element kit.** The element agent lists every object, writes one prompt
   per object in the film's style, and gives you a prompt sheet. You run the
   prompts in ChatGPT and drop the images in a folder; it keys them and shows
   you the contact sheet.
6. **Style frames.** 3 to 5 stills at final quality.
7. **Test shot.** One animated shot.
8. **Full build.** A workflow runs the motion director, builders, sound
   designer, editor and a review panel with a fix loop. Builders ask the
   element agent for any new object; you get one prompt sheet per batch.

## What is inside

| path | what |
|---|---|
| `SKILL.md` | the process, roles, prompt rules, loop logic, review lenses, do-not list |
| `references/motion-language.md` | 20 text techniques, 12 transitions, 12 curves with spring and bezier numbers, camera, pacing, asset motion |
| `references/principles.md` | the 12 animation principles and 8 UX laws (Fitts, Hick, Miller, Doherty, Postel, Jakob and more), each with a rule, a number and a review check |
| `references/mindset-template.md` | the brief every agent reads first |
| `references/agent-prompts.md` | prompts for every role |
| `styles/` | style presets and the template for a new one |
| `references/story-gate.md` | the story loop and what a good beat list looks like |
| `references/element-agent.md` | the element agent: registry, prompt sheet, requests, stand-ins |
| `references/element-prompts.md` | prompt recipe, sizes, keying |
| `references/lessons.md` | what went wrong on the first film and the rule for each |
| `references/zaps-example.md` | the worked example |
| `prompt-chains/` | every prompt typed while making real films, in order |
| `templates/workflow.js` | the full-build workflow; paths and film settings come in through `args` |
| `templates/storyboard/` | storyboard and element prompt sheet generator (`python3 -I build.py`) |
| `templates/key_elements.py` | green and white keying for generated images |
| `templates/remotion/` | Remotion starter, the full shared core (`src/core/`, `CORE.md`) and measuring tools |

## Needs

- Claude Code with workflow support for the full build.
- Node 20 or later and Remotion 4 (the templates pin 4.0.271).
- Python 3 with numpy, pillow and scipy for keying.
- ffmpeg for review sheets and loudness checks.
- An image model you can run by hand for the elements.
