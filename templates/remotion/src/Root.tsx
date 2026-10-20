import React from 'react';
import {Composition} from 'remotion';
import {SF01, SF02, SF03} from './StyleFrames';

// Style frames are 2-frame compositions, rendered as stills.
// The foundation engineer later adds one composition per shot (from SHOTS.json) and 'Master'.
const still = {fps: 24, width: 1920, height: 1080, durationInFrames: 2};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SF01" component={SF01} {...still} />
    <Composition id="SF02" component={SF02} {...still} />
    <Composition id="SF03" component={SF03} {...still} />
  </>
);
