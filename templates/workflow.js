export const meta = {
  name: 'motion-ad-film',
  description: 'Story critics, motion plan, foundation, parallel shot build with sound, 5-lens review panel and fix loop, finishing for a motion-design ad',
  whenToUse: 'Gate G7 of the motion-ad-director skill, after the user approved the storyboard, the elements and the style frames',
  phases: [
    { title: 'Story', detail: '3 story critics in parallel, creative director locks the script; one more round if confidence is low' },
    { title: 'Plan', detail: 'motion director writes MOTION-PLAN.md and SHOTS.json' },
    { title: 'Foundation', detail: 'core motion library, camera rig, Master composition, placeholder shots' },
    { title: 'Build', detail: 'shot builders in groups of 3 (the set piece has its own animator) while the sound designer builds audio' },
    { title: 'Assemble', detail: 'editor renders the master, muxes sound, makes contact sheets' },
    { title: 'Review', detail: '5 lenses: motion and curves, story in motion, type and layout, sound, facts and copy' },
    { title: 'Fix', detail: 'findings routed to shot owners, sound and the editor; then assemble and review again' },
    { title: 'Finish', detail: 'final render, loudness, exports' },
  ],
}

/*
 * Run with args, for example:
 * {
 *   "root": "/abs/path/to/film",             // film folder; everything below is relative to it unless absolute
 *   "brand": "Tally",                        // product name for the preamble
 *   "film": "a 20-second launch teaser",      // one phrase
 *   "fps": 24, "frames": 480, "width": 1920, "height": 1080,
 *   "board": "storyboard/board.py",          // the approved storyboard data
 *   "facts": "research/facts.md",            // the only allowed source of numbers ("" if none)
 *   "writing": "/abs/path/WRITING.md",       // writing rules for on-screen words ("" if none)
 *   "set_piece": "the price crash: 29 wallets sell in one minute",  // the one shot the film is remembered for
 *   "audience_critic": "a veteran memecoin trader who has lost money to insiders",  // critic 2
 *   "brand_context": "research/brand.md",    // what the product can and cannot claim ("" if none)
 *   "max_rounds": 4
 * }
 * Expected in root: MINDSET.md, motion-language.md, refs/, style-frames/*.png, remotion/ (with src/lib.tsx,
 * src/StyleFrames.tsx, public/el/*.png, fonts). The workflow writes SCRIPT-LOCK.md, MOTION-PLAN.md,
 * EDIT-LOG.md, remotion/src/{core,shots}/, remotion/CORE.md, audio/, renders/, final/.
 */
const A = args || {}
if (!A.root) throw new Error('args.root is required (absolute path of the film folder)')
const ROOT = A.root.replace(/\/$/, '')
const P = (p) => (!p ? '' : p.startsWith('/') ? p : `${ROOT}/${p}`)
const FPS = A.fps || 24
const FRAMES = A.frames || 1440
const W = A.width || 1920
const H = A.height || 1080
const SECS = (FRAMES / FPS).toFixed(1)
const BRAND = A.brand || 'the brand'
const FILM = A.film || `a ${Math.round(FRAMES / FPS)}-second motion-design ad`
const BOARD = P(A.board || 'storyboard/board.py')
const FACTS = P(A.facts || '')
const WRITING = P(A.writing || '')
const CONTEXT = P(A.brand_context || '')
const SET_PIECE = A.set_piece || 'the climax shot named in MINDSET.md'
const MAX_ROUNDS = A.max_rounds || 4
const RM = `${ROOT}/remotion`
const factsRule = FACTS ? `${FACTS} is the only allowed source of numbers and quotes; respect its caveats.` : 'Put no number on screen that MINDSET.md does not give.'
const writeRule = WRITING ? `Every on-screen word follows ${WRITING}.` : ''

