import React from 'react';
import {Composition} from 'remotion';
import {IdeaFactoryPromo, TOTAL_DURATION_FRAMES} from './IdeaFactoryPromo';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="IdeaFactoryPromo"
      component={IdeaFactoryPromo}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
