import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import {UiTest} from './ui/UiTest';
import {FPS, FRAMES} from './motion';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="UiTest" component={UiTest} durationInFrames={600} fps={FPS} width={1920} height={1080} />
  </>
);
