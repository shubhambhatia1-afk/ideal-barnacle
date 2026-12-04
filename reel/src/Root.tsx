import React from 'react';
import { Composition } from 'remotion';
import { z } from 'zod';
import { Main } from './Main';
import { DURATION, FPS } from './timeline';

export const reelSchema = z.object({
  bgm: z.boolean(),
  /** Draw the Instagram Reels safe-area guide (QA only, never in deliveries). */
  safeGuide: z.boolean(),
});
export type ReelProps = z.infer<typeof reelSchema>;

export const Root: React.FC = () => (
  <Composition
    id="MrbReel"
    component={Main}
    durationInFrames={DURATION}
    fps={FPS}
    width={1080}
    height={1920}
    schema={reelSchema}
    defaultProps={{ bgm: true, safeGuide: false }}
  />
);