const PRE = `You are part of a creative team making ${FILM} for ${BRAND} (${W}x${H}, ${FPS}fps, ${FRAMES} frames, ${SECS}s).
FIRST, read ${ROOT}/MINDSET.md in full. It holds the client's direction in their own words, every locked decision, the file map, the look, the facts rules and the machine rules. Everything you do follows it. When an older file disagrees with MINDSET.md, MINDSET.md wins.
The client's standard: a premium motion-graphics ad, never a slideshow. Every move on a designed, named curve. No unmotivated blur. Frames full but calm. Sound that carries the film. Correct data.
Machine rules: run free -g before any render; never run a full-film render while another render runs; single-shot renders use --concurrency=1; prefer npx remotion still for checking frames; if a render dies, check RAM, do not add timeouts.
Write only the files your task names. Be honest in your report; never claim something you did not check.`

const CRIT = { type: 'object', properties: {
  verdict: { type: 'string' }, story_score: { type: 'number' }, strongest: { type: 'string' },
  problems: { type: 'array', items: { type: 'object', properties: {
    screen: { type: 'string' }, severity: { type: 'string', enum: ['blocker', 'major', 'minor'] },
    problem: { type: 'string' }, suggestion: { type: 'string' } }, required: ['screen', 'severity', 'problem', 'suggestion'] } } },
  required: ['verdict', 'story_score', 'problems'] }
const CDS = { type: 'object', properties: { summary: { type: 'string' }, confidence: { type: 'number' }, open_risks: { type: 'array', items: { type: 'string' } } }, required: ['summary', 'confidence'] }
const PLAN = { type: 'object', properties: {
  shots: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, start: { type: 'number' }, end: { type: 'number' } }, required: ['id', 'name', 'start', 'end'] } },
  set_piece_shot_id: { type: 'string' }, confidence: { type: 'number' } }, required: ['shots', 'set_piece_shot_id', 'confidence'] }
const DONE = { type: 'object', properties: { summary: { type: 'string' }, files: { type: 'array', items: { type: 'string' } }, problems: { type: 'array', items: { type: 'string' } }, confidence: { type: 'number' } }, required: ['summary', 'confidence'] }
const REVIEW = { type: 'object', properties: {
  score: { type: 'number' }, confidence: { type: 'number' }, verdict: { type: 'string' },
  findings: { type: 'array', items: { type: 'object', properties: {
    shot: { type: 'string' }, severity: { type: 'string', enum: ['blocker', 'major', 'minor'] },
    owner: { type: 'string', enum: ['shot', 'sound', 'edit'] }, issue: { type: 'string' }, fix: { type: 'string' }, confidence: { type: 'number' } },
    required: ['shot', 'severity', 'owner', 'issue', 'fix', 'confidence'] } } },
  required: ['score', 'confidence', 'findings'] }

