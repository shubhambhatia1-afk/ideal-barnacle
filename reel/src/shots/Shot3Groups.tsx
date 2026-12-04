// Shot 3 · Groups of 3–6 — card: vertical-word-roll-blur-cycle
// Source of tuned values: demos/typography/vertical-word-roll-blur-cycle/VerticalWordRollBlurCycle.tsx
// Kept (scaled ×4 from the demo's 480-wide design space, as its DesignStage did):
//  - each step 0.7·outQuint + 0.3·outBack over a 16 f window, windows never overlap (pitfall)
//  - reel = translateY(ROW − p·ROW), mask shows exactly three rows with soft top/bottom edges
//  - distance channels: blur 3d (d<1) / 3+2·min(d−1,1) (d≥1), opacity 1−0.65d / max(.1,.35−.23(d−1)),
//    roll-speed vertical motion blur ≤4, drum squash ≤14 %, vertical-only feGaussianBlur
//  - colour 1−2.4d: only the settled word takes colour; stem and wheel share size and weight;
//    stem never jumps (flex + fixed mask width sized for the longest word "3–6.")
// Adapted: 5 entries / 4 steps (3 → 4 → 5 → 6 → 3–6), steps start on beats b13–b16. Settled
// interim numbers ink to navy; only the answer "3–6." dyes orange (storyboard). No end fade:
// the storyboard cuts on the beat. The stem + visible word are kept centred: the row glides by
// half the change in word width, following the roll's own progress p (no step jumps). "Nobody hides." types in underneath (site copy:
// "Small enough that nobody hides").
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, F, gridPaper } from '../tokens';
import { E, clamp01, mixHex, seg } from '../lib/motion';
import { S3 } from '../timeline';

const K = 4; // demo design px → output px
const FONT = 124;
const ROW = 44 * K * (FONT / 120); // ≈182
const WORDS = ['3.', '4.', '5.', '6.', '3–6.'];
const DIM = '#B9C2D3';
const MASK_W = 270;

const reelAt = (f: number) => {
  let p = 0;
  for (const s of S3.steps) {
    const u = seg(f, s, s + S3.window);
    p += 0.7 * E.outQuint(u) + 0.3 * E.outBack(u);
  }
  return p;
};

const NOBODY = 'Nobody hides.';

// Width of each roll word at the final font (fonts are loaded before rendering starts), so the
// stem + visible word stay centred in the safe column as the roll moves from "3." to "3–6.".
let widths: number[] | null = null;
const wordWidths = () => {
  if (widths) return widths;
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return WORDS.map(() => MASK_W);
  ctx.font = `${FONT}px ${F.display}`;
  widths = WORDS.map((w) => ctx.measureText(w).width * (1 - 0.01)); // letterSpacing −0.01em ≈ −1 %
  return widths;
};
const visibleWidth = (p: number) => {
  const w = wordWidths();
  const i = Math.max(0, Math.min(w.length - 1, Math.floor(p)));
  const j = Math.min(w.length - 1, i + 1);
  const t = clamp01(p - i);
  return w[i] + (w[j] - w[i]) * t;
};

export const Shot3Groups: React.FC<{ lead?: number }> = ({ lead = 0 }) => {
  const frame = useCurrentFrame() - lead;
  const p = reelAt(frame);
  const speed = Math.abs(reelAt(frame + 0.5) - reelAt(frame - 0.5));
  const motionBlur = Math.min(4 * K, speed * ROW * 0.22);

  const chars = Math.max(0, Math.floor((frame - S3.typeStart) / S3.typePerChar));
  const typed = NOBODY.slice(0, chars);
  const typingDone = S3.typeStart + NOBODY.length * S3.typePerChar;
  const caretOn = frame >= S3.typeStart && (frame < typingDone || (frame < typingDone + 24 && Math.floor((frame - typingDone) / 4) % 2 === 0));

  return (
    <AbsoluteFill style={{ ...gridPaper() }}>
      <div style={{ position: 'absolute', left: 72, width: 858, top: 220, height: 1280, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, fontFamily: F.display, fontSize: FONT, color: C.navy, letterSpacing: '-0.01em', transform: `translateX(${((MASK_W - visibleWidth(p)) / 2).toFixed(2)}px)` }}>
          <div style={{ whiteSpace: 'nowrap' }}>Groups of</div>
          <div
            style={{
              position: 'relative',
              height: ROW * 3,
              width: MASK_W,
              overflow: 'hidden',
              WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 26%, #000 74%, transparent 100%)',
              maskImage: 'linear-gradient(180deg, transparent 0%, #000 26%, #000 74%, transparent 100%)',
            }}
          >
            <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${(ROW - p * ROW).toFixed(2)}px)` }}>
              {WORDS.map((w, i) => {
                const d = Math.abs(i - p);
                const blur = (d < 1 ? 3 * d : 3 + 2 * Math.min(d - 1, 1)) * K + motionBlur;
                const op = d < 1 ? 1 - 0.65 * d : Math.max(0.1, 0.35 - 0.23 * (d - 1));
                const squash = 1 - 0.14 * Math.min(1, d / 1.4);
                const target = i === WORDS.length - 1 ? C.orange : C.navy;
                const fid = `roll-${i}`;
                return (
                  <div key={w} style={{ position: 'relative', height: ROW }}>
                    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                      <filter id={fid} x="-10%" y="-120%" width="120%" height="340%" colorInterpolationFilters="sRGB">
                        <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
                      </filter>
                    </svg>
                    <div
                      style={{
                        height: ROW,
                        display: 'flex',
                        alignItems: 'center',
                        whiteSpace: 'nowrap',
                        filter: blur > 0.2 ? `url(#${fid})` : undefined,
                        opacity: op,
                        transform: `scaleY(${squash.toFixed(4)})`,
                        color: mixHex(DIM, target, clamp01(1 - d * 2.4)),
                      }}
                    >
                      {w}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 20, height: 90, display: 'flex', alignItems: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 68, color: C.navy, letterSpacing: '-0.01em' }}>
          <span style={{ whiteSpace: 'pre' }}>{typed}</span>
          <span style={{ display: 'inline-block', width: 8, height: 64, marginLeft: 6, background: C.orange, opacity: caretOn ? 1 : 0 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const nobodyTypingFrames = () => [S3.typeStart, S3.typeStart + NOBODY.length * S3.typePerChar] as const;
