// Shot 5 · Resource hub lesson pack — card: card-stack
// Source of tuned values: demos/ui-entrance/card-stack/CardStack.tsx
// Kept: two separated motion layers (each sheet's own entry spring + one shared spread clock);
// entry springs damping 13 / stiffness 150 from below the frame, start frames distributed with
// EASE.out so the gaps shrink (thunk — thunk-thunk); ±9° alternating flight tilt that settles,
// vertical motion blur from speed (≤10 px); 5 px stack dip on each seat (sin envelope 9 f);
// deterministic ±3.2° / ±11 px stack jitter; 2 % squeeze in the 10 f before the spread;
// spread spring damping 20 / stiffness 95 (one light overshoot); transform-origin 50% 130%;
// zIndex = order, never swapped (pitfall: no top-sheet jump); slow push on the stack, ease back
// for the spread; the spread starts only after the last sheet has seated (pitfall).
// Adapted for a 1080-wide vertical frame and four sheets (even count, so no centre card is pulled):
// the spread opens vertically into the styleframe's readable cascade (tops 0/190/380/570,
// angles −2/1.2/−0.6/0) instead of a sideways fan; the "hero" beat is a pen tick on the quiz sheet.
// Re-skinned: paper sheets with 3 px navy border + hard offset shadow, orange numerals, grid paper.
// Material: "Inside every lesson pack" on mathswithmrb.com / hub sample lesson.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, F, gridPaper } from '../tokens';
import { Kicker, PenTick, Scribble } from '../components';
import { EASE, clamp01, mix, ramp, rand, springAt } from '../lib/motion';
import { S5 } from '../timeline';

const SHEETS = [
  { no: '1', title: 'Notes', body: 'Key ideas and fully worked examples.' },
  { no: '2', title: 'Three-tier worksheet', tiers: ['Foundation', 'Core', 'Challenge'] },
  { no: '3', title: 'Full worked solutions', body: 'Every step, not just the final answer.' },
  { no: '4', title: 'Five-question exit quiz', body: 'A quick check of what stuck.', tick: true },
];
const N = SHEETS.length;
const LEFT = 96;
const SW = 770;
const SH = 250;
const TOP = 650;
const STEP = 190;
const ANGLES = [-2, 1.2, -0.6, 0];
const STACK_Y = 285; // where the pile sits (middle of the cascade)
const DROP = 1500;
const SAFE_BOTTOM = 1500; // text on a sheet only shows once the sheet has risen clear of the bottom UI zone

// faster and faster (gaps 18 → 14 → 11 f); with four sheets the demo's EASE.out stagger bunches 2–4 into 6 f
export const SHEET_STARTS: number[] = [...S5.starts];
const inAt = (f: number, i: number) => (f < SHEET_STARTS[i] ? 0 : springAt(f, SHEET_STARTS[i], { damping: 13, stiffness: 150 }));

