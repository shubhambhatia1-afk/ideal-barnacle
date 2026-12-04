// Shot 4 · Every HSC course — card: row-embed
// Source of tuned values: demos/ui-entrance/row-embed/RowEmbed.tsx
// Kept: cues 12/22/31/39/46 (gaps 10→7, faster and faster), 12 f flight with
// bezier(.5,0,.8,.75) so rows still carry speed into the slot; perspective(900px)
// translateY(−120·air) rotateX(16°·air); scale 1.06→0.995 then a 4 f press back to 1;
// vertical motion blur ≤3.2 px from row speed; empty slot patch + faint dashed slot frame that
// brightens as its row approaches and disappears 2 f after touchdown (pitfall: rows land in real
// slots, Q9); bottom-edge accent seam opening from the centre over 5 f (out cubic), gone by 8 f,
// clipped to the row width; slow camera push while rows rain, ending as the last row lands.
// Adapted: the seam is 3 px (the row's border width) laid over the bottom border, and a paper
// set-down plays per row because the approved storyboard asks for it (the card prefers none).
// The flight drop is 72 px (demo 120) and flyers pass under landed rows (see DROP).
// Re-skinned: rows are site course cards (3 px navy border, hard navy offset shadow whose offset
// grows with height instead of a soft blur), orange seam without glow (Direction A: no glows).
// Material: course names and focus from the public Courses section (no prices on screen).
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, F, gridPaper } from '../tokens';
import { Kicker } from '../components';
import { EASE, mix, ramp } from '../lib/motion';
import { S4 } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FLY_EASE = Easing.bezier(0.5, 0, 0.8, 0.75);

// Course rows (names and focus phrases from mathswithmrb.com #courses).
const ROWS = [
  { name: 'Year 10', years: 'Year 10', focus: 'Algebra, functions, trigonometry' },
  { name: 'Standard', years: 'Years 11–12', focus: 'Financial maths, networks, statistics' },
  { name: 'Advanced', years: 'Years 11–12', focus: 'Calculus, trig, exponentials and logs' },
  { name: 'Extension 1', years: 'Years 11–12', focus: 'Proof, vectors, binomial distribution' },
  { name: 'Extension 2', years: 'Year 12', focus: 'Complex numbers, proof, mechanics' },
];
const X = 96;
const W = 790;
const Y0 = 590;
const H = 140;
const GAP = 26;
const rowY = (i: number) => Y0 + i * (H + GAP);

// Rows here are 140 px tall with 26 px gaps, so the demo's 120 px drop would carry each flyer over
// the previous row's text and seam. They drop 72 px and pass *under* rows that have already landed
// (z 10 − i < 20), and two rows in the air at once stack earlier-above-later, so no text ever
// overlaps text and every row's seam stays visible.
const DROP = 72;
const airOf = (frame: number, cue: number) => 1 - interpolate(frame, [cue, cue + S4.fly], [0, 1], { ...clamp, easing: FLY_EASE });

const RowFace: React.FC<{ r: (typeof ROWS)[number] }> = ({ r }) => (
  <div style={{ position: 'absolute', inset: 0, padding: '0 34px', display: 'flex', flexDirection: 'column', justifyContent: 'center', color: C.navy }}>
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
      <span style={{ fontFamily: F.display, fontSize: 64, lineHeight: 1 }}>{r.name}</span>
      <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 32, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.slate }}>{r.years}</span>
    </div>
    <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 34, color: C.slate, marginTop: 10, whiteSpace: 'nowrap' }}>{r.focus}</div>
  </div>
);