// ---------------- Story ----------------
phase('Story')
const CRITICS = [
  { key: 'screenwriter', role: `a senior screenwriter and story editor for short-form ads (30 to 90s brand films). You judge structure: setup, escalation, turn, payoff. Does each screen earn the next? Is there one clear protagonist (the viewer)? Does the turn pay off the hook? Is anything confusing, repeated or out of order? Is the ending a real payoff or a logo slap?` },
  { key: 'audience', role: `${A.audience_critic || 'a member of the target audience described in MINDSET.md, who knows the problem first hand'}. You judge whether this rings TRUE: would you stop scrolling, nod, share it, or roll your eyes? Flag any line that sounds like a corporate whitepaper, any fact that feels off, any moment that loses you. Use the audience's own language where it helps.` },
  { key: 'strategist', role: `a brand strategist and claims reviewer. You judge whether the story sets up ${BRAND} without overpromising, without implying results the product cannot back, and without claims that could be screenshotted and corrected${CONTEXT ? ` (what the product can claim: ${CONTEXT})` : ''}. You also judge whether the ending makes people want to know what comes next.` },
]
const lockPath = `${ROOT}/SCRIPT-LOCK.md`
let cdRes = null
for (let round = 1; round <= 2; round++) {
  const crits = (await parallel(CRITICS.map((c) => () => agent(
    `${PRE}

ROLE: you are ${c.role}
TASK: critique the STORY of the ad, not how it looks. Read ${BOARD} (the scene list with words, motion, sound, facts)${round > 1 ? ` and the revised script ${lockPath} (judge THIS revision)` : ''}${FACTS ? `, ${FACTS}` : ''}${CONTEXT ? `, ${CONTEXT}` : ''}.
Answer: does the story make sense from start to end? Where does attention drop? Which lines are weak and what exactly should they say instead (write the replacement words, short, in the audience's voice)? Is the order right? Is the turn earned? Is the ending intriguing without overpromising? ${factsRule} ${writeRule}
Give story_score 0-10 and specific problems per screen with concrete suggestions. Do not write files.`,
    { label: `story:${c.key}:r${round}`, phase: 'Story', schema: CRIT })))).filter(Boolean)
  cdRes = await agent(
    `${PRE}

ROLE: you are the creative director. You own the story and the final word on every line.
TASK: three critics reviewed the story${round > 1 ? ' revision' : ''}. Their reports (JSON): ${JSON.stringify(crits)}
Read ${BOARD}, ${round > 1 ? lockPath + ' (your previous lock), ' : ''}${FACTS ? FACTS + ', ' : ''}${ROOT}/motion-language.md (the techniques picked for this film).
Decide which critiques to take and which to reject, and say why. Keep the locked decisions in MINDSET.md unless a critic shows a real story break; then say so explicitly. Keep it at ${FRAMES} frames, few words per screen.
WRITE ${lockPath}: for every screen in order: id (S01...), name, target length in frames, background colour, every on-screen word exactly (big lines and small source lines separately), the fact id for each number, the story job of the screen in one line, the elements (E-ids) it uses, and the emotional beat. Then a section "Changes from the storyboard" and "Rejected critiques".
Return confidence 0-1 that this script is strong and correct.`,
    { label: `creative-director:r${round}`, phase: 'Story', schema: CDS, effort: 'high' })
  const minScore = crits.length ? Math.min(...crits.map((c) => c.story_score)) : 0
  log(`Story round ${round}: critics ${crits.map((c) => c.story_score).join(', ')}; CD confidence ${cdRes && cdRes.confidence}`)
  if (cdRes && cdRes.confidence >= 0.8 && (round > 1 || minScore >= 7)) break
}

// ---------------- Plan ----------------
phase('Plan')
const plan = await agent(
  `${PRE}

ROLE: you are the motion director: a senior motion designer who has led type-led ad films (Apple, Stripe, Linear, Raycast style). You turn the locked script into an exact choreography that builders can implement without guessing.
INPUTS: ${lockPath}, ${ROOT}/motion-language.md (text techniques A, transitions B, curves C with exact numbers, camera D, pacing E, assets F, do-not list G), ${BOARD} (screen ideas and element placements), the approved style frames ${ROOT}/style-frames/*.png (view them) and their code ${RM}/src/StyleFrames.tsx, reference frames in ${ROOT}/refs/.
WRITE ${ROOT}/MOTION-PLAN.md. Per shot:
- exact frame range; background colour per frame range (flips are designed beats);
- layout: every text block and element with position (px on ${W}x${H}), size, font, weight, width axis, colour; match the style frames' sizes;
- choreography as a timeline: for every element and every line of type, enter and exit frames, technique id (A/F), the curve id (C1-C12) with its numbers, and why that curve fits the emotion; no element moves on an unnamed curve; no two consecutive entrances use the same technique; frames are never empty (elements enter, hover, travel on curves);
- camera: moves with start and end frames, log-scale zooms, curve ids, origin points; punch zooms on hits;
- blur policy per element: blur ONLY when motivated (motion blur on fast movement, or depth of field that visibly changes during a camera move or rack focus). Never a still element sitting blurred. List which elements are sharp;
- transition out: designed (B id) or cut, written as an exact HANDOFF so each shot can be built alone: the last frame of shot A and the first frame of shot B match by design (same colour field, same object position and velocity). If a transition needs an overlap, give the overlap frames and name the owning shot;
- sound cues: frame-exact hits, whooshes (start 5 frames early), ticks, silences, and the music's energy per shot;
- texture: which elements get grain or misregistration (elements only).
SET PIECE: ${SET_PIECE}. Design it as the most designed moment in the film: camera path with zoom-in, zoom-out and punch-ins on designed curves, anticipation before the hit, impact (C2/C8, camera shake with motion blur at 6 Hz max), the landing. Frame-by-frame detail.
ALSO WRITE ${RM}/src/SHOTS.json: [{"id":"S01","name":"...","start":0,"end":72}, ...] contiguous, covering 0-${FRAMES} exactly (end exclusive).
Return the shot list, the id of the set-piece shot, and your confidence.`,
  { label: 'motion-director', phase: 'Plan', schema: PLAN, effort: 'high' })
