# Voice-over (optional)

Ask at G1: "Do you want a voice-over?" Write the answer in `MINDSET.md` as
`Voiceover: yes (voice am_michael)` or `Voiceover: no`. Without a voice-over
the film must work muted on pictures and type alone. With one, it still has
to work muted (most people start with the sound off), so the type scenes
carry the key words and the voice adds the rest.

## Writing the lines (G2)

The story writer writes one voice line per beat, next to its picture and its
on-screen words. The creative director locks them in `SCRIPT-LOCK.md`.

- Spoken words, short sentences, the first-time viewer's own words.
- The voice says what the picture shows or what the type does not; it never
  reads the on-screen words aloud word for word, except on the one line the
  film wants to land (the turn or the promise).
- About 2.3 words a second at most, with room to breathe; a 45 s film holds
  about 70 to 90 spoken words.
- No numbers, names or claims the research does not back.

## Recording (G2.5, after the story lock, before the storyboard)

Kokoro, run locally (`templates/vo.py`, the ONNX build: no torch, about 200 MB
of model files in `~/.cache/kokoro-onnx/`):

```
uv run --python 3.12 --with kokoro-onnx --with soundfile python templates/vo.py VO.json audio/vo/
```

1. Write `VO.json` from the locked lines. Pick a voice: try 3 (for example
   `am_michael`, `am_onyx`, `bm_george` for a calm male read; `af_heart`,
   `af_bella`, `bf_emma` for a female read) on the hook line and publish the
   three takes for the user to pick.
2. Record every line with the picked voice. `VO-TIMING.json` gives each
   line's length in frames.
3. **Transcribe every line and compare it with its text** before it is used
   (generated voice can add or drop words). Use faster-whisper on the CPU
   (`uv run --with faster-whisper ...`, model `base.en`). Any difference:
   re-record that line (change the punctuation or speed) and check it again.
4. The line lengths drive the picture: the motion director plans each beat
   around its voice line, and the beat is at least the line's length plus
   about 12 frames.

## In the mix

The sound designer puts each line on its planned frame and ducks the music
under the voice (about 6 dB, 80 ms attack, 300 ms release). Voice peaks sit
around -6 dBFS before the master limiter; the whole mix still lands on
-14 LUFS and at or under -1 dBTP. Hits never land on top of a spoken word.
The sound reviewer checks that every word is clear over the music.
