# Scene types: element scenes, type scenes and the hand-offs between them

A film built only from moving objects is hard to follow. A film built only
from words is a slideshow. Every film mixes both, and the creative director
decides the mix beat by beat.

The Activity Markets teaser (2026-10) went out as cut 2 with almost no type
animation: phones, charts and meters moving, one small serif line under each.
The client: "we are not really using any typography text animation skills
that I taught you", and "the video is in itself very confusing... not really
making any sense for someone who is looking at it for the first time."

## The three scene types

| type | what fills the frame | it is for |
|---|---|---|
| **Element scene** | generated objects and the hero acting out the beat; words, if any, are one short line | showing what happens: a buy, a crash, a reward |
| **Type scene** | the words ARE the picture: big kinetic type filling the frame (A1-A20 in `motion-language.md`), objects small or absent | saying the idea plainly: the name of the world, the problem, the turn, the promise |
| **Hybrid** | type and object in one composition, each doing half the work (a word that a coin lands in, a number that a chart draws) | linking the two |

## Hand-offs (both directions)

Scenes change type through a designed transition from section B, never a
plain dissolve:

- **Element → type:** the object becomes the word. A coin is the "o" in
  "coin" (B2 shape match, A17 dot to letter), the chart line underlines the
  word, the hero exits and a giant word wipes in behind (B3 type as wipe),
  the camera pushes into an object's hole and the word is inside (B5).
- **Type → element:** the word becomes the object. Letters break into
  particles that regroup into the coin (B9, A16), a word's counter opens into
  the next scene (B5), a word slides off and drags the scene in behind it
  (B3), the last letter drops and lands as the hero (B2).
- **Type → type:** slot swap (A7), one-letter swap (A8), tracking collapse
  (A18), colour flip (A13).
- **Element → element:** match cut (B2), cut on exit (B11), whip (B6).

Plan which way each cut goes in the storyboard, with its B id.

## Concept → app pairs (product explainers, 3D or not)

When a film explains how a product works, pair the scene types per idea: first a **concept scene**
(element or hybrid: the idea shown with objects and one kinetic line), then an **app scene** (the
real UI rebuilt in code: the click, and what the screen answers). The client's words: "first you show
something visually, then you show it in the app: this is how it works, you click here. If something is
conceptual, show it with 3D elements and motion graphics." The UI is never the limiting factor: a UI
element may lift out of the screen to become the concept object (button → keycap, card → coin), and
concept objects may fly back into the screen. `styles/ui-space-3d.md` section 1.

## How the creative director picks the mix

Start from how hard the idea is for the first-time viewer named in
`MINDSET.md` (see "The first-time viewer" below):

- **Simple idea the viewer already knows** (a sale, a launch date): mostly
  element scenes, type for the hook and the end.
- **New idea or a new word** (a product category that does not exist yet,
  like "activity markets"): a type scene must SAY the idea in plain words
  before or right after the picture shows it. Use one type scene for each
  new thing the viewer has to learn, and never two new things in one scene.
- **Every film**, whatever the idea: a type scene opens the world (in the
  audience's own words) and a type scene lands the turn or the promise.
- Alternate the types so the eye rests: avoid three element scenes in a row
  when the idea is new, and avoid two type scenes in a row unless one is
  answering the other (question → answer).

Write the scene type for every beat in the beat list and in `SCRIPT-LOCK.md`:
`element`, `type`, `hybrid`, plus the hand-off out (`→ type via B3`, and so on).

## The first-time viewer

`MINDSET.md` names one real person in the audience, with what they already
know and what they do not: "a pump.fun trader who has lost money on a dump;
knows memecoins, launchpads, being early; has never heard of ZAPS or
'activity markets'; scrolls X with the sound off at first".

Every story and every cut is judged by that person seeing it from scratch:

- They bring only what they already know. They do not see the script, the
  research or the brief.
- They will not work to find a hidden meaning. A random animation on a
  screen means nothing to them unless it is shown plainly or said in words.
- So almost nothing is a metaphor. Show the thing itself: the buy button, the
  chart, the wallet, the reward, and name it in words when it is new to them.
  A metaphor is allowed only when the viewer would get it in one glance with
  no explanation.
- Never assume the viewer is smart, patient or paying attention.

The question for every beat: "Would this person, with only the context they
already have, understand what this means, without effort?" If not, show it
more plainly or say it in a type scene.