if (!plan) throw new Error('motion director returned nothing; check MOTION-PLAN.md and rerun with resume')
const SHOTS = plan.shots
log(`Plan: ${SHOTS.length} shots, set piece ${plan.set_piece_shot_id}`)

// ---------------- Foundation ----------------
phase('Foundation')
const ids = SHOTS.map((s) => s.id)
const foundation = await agent(
  `${PRE}

ROLE: you are the foundation engineer for the Remotion build. Builders will work in parallel on separate shot files, so you set up everything shared.
PROJECT: ${RM} (has package.json, node_modules, fonts, public/el/*.png, src/lib.tsx, src/StyleFrames.tsx, src/Root.tsx with style-frame compositions; maybe a starter src/core/curves.ts). Keep the style-frame compositions working.
BUILD in src/core/:
- curves.ts: every curve C1-C12 from motion-language.md section C with the exact numbers (springs via spring() with stiffness/damping/mass; beziers via Easing.bezier; C8-C11 as functions of time). Helpers: ease(frame, start, curveId), logZoom(t, from, to), twos(frame). Never the default spring config.
- camera.tsx: a 2.5D camera rig <Camera zoom x y rot origin shake> wrapping depth layers; motivated blur only (motion blur from velocity, depth of field from a focus distance that changes over time); a per-frame velocity helper with the blur formula and cap from motion-language.md.
- type.tsx: reusable components for the A techniques MOTION-PLAN.md uses (letter pop, width inflate on the wdth/wght axes, outline to fill, echo copies, replicate grid, slot swap, one-letter swap, split and slide, baseline mask rise, stretch and snap, counter roll in mono, particle dissolve, tracking collapse, nervous baseline, redaction bar, mono typewriter). Each takes a start frame and a curve id.
- elements.tsx: <Element id x y w ...> placing public/el PNGs with F1 arc entrance, F2 hover (golden-angle phase), F3 path motion with rotation along the tangent; riso texture via lib.tsx; NO default blur.
- transitions.tsx: the B transitions MOTION-PLAN.md uses.
- Master.tsx: reads src/SHOTS.json and sequences one component per shot (overlaps allowed when entries overlap; later shot on top).
- src/shots/<ID>.tsx for every id in ${JSON.stringify(ids)}: a placeholder exporting const <ID> (shows the id and name on its background colour) so builders only overwrite their own file.
- Root.tsx: register every shot as its own composition (duration from SHOTS.json) plus 'Master' (${W}x${H}, ${FPS}fps, ${FRAMES} frames). Keep the style-frame compositions.
Read ${ROOT}/MOTION-PLAN.md for what the shots need; implement exactly that, with named constants. Smoke test: npx tsc --noEmit (fix errors), then render 3 stills of Master at frames 0, ${Math.round(FRAMES / 2)}, ${FRAMES - 40} into ${ROOT}/renders/smoke/. Write ${RM}/CORE.md: the API of every core helper with a one-line example, so builders can use it without reading the code.`,
  { label: 'foundation-engineer', phase: 'Foundation', schema: DONE, effort: 'high' })

// ---------------- Build + Sound ----------------
phase('Build')
const groups = []
let cur = []
for (const s of SHOTS) {
  if (s.id === plan.set_piece_shot_id) { groups.push({ shots: [s], setPiece: true }); continue }
  cur.push(s)
  if (cur.length === 3) { groups.push({ shots: cur, setPiece: false }); cur = [] }
}
if (cur.length) groups.push({ shots: cur, setPiece: false })

