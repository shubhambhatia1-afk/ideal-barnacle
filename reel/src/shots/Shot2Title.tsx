// Shot 2 · Headline — card: paper-title-card
// Source of tuned values: demos/typography/paper-title-card/PaperTitleCard.tsx
// Kept: letterpress word entry scale 1.28→1 + blur 7px→0 + opacity over 9 f with
// bezier(0.2,0.75,0.3,1); exactly one accent (italic + accent colour); short accent dash
// that grows scaleX 0→1 as the closing signal (18 f, bezier(0.3,0,0.2,1)).
// Adapted: words are grouped by line, and each line starts on a half-beat so its press lands
// on the music (timeline.ts S2). The accent is the hero's own phrase "Real exam technique."
// (site hero copy). No trailing fade: the storyboard cuts to shot 3 on the beat.
// Re-skinned: grid paper, DM Serif Display, navy ink, orange accent.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, F, gridPaper } from '../tokens';
import { S2 } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const LINES: { words: string[]; accent?: boolean }[] = [
  { words: ['Small', 'groups.'] },
  { words: ['Real', 'teacher.'] },
  { words: ['Real', 'exam', 'technique.'], accent: true },
];

export const Shot2Title: React.FC<{ lead?: number }> = ({ lead = 0 }) => {
  const frame = useCurrentFrame() - lead;
  const dash = interpolate(frame, [S2.dash[0], S2.dash[1]], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  // the sheet's leading edge (navy top rule) shows only while it slides up over shot 1
  return (
    <AbsoluteFill style={{ ...gridPaper(), borderTop: frame < 0 ? `3px solid ${C.navy}` : undefined }}>
      {/* content column = safe area (x 72–930, y 220–1500), centred */}
      <div style={{ position: 'absolute', left: 72, width: 858, top: 220, height: 1280, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        {LINES.map((line, li) => (
          <div key={li} style={{ fontFamily: F.display, fontSize: line.accent ? 94 : 128, lineHeight: 1.16, letterSpacing: '-0.012em', color: line.accent ? C.orange : C.navy, fontStyle: line.accent ? 'italic' : 'normal', display: 'flex', columnGap: '0.24em', whiteSpace: 'nowrap', marginTop: line.accent ? 10 : 0 }}>
            {line.words.map((w, wi) => {
              const delay = S2.lineStarts[li] + wi * S2.wordGap;
              const t = interpolate(frame, [delay, delay + S2.wordDur], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.75, 0.3, 1) });
              return (
                <span key={wi} style={{ display: 'inline-block', opacity: t, transform: `scale(${(1.28 - 0.28 * t).toFixed(4)})`, filter: t < 1 ? `blur(${((1 - t) * 7).toFixed(2)}px)` : undefined }}>
                  {w}
                </span>
              );
            })}
          </div>
        ))}
        <div style={{ height: 7, width: 220, marginTop: 48, background: C.orange, transform: `scaleX(${dash})` }} />
      </div>
    </AbsoluteFill>
  );
};