export const Shot5Hub: React.FC<{ lead?: number }> = ({ lead = 0 }) => {
  const f = useCurrentFrame() - lead;
  const dip = SHEET_STARTS.reduce((d, s) => d + Math.sin(clamp01((f - s - 6) / 9) * Math.PI) * 5, 0);
  const squeeze = 1 - 0.02 * Math.sin(clamp01((f - (S5.fan - 6)) / 10) * Math.PI);
  const fan = f < S5.fan ? 0 : springAt(f, S5.fan, { damping: 20, stiffness: 95 });
  const camPush = mix(1, 1.03, ramp(f, 0, S5.fan, EASE.smooth));
  const cam = mix(camPush, 1, ramp(f, S5.fan - 4, 40, EASE.smooth));
  const headIn = ramp(f, S5.head, 14, EASE.out);

  return (
    <AbsoluteFill style={{ ...gridPaper(), overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: LEFT, top: 244, right: 150, color: C.navy, opacity: headIn, transform: `translateY(${(1 - headIn) * 24}px)` }}>
        <Kicker>Resource hub · 24/7</Kicker>
        <div style={{ fontFamily: F.display, fontSize: 104, lineHeight: 1.02, marginTop: 22, whiteSpace: 'nowrap' }}>
          Every lesson,
          <br />
          <Scribble frame={f} a={8} b={20}>
            online.
          </Scribble>
        </div>
      </div>

      <AbsoluteFill style={{ transform: `scale(${cam.toFixed(4)})`, transformOrigin: `${LEFT + SW / 2}px ${TOP + STACK_Y + SH / 2}px` }}>
        <div style={{ position: 'absolute', inset: 0, perspective: '1800px' }}>
          {SHEETS.map((s, i) => {
            if (f < SHEET_STARTS[i]) return null;
            const p = inAt(f, i);
            const y = (1 - p) * DROP;
            const vy = (1 - inAt(f + 0.5, i) - (1 - inAt(f - 0.5, i))) * DROP;
            const blurY = Math.min(10, Math.abs(vy) * 0.18);
            const jitR = (rand(i * 3 + 1) - 0.5) * 6.4;
            const jitY = (rand(i * 5 + 2) - 0.5) * 22;
            const tilt = (i % 2 ? 1 : -1) * 9 * (y / DROP);
            const rot = mix(jitR + tilt, ANGLES[i], fan);
            const ty = mix(STACK_Y + jitY, i * STEP, fan);
            const sh = 20 + 26 * (y / DROP);
            // the paper may pass through the bottom zone in flight; its words stay hidden until the sheet's
            // foot clears it. Measured against the pile position (not the spread), so once a sheet has
            // left the zone its text stays fully opaque, including in the cascade (the 4th sheet rests at 1470).
            const textOp = clamp01((SAFE_BOTTOM - (TOP + STACK_Y + jitY + y + SH)) / 50);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute', left: LEFT, top: TOP, width: SW, height: SH, zIndex: i,
                  transformOrigin: '50% 130%',
                  transform: `translate3d(0px, ${(ty + y + dip).toFixed(2)}px, ${i * 2}px) rotate(${rot.toFixed(3)}deg) scale(${squeeze.toFixed(4)})`,
                }}
              >
                {blurY > 0.4 && (
                  <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                    <filter id={`cs-vb-${i}`} x="-10%" y="-30%" width="120%" height="160%">
                      <feGaussianBlur stdDeviation={`0 ${blurY.toFixed(2)}`} />
                    </filter>
                  </svg>
                )}
                <div
                  style={{
                    position: 'absolute', inset: 0, background: C.paper, border: `3px solid ${C.navy}`, boxSizing: 'border-box',
                    boxShadow: `${sh.toFixed(1)}px ${sh.toFixed(1)}px 0 ${C.navy}`,
                    padding: '30px 36px', display: 'flex', gap: 28, alignItems: 'flex-start', color: C.navy,
                    filter: blurY > 0.4 ? `url(#cs-vb-${i})` : undefined,
                  }}
                >
                  <span style={{ fontFamily: F.display, fontSize: 72, lineHeight: 1, color: C.orange, minWidth: 52, opacity: textOp }}>{s.no}</span>
                  <div style={{ flex: 1, opacity: textOp }}>
                    <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 48, lineHeight: 1.12 }}>{s.title}</div>
                    {s.body && <div style={{ fontFamily: F.body, fontWeight: 400, fontSize: 34, lineHeight: 1.3, color: C.slate, marginTop: 10 }}>{s.body}</div>}
                    {s.tiers && (
                      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                        {s.tiers.map((t, k) => (
                          <span key={t} style={{ fontFamily: F.body, fontWeight: 600, fontSize: 32, border: `3px solid ${k === 2 ? C.orange : C.navy}`, background: k === 2 ? C.orange : 'transparent', padding: '6px 14px' }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {s.tick && (
                    <div style={{ position: 'absolute', right: 30, top: 26 }}>
                      <PenTick at={S5.quizTick} frame={f} size={78} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