const builderPrompt = (g, extra) => `${PRE}

ROLE: you are ${g.setPiece ? `the lead animator for the film's set piece (${SET_PIECE}). You are known for motion that feels physical: anticipation, impact, a camera that punches and breathes. This shot must be the most designed moment in the film` : 'a senior motion designer and animator building your shots to final quality'}.
YOUR SHOTS: ${g.shots.map((s) => `${s.id} "${s.name}" frames ${s.start}-${s.end}`).join('; ')}.
READ: ${ROOT}/MOTION-PLAN.md (your shots in full, plus the shots before and after yours for the handoff frames), ${lockPath}, ${RM}/CORE.md (use the core helpers; do not edit src/core/*, Root.tsx, Master.tsx or SHOTS.json), ${ROOT}/motion-language.md sections C, D, G, the style frames ${ROOT}/style-frames/*.png.
BUILD: overwrite only ${g.shots.map((s) => `src/shots/${s.id}.tsx`).join(', ')} in ${RM} (you may add helper files under src/shots/${g.shots[0].id}-*/). Implement the choreography exactly: every element and line of type on its named curve, camera on its curves, motivated blur only, texture on elements only, handoff frames matching the neighbours. Objects are the generated PNGs in public/el/; never draw a placeholder object in code.${extra ? '\nFIX TASK: ' + extra : ''}
CHECK YOUR WORK: npx tsc --noEmit. Render stills (npx remotion still src/index.ts <ID> --frame=N) at every key beat (each landing, each hit, first and last frame) into ${ROOT}/renders/shots/<ID>/ and LOOK at them with the Read tool, full size and at phone width. Then free -g and render the shot as video (npx remotion render src/index.ts <ID> ${ROOT}/renders/shots/<ID>.mp4 --concurrency=1) and extract a frame strip every 3 frames around the main moves to check the curves read (no snapping, no linear stops, no dead holds). Iterate until it meets the plan and the MINDSET standard.
Report: what you built, deviations from the plan and why, and your honest confidence 0-1.`

const soundPrompt = (extra) => `${PRE}

ROLE: you are the sound designer for trailers and motion graphics. The sound has to carry the film; with eyes closed the viewer should feel the escalation, the silence at the turn and the resolve at the end.
READ: ${ROOT}/MOTION-PLAN.md (frame-exact cues per shot), ${RM}/src/SHOTS.json (current frame ranges; it may change between rounds), ${ROOT}/EDIT-LOG.md if it exists, ${ROOT}/motion-language.md section E "How sound lands on cuts".
BUILD in ${ROOT}/audio/: CUES.md (every cue: frame, ms, sound, level, why), build.py that regenerates everything from CUES.md (numpy/scipy synthesis), sfx/, stems/ (music, sfx), mix.wav (48 kHz, 24-bit stereo, ${SECS} s). Music composed in code, a bed whose energy follows the film (tension rising through fast sections, the biggest moment on the set piece, near-silence with room tone at the turn, a warm resolve at the end). SFX physical and tactile: paper, ink, mechanical clicks, whooshes that start 5 frames before a cut, hits on landing frames, ticks pitched up through accelerating cuts. Keep music on its own stem so a licensed track can replace it.${extra ? '\nFIX TASK: ' + extra : ''}
CHECK: -14 LUFS integrated, true peak <= -1 dBTP (ffmpeg ebur128 and loudnorm), every cue onset within 1 frame (${(1000 / FPS).toFixed(1)} ms) of its frame, nothing below 30 Hz, no harsh 2-5 kHz build-up on repeated clicks. Report the numbers. You cannot hear; say so and rely on measurements.`

await parallel([
  () => agent(soundPrompt(''), { label: 'sound-designer', phase: 'Build', schema: DONE }),
  async () => {
    for (let i = 0; i < groups.length; i += 3) {
      const batch = groups.slice(i, i + 3)
      const r = await parallel(batch.map((g) => () => agent(builderPrompt(g, ''), {
        label: `build:${g.shots.map((s) => s.id).join('+')}`, phase: 'Build', schema: DONE, effort: g.setPiece ? 'high' : undefined })))
      log(`Built ${batch.map((g) => g.shots.map((s) => s.id).join('+')).join(', ')}: confidence ${r.map((x) => x && x.confidence).join(', ')}`)
    }
  },
])

// ---------------- Assemble / Review / Fix loop ----------------
const assemble = (round) => agent(
  `${PRE}

