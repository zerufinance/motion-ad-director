// A living test sheet for the core: every helper on screen once, in 60-frame
// scenes. Not part of the film. Render a frame to see a helper working:
//   npx remotion still CoreDemo out.png --frame=40
// Scene k occupies frames 60k..60k+59 (no <Sequence>, so shutter blur works).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Camera, camTrack, Hud, shakeXY} from './camera';
import {ease, tween} from './curves';
import {E02_DIAL_R, E02_HUB, Element, pngPoint, RisoBlob, RisoShape, roundRectPath, YouDot} from './elements';
import {ShotFrame} from './shot';
import {boltPath, circleD, morphPath, RisoBand, ShapeWipe} from './transitions';
import {
  CounterRoll,
  Echo,
  LetterPop,
  LetterSwap,
  MaskRise,
  NervousBaseline,
  OutlineToFill,
  ParticleDissolve,
  Redaction,
  Replicate,
  SlotSwap,
  SplitSlide,
  StretchSnap,
  TrackingCollapse,
  Typewriter,
  WeightBreath,
  WidthInflate,
} from './type';
import {BLUE, FONT, IND, INK, MUTED, OFF, YEL} from '../lib';

const Label: React.FC<{t: string; dark?: boolean}> = ({t, dark}) => (
  <div style={{position: 'absolute', left: 24, top: 18, fontFamily: FONT.mono, fontSize: 22, color: dark ? '#9AA3B2' : MUTED}}>{t}</div>
);

const Scene0: React.FC<{o: number}> = ({o}) => (
  <ShotFrame bg={[[0, OFF], [o + 30, INK]]}>
    <Label t="scene 0 · A10 A1 A20 A14 A4 A3 · flip f30" dark />
    <MaskRise pos={{position: 'absolute', left: 160, top: 120}} lines={['YOU’RE']} start={o} progressShift={3} style={{fontFamily: FONT.display, fontWeight: 700, fontSize: 150, lineHeight: 0.92, letterSpacing: '-0.02em', color: useCurrentFrame() >= o + 30 ? OFF : INK}} />
    <LetterPop pos={{position: 'absolute', left: 160, top: 258}} text="EARLY" start={o + 4} stagger={1.5} style={{fontFamily: FONT.display, fontWeight: 700, fontSize: 330, lineHeight: 0.92, letterSpacing: '-0.02em', color: useCurrentFrame() >= o + 30 ? OFF : INK}} />
    <Redaction start={o + 30} left={146} top={300} width={1180} height={260} color={OFF} />
    <Typewriter pos={{position: 'absolute', left: 168, top: 620}} text="someone got there first." start={o + 36} rate={2} style={{fontFamily: FONT.mono, fontSize: 44, color: OFF}} />
    <OutlineToFill pos={{position: "absolute", left: 160, top: 720}} text="29 wallets." start={o + 2} color={IND} style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 64}} />
    <WeightBreath pos={{position: 'absolute', left: 900, top: 720}} text="they were earlier." start={o + 10} dur={12} from={100} to={400} rise={27} style={{fontFamily: FONT.display, fontStyle: 'italic', fontSize: 96, color: IND}} />
  </ShotFrame>
);

const Scene1: React.FC<{o: number}> = ({o}) => {
  const frame = useCurrentFrame();
  const keys = [
    {at: o, s: 1, cx: 960, cy: 540},
    {at: o + 20, s: 1.04, about: {x: 600, y: 640}},
    {at: o + 24, s: 2.5, about: {x: 1200, y: 400}, curve: 'C6' as const},
    {at: o + 50, s: 1, cx: 960, cy: 540, curve: 'C4' as const},
  ];
  const camAt = (f: number) => ({...camTrack(f, keys), ...shakeXY(f, o + 24, 8, 4.8, Math.PI / 4, (3 * Math.PI) / 4, o + 37)});
  const sw = {x: 600, y: 560, w: 620};
  const hub = pngPoint('E02-nohand', sw, E02_HUB.x, E02_HUB.y);
  const theta = tween(frame, o, 28, 'C4', 10, 352);
  const handLen = 0.82 * E02_DIAL_R * (sw.w / 871);
  const dotAt = (f: number) => ({x: tween(f, o + 30, 10, 'C6', 1000, 1700), y: 900});
  const d = dotAt(frame);
  return (
    <ShotFrame bg={INK}>
      <Camera cam={camAt} blurOn={[[o + 21, o + 23]]}>
        <RisoBlob x={1800} y={130} r={100} color={BLUE} second={INK} hover={{i: 2}} kicks={[o + 24]} />
        <Element id="E02-nohand" {...sw} kicks={[o + 28]} />
        <div style={{position: 'absolute', left: hub.x - 4, top: hub.y - handLen, width: 8, height: handLen, background: INK, borderRadius: 4, transformOrigin: '50% 100%', transform: `rotate(${theta}deg)`, clipPath: 'polygon(31% 0, 69% 0, 100% 100%, 0 100%)'}} />
        <div style={{position: 'absolute', left: hub.x - 8, top: hub.y - 8, width: 16, height: 16, borderRadius: 8, background: INK}} />
        <Element id="E05" x={1700} y={860} w={190} rot={12} hover={{i: 1}} enter={{start: o, from: {x: 2300, y: 1300}}} />
        <Element id="E01" x={1300} y={420} w={420} enter={{start: o + 2, from: {x: 2100, y: -200}, rotFrom: 12}} />
        <RisoShape x={1200} y={400} w={200} h={120} d={roundRectPath(200, 120, 24)} color={IND} second={BLUE} />
        <YouDot x={d.x} y={d.y} d={36} color={OFF} prev={dotAt(frame - 1)} landAt={o + 40} />
      </Camera>
      <Hud cam={camAt(frame)} share={0.3}>
        <Label t="scene 1 · camTrack punch (blur f21-23) · shake · F1 F2 · kicks · dot smear" dark />
      </Hud>
    </ShotFrame>
  );
};

