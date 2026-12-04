import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import type { ReelProps } from './Root';
import { SHOTS, TRANSITIONS } from './timeline';
import { clamp01 } from './lib/motion';
import { SAFE } from './tokens';
import { Shot1Worked } from './shots/Shot1Worked';
import { Shot2Title } from './shots/Shot2Title';
import { Shot3Groups } from './shots/Shot3Groups';
import { Shot4Courses } from './shots/Shot4Courses';
import { Shot5Hub } from './shots/Shot5Hub';
import { Shot6End } from './shots/Shot6End';
import { Soundtrack } from './Soundtrack';

const span = (from: number, to: number) => ({ from, durationInFrames: to - from });

// Shot 1 → 2: shot 2's sheet slides up over shot 1 and lands on beat 8; shot 1 drifts up a little.
// Symmetric in-out ease: the sheet travels the whole 14 f (an expo-out covered the frame in
// ~5 f and then left half a second of blank paper before the first word).
const SLIDE_EASE = Easing.bezier(0.45, 0, 0.55, 1);
const PaperUp: React.FC<{ children: React.ReactNode; under?: boolean; seqFrom: number }> = ({ children, under, seqFrom }) => {
  const f = useCurrentFrame() + seqFrom; // absolute frame
  const { from, to } = TRANSITIONS.paperUp;
  const t = SLIDE_EASE(clamp01((f - from) / (to - from)));
  const y = under ? -90 * t : (1 - t) * 1920;
  return <AbsoluteFill style={{ transform: `translateY(${y.toFixed(2)}px)` }}>{children}</AbsoluteFill>;
};

const SafeGuide: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: 'rgba(255,0,80,.18)', borderBottom: '3px dashed rgba(255,0,80,.8)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: SAFE.bottom, bottom: 0, background: 'rgba(255,0,80,.18)', borderTop: '3px dashed rgba(255,0,80,.8)' }} />
    <div style={{ position: 'absolute', left: SAFE.right, right: 0, top: SAFE.top, height: SAFE.bottom - SAFE.top, background: 'rgba(255,0,80,.18)', borderLeft: '3px dashed rgba(255,0,80,.8)' }} />
  </AbsoluteFill>
);

export const Main: React.FC<ReelProps> = ({ bgm, safeGuide }) => {
  const s2Lead = SHOTS.s2_title.from - TRANSITIONS.paperUp.from;
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      <Sequence {...span(0, SHOTS.s1_worked.to)} name="1 · worked example">
        <PaperUp under seqFrom={0}>
          <Shot1Worked />
        </PaperUp>
      </Sequence>
      <Sequence {...span(TRANSITIONS.paperUp.from, SHOTS.s2_title.to)} name="2 · headline">
        <PaperUp seqFrom={TRANSITIONS.paperUp.from}>
          <Shot2Title lead={s2Lead} />
        </PaperUp>
      </Sequence>
      <Sequence {...span(SHOTS.s3_groups.from, SHOTS.s3_groups.to)} name="3 · groups of 3–6">
        <Shot3Groups />
      </Sequence>
      <Sequence {...span(SHOTS.s4_courses.from, SHOTS.s4_courses.to)} name="4 · every course">
        <Shot4Courses />
      </Sequence>
      <Sequence {...span(SHOTS.s5_hub.from, TRANSITIONS.navyWipe.to)} name="5 · resource hub">
        <Shot5Hub />
      </Sequence>
      <Sequence {...span(SHOTS.s6_end.from, SHOTS.s6_end.to)} name="6 · end card">
        <Shot6End />
      </Sequence>
      <Soundtrack bgm={bgm} />
      {safeGuide && <SafeGuide />}
    </AbsoluteFill>
  );
};