ROLE: you are the offline editor and assembler. You own pacing and the integrity of the cut.
TASK (round ${round}): in ${RM}, run npx tsc --noEmit, then free -g, then render Master to ${ROOT}/renders/master-r${round}.mp4 (npx remotion render src/index.ts Master ... --concurrency=2 --crf=18). If a shot fails to render, report which and why; do not rewrite shots. Rebuild audio first if ${ROOT}/audio/build.py exists (python3 build.py) so it matches the current SHOTS.json, then mux ${ROOT}/audio/mix.wav into ${ROOT}/renders/master-r${round}-sound.mp4 (AAC 320k, +faststart).
Make review material in ${ROOT}/renders/review-r${round}/: one contact sheet per shot (a frame every 4 frames, tiled, labelled with frame numbers), a whole-film sheet (one frame every ${FPS}), and frames -3..+3 around every cut.
Then watch it through those sheets: check the cut points, eye-trace continuity across cuts, pacing (does any shot drag, does any beat rush) and the handoff frames. Report problems as findings.`,
  { label: `assemble:r${round}`, phase: round === 1 ? 'Assemble' : 'Fix', schema: REVIEW })

const LENSES = [
  { key: 'motion', role: `a motion design director who judges curves and smoothness. Use frame strips (extract every frame across key moves with ffmpeg) to check that every move eases on a designed curve (no linear starts or stops, no snapping, no judder), springs settle cleanly, zooms read at constant log speed, and blur is motivated (motion blur only while moving fast, depth of field only with a camera move). Flag every unmotivated blur, dead hold, empty frame, slideshow-like moment and repeated entrance. The set piece (${SET_PIECE}) must be the best-animated moment; hold it to that bar.` },
  { key: 'story', role: `a story editor watching the cut, not reading the script. Judge whether the story reads from the pictures alone, muted: is each beat understood in one glance, does it build, does the turn land, does the ending intrigue. Flag confusion, rushed beats and dragging beats.` },
  { key: 'type', role: `a typographer and layout designer. Judge every frame with text at full size and at 390px wide: legibility in one glance, hierarchy, spacing, grid alignment, line breaks, kerning at display sizes, contrast, collisions between text and elements, frames that feel empty or cluttered.` },
  { key: 'sound', role: `a sound supervisor. Measure the final mix (ffmpeg ebur128, astats, silencedetect, onset detection against the cue frames in ${ROOT}/audio/CUES.md and the visual hit frames you can see in frame strips). Judge sync (within 1 frame), loudness (-14 LUFS, <= -1 dBTP), masking, harshness, whether the energy follows the picture, and whether the set piece and the turn are designed moments.` },
  { key: 'facts', role: `a fact checker and copy editor. Check every on-screen number and quote${FACTS ? ` against ${FACTS} and its caveats` : ''}, every line${WRITING ? ` against ${WRITING}` : ' for plain, short, human writing'}, spelling, and that no private person's name, handle or face appears. Any factual error is a blocker.` },
]
const review = (round) => parallel(LENSES.map((l) => () => agent(
  `${PRE}

ROLE: you are ${l.role}
You did not make this film; assume it has problems and find them. Do not edit any file.
MATERIAL (round ${round}): ${ROOT}/renders/master-r${round}-sound.mp4 (or master-r${round}.mp4), contact sheets in ${ROOT}/renders/review-r${round}/, ${ROOT}/MOTION-PLAN.md, ${lockPath}, ${RM}/src/SHOTS.json. Extract any further frames you need with ffmpeg and look at them with the Read tool.
For each finding: shot id, severity (blocker = must fix; major = clearly hurts the film; minor = polish), owner (shot = the shot's builder, sound, edit = timing or SHOTS.json), the issue, the exact fix, and your confidence 0-1. Give an overall score 0-10 for your lens and your confidence in the review.`,
  { label: `review:${l.key}:r${round}`, phase: 'Review', schema: REVIEW }))).then((r) => r.filter(Boolean))

phase('Assemble')
let round = 1
let ed = await assemble(round)
phase('Review')
let reviews = await review(round)
const shotToGroup = {}
groups.forEach((g, gi) => g.shots.forEach((s) => { shotToGroup[s.id] = gi }))

