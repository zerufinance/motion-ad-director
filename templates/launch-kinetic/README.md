# launch-kinetic template

The code of the zETH Race film (36 s, 2026-11), the reference film for `styles/launch-kinetic.md`.
Read that style file first.

- `src/curves.ts`: the curve core C1..C11. Keep unchanged.
- `src/kit.tsx`: palette, fonts, grain, shutter blur. Keep. (`RisoShape` stays for old films; new films
  do not use it.)
- `src/ground.tsx`: the ground and its background, the ticker-wall tape (style section 7). Keep; feed it
  the film's beats, hits, flips, focus and type boxes from `motion.ts`.
- `src/motion.ts`: `EV` (every event time), the camera and every moving value as a function of time.
  Replace the events with the new film's beats.
- `src/Film.tsx`: every text move (section 4 of the style), the odometer, `BehindLine`, the padlock,
  the end card. Reuse the moves; rewrite the lines.
- `src/ui/`: the race page rebuilt in code. Replace it with the new product's UI, rebuilt from that
  product's code.
- `audio/build.py`: the mix, timed from `EV`. `finish.sh`: loudness master and checks.

Not included (licences): fonts (`public/fonts/`), app images (`public/ui/`), the music and SFX
files. Copy them from `zaps-video/race-launch/film-a-race/` in the zerufinance workspace, or get
them from the sources named in the style file.

Render: `npx remotion render src/index.ts Film out-video.mp4 --crf=16 --pixel-format=yuv420p`,
then `bash finish.sh <name>`. One render at a time on a small machine.