const Scene2: React.FC<{o: number}> = ({o}) => (
  <ShotFrame bg={OFF}>
    <Label t="scene 2 · A2 A15 A7 A8 A9 A11" />
    <WidthInflate pos={{position: 'absolute', left: 0, top: 60}} text="VOLUME" start={o} scaleX style={{fontSize: 200, lineHeight: 1, color: INK}} />
    <CounterRoll pos={{position: 'absolute', left: 120, top: 330}} from={0} to={128} start={o} dur={28} prefix="$" suffix="M" style={{fontSize: 160, color: INK}} />
    <SlotSwap pos={{position: 'absolute', left: 900, top: 360}} words={['HIDDEN BAGS.', 'BUNDLES.', 'FAKE VOLUME.']} lineHeight={110} width={900} rolls={[{at: o + 10, curve: 'C6', dur: 4}, {at: o + 30, curve: 'C1', sigma: 'speed'}]} style={{fontFamily: FONT.mono, fontSize: 90, color: INK}} />
    <LetterSwap pos={{position: 'absolute', left: 120, top: 560}} from="HOLD" to="SOLD" at={o + 20} style={{fontFamily: FONT.sans, fontWeight: 900, fontVariationSettings: "'wdth' 125, 'wght' 900", fontSize: 160, color: INK}} />
    <SplitSlide pos={{position: 'absolute', left: 900, top: 600}} text="you ape" start={o + 5} style={{fontFamily: FONT.display, fontWeight: 700, fontSize: 110, color: INK}} />
    <StretchSnap pos={{position: 'absolute', left: 120, top: 820}} start={o + 8} dy={-114}>
      <div style={{fontFamily: FONT.display, fontWeight: 700, fontSize: 150, lineHeight: 1, color: INK}}>minute one.</div>
    </StretchSnap>
  </ShotFrame>
);

const Card: React.FC<{o: number}> = ({o}) => {
  const frame = useCurrentFrame();
  const x = tween(frame, o + 4, 10, 'C2', 300, 900);
  return <div style={{position: 'absolute', left: x, top: 640, width: 360, height: 180, borderRadius: 24, background: OFF, border: `3px solid ${INK}`}} />;
};

const STEPS = [
  {at: 0, cells: [{x: 1500, y: 260}], w: 160},
  {at: 6, cells: [{x: 1400, y: 260}, {x: 1600, y: 260}], w: 120},
  {at: 9, cells: [{x: 1400, y: 200}, {x: 1600, y: 200}, {x: 1400, y: 320}, {x: 1600, y: 320}], w: 90},
];

const Scene3: React.FC<{o: number}> = ({o}) => (
  <ShotFrame bg={INK}>
    <Label t="scene 3 · A16 dissolve · A19 · A18 · A5 echo · A6 replicate" dark />
    <ParticleDissolve
      pos={{position: 'absolute', left: 0, top: 120}}
      text="YOU"
      start={o + 20}
      dur={12}
      drift={300}
      color={OFF}
      font={{family: "'Zodiak'", size: 300, weight: 700, letterSpacingEm: -0.03}}
      lineHeight={1}
      boxWidth={1200}
    />
    <NervousBaseline pos={{position: 'absolute', left: 1250, top: 420}} text="EXIT" start={o} amp={2} style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 112, color: IND}} />
    <TrackingCollapse pos={{position: 'absolute', left: 0, top: 480}} left="AN" right="ALTERNATIVE" gapFrom={417} gapTo={37} start={o + 4} dur={36} style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 110, color: OFF}} />
    <Echo lag={2} offset={(i) => ({transform: `translate(${i * 70}px, ${-i * 22}px)`})}>
      <Card o={o} />
    </Echo>
    <Replicate steps={STEPS.map((s) => ({...s, at: o + s.at}))} render={(i, w) => <div style={{width: w, height: w * 0.6, borderRadius: 14, background: IND}} />} />
  </ShotFrame>
);

const Scene4: React.FC<{o: number}> = ({o}) => {
  const frame = useCurrentFrame();
  const t = ease(frame, o + 30, 14, 'C4');
  return (
    <ShotFrame bg={INK}>
      <Label t="scene 4 · B7 pill wipe f6-17 · B8 dot→bolt f30-44 · B10 band f48-58" dark />
      {frame < o + 26 ? <ShapeWipe from={{x: 2120, y: 1180}} to={{x: 1620, y: 930}} enterStart={o + 6} enterDur={6} growStart={o + 12} growTo={16.5} w={280} h={150} color={OFF} /> : null}
      {frame >= o + 26 ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <path d={morphPath(t, circleD(812, 685, 12), boltPath(656, 540, 220))} fill={t > 0.5 ? YEL : OFF} />
        </svg>
      ) : null}
      <RisoBand start={o + 48} />
    </ShotFrame>
  );
};

export const CoreDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const k = Math.min(4, Math.floor(frame / 60));
  const o = k * 60;
  if (k === 0) return <Scene0 o={o} />;
  if (k === 1) return <Scene1 o={o} />;
  if (k === 2) return <Scene2 o={o} />;
  if (k === 3) return <Scene3 o={o} />;
  return <Scene4 o={o} />;
};