while (true) {
  const all = [...(ed ? ed.findings : []), ...reviews.flatMap((r) => r.findings)]
  const serious = all.filter((f) => (f.severity === 'blocker' || f.severity === 'major') && f.confidence >= 0.55)
  const scores = reviews.map((r) => r.score)
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
  log(`Round ${round}: scores ${scores.join(', ')} (avg ${avg.toFixed(1)}), ${serious.length} serious findings`)
  if ((serious.length === 0 && avg >= 8) || round >= MAX_ROUNDS) break
  phase('Fix')
  const fixable = all.filter((f) => f.severity !== 'minor' || f.confidence >= 0.8)
  const byGroup = {}
  const soundFixes = []
  const editFixes = []
  for (const f of fixable) {
    if (f.owner === 'sound') { soundFixes.push(f); continue }
    if (f.owner === 'edit') editFixes.push(f)
    const gi = shotToGroup[f.shot]
    if (gi === undefined) { if (f.owner !== 'edit') editFixes.push(f); continue }
    ;(byGroup[gi] = byGroup[gi] || []).push(f)
  }
  if (editFixes.length) {
    await agent(`${PRE}

ROLE: you are the editor. Apply these timing and edit findings by adjusting ${RM}/src/SHOTS.json (keep 0-${FRAMES} covered and contiguous) and, only where a fix needs it, the Master sequencing in src/core/Master.tsx. Never change shot internals. Note every frame change in ${ROOT}/EDIT-LOG.md so builders and sound can follow. Findings: ${JSON.stringify(editFixes)}`,
      { label: `edit-fix:r${round}`, phase: 'Fix', schema: DONE })
  }
  const gis = Object.keys(byGroup).map(Number)
  for (let i = 0; i < gis.length; i += 3) {
    await parallel(gis.slice(i, i + 3).map((gi) => () => agent(
      builderPrompt(groups[gi], `review round ${round} findings for your shots (fix every blocker and major; fix minors when cheap; if you disagree with a finding, say why). Also re-read ${ROOT}/EDIT-LOG.md and ${RM}/src/SHOTS.json in case your frame ranges changed. Findings: ${JSON.stringify(byGroup[gi])}`),
      { label: `fix:${groups[gi].shots.map((s) => s.id).join('+')}:r${round}`, phase: 'Fix', schema: DONE, effort: groups[gi].setPiece ? 'high' : undefined })))
  }
  await agent(soundPrompt(`round ${round}: re-sync every cue to the current SHOTS.json and ${ROOT}/EDIT-LOG.md, and fix these findings: ${JSON.stringify(soundFixes)}`),
    { label: `sound-fix:r${round}`, phase: 'Fix', schema: DONE })
  round++
  ed = await assemble(round)
  reviews = await review(round)
}

// ---------------- Finish ----------------
phase('Finish')
const fin = await agent(
  `${PRE}

ROLE: you are the finishing editor. Nothing new gets designed here.
TASK: in ${RM}, free -g, render Master at final quality (--crf=14, --concurrency=2) to ${ROOT}/final/master-video.mp4, rebuild audio (python3 ${ROOT}/audio/build.py), mux to ${ROOT}/final/master-${W}x${H}.mp4 (h264 high, yuv420p, AAC 320k, +faststart). Verify: frame count ${FRAMES}, duration ${SECS}s, -14 LUFS integrated within 0.5, true peak <= -1 dBTP, the palette inks sample within a small delta after encoding. Make ${ROOT}/final/contact-sheet.png (one frame per shot) and a 1280-wide thumbnail of the strongest frame. Report the numbers.`,
  { label: 'finishing-editor', phase: 'Finish', schema: DONE })

return {
  rounds: round,
  last_scores: reviews.map((r) => ({ score: r.score, verdict: r.verdict })),
  remaining: reviews.flatMap((r) => r.findings).filter((f) => f.severity !== 'minor'),
  finish: fin,
  story: cdRes,
  plan_confidence: plan.confidence,
  foundation: foundation && foundation.summary,
}