export const Shot4Courses: React.FC<{ lead?: number }> = ({ lead = 0 }) => {
  const frame = useCurrentFrame() - lead;
  // camera: slow push 1 → 1.035 across the shot, about the content centre (stays inside safe area)
  // the push ends as the last row lands, so the list rests still before the cut (≥ 0.5 s)
  const lastLand = S4.cues[S4.cues.length - 1] + S4.fly;
  const zoom = mix(1, 1.035, ramp(frame, 0, lastLand, EASE.smooth));
  const headIn = ramp(frame, 0, 14, EASE.out);

  return (
    <AbsoluteFill style={{ ...gridPaper(), overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom.toFixed(4)})`, transformOrigin: '500px 860px' }}>
        <div style={{ position: 'absolute', left: X, top: 268, right: 150, opacity: headIn, transform: `translateY(${(1 - headIn) * 24}px)` }}>
          <Kicker>Courses</Kicker>
          <div style={{ fontFamily: F.display, fontSize: 104, lineHeight: 1.02, color: C.navy, marginTop: 24, whiteSpace: 'nowrap' }}>Every HSC course</div>
        </div>

        {ROWS.map((r, i) => {
          const cue = S4.cues[i];
          const land = cue + S4.fly;
          const y = rowY(i);
          const patchOpacity = interpolate(frame, [land, land + 2], [1, 0], clamp);
          const slotHint = interpolate(frame, [cue - 6, cue + 4], [0.55, 1], clamp);

          let row: React.ReactNode = null;
          if (frame >= cue) {
            const flying = frame < land;
            const air = flying ? airOf(frame, cue) : 0;
            const p = 1 - air;
            const appear = interpolate(frame, [cue, cue + 3], [0, 1], clamp);
            const scale = flying ? 1.06 - 0.065 * p : interpolate(frame, [land, land + 4], [0.995, 1], { ...clamp, easing: Easing.out(Easing.quad) });
            const vy = DROP * (airOf(frame - 0.5, cue) - airOf(frame + 0.5, cue));
            const mb = flying ? Math.min(3.2, vy * 0.22) : 0;
            const sh = 10 + 30 * air; // hard offset shadow grows with height
            row = (
              <div
                style={{
                  position: 'absolute', left: X, top: y, width: W, height: H, zIndex: flying ? 10 - i : 20, opacity: appear,
                  transform: `perspective(900px) translateY(${(-DROP * air).toFixed(2)}px) rotateX(${(16 * air).toFixed(3)}deg) scale(${scale.toFixed(4)})`,
                  filter: mb > 0.25 ? `url(#row-mb-${i})` : undefined,
                }}
              >
                {mb > 0.25 && (
                  <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                    <filter id={`row-mb-${i}`} x="-5%" y="-30%" width="110%" height="160%">
                      <feGaussianBlur stdDeviation={`0 ${mb.toFixed(2)}`} />
                    </filter>
                  </svg>
                )}
                <div style={{ position: 'absolute', inset: 0, background: C.paper, border: `3px solid ${C.navy}`, boxSizing: 'border-box', boxShadow: `${sh.toFixed(1)}px ${sh.toFixed(1)}px 0 ${C.navy}` }}>
                  <RowFace r={r} />
                </div>
              </div>
            );
          }

          let seam: React.ReactNode = null;
          if (frame >= land && frame < land + 8) {
            const spread = interpolate(frame, [land, land + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const op = interpolate(frame, [land, land + 2, land + 8], [1, 1, 0], clamp);
            const sw = W * spread;
            // the card's bottom-edge seam, drawn over the row's 3 px bottom border (no glow in Direction A);
            // it sits above its own landed row (z 20); rows still flying (z 10 − i) pass under landed rows
            seam = <div style={{ position: 'absolute', left: X + (W - sw) / 2, top: y + H - 3, width: sw, height: 3, background: C.orange, opacity: op, zIndex: 21 }} />;
          }

          return (
            <React.Fragment key={i}>
              {patchOpacity > 0 && (
                <div style={{ position: 'absolute', left: X, top: y, width: W, height: H, border: `3px dashed rgba(20,33,61,0.28)`, boxSizing: 'border-box', background: 'rgba(244,247,252,0.7)', opacity: patchOpacity * slotHint, zIndex: 1 }} />
              )}
              {row}
              {seam}
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
