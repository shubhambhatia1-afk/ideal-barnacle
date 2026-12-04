// Shared Direction A pieces: kicker label with orange dash, hand scribble underline, site tick.
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { C, F, PATHS } from './tokens';
import { SITE_EASE } from './lib/motion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Kicker: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = C.navy, size = 32, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: F.body, fontWeight: 600, fontSize: size, letterSpacing: '0.14em', textTransform: 'uppercase', color, ...style }}>
    <span style={{ width: 56, height: 5, background: C.orange, flex: 'none' }} />
    {children}
  </div>
);

/** Orange hand scribble (site path) drawn under a word between frames [a, b]. */
export const Scribble: React.FC<{ frame: number; a: number; b: number; children: React.ReactNode }> = ({ frame, a, b, children }) => {
  const off = interpolate(frame, [a, b], [1, 0], { ...clamp, easing: SITE_EASE });
  return (
    <span style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
      {children}
      <svg viewBox="0 0 300 14" preserveAspectRatio="none" style={{ position: 'absolute', left: '-1%', width: '102%', bottom: -18, height: 30, overflow: 'visible' }}>
        <path d={PATHS.scribble} fill="none" stroke={C.orange} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={off} vectorEffect="non-scaling-stroke" opacity={frame >= a ? 1 : 0} />
      </svg>
    </span>
  );
};

/** Site tick (M3 13 L9 19 L21 4) drawn like a pen mark centred on frame `at`. */
export const PenTick: React.FC<{ at: number; frame: number; size?: number; stroke?: number }> = ({ at, frame, size = 56, stroke = 3 }) => {
  const draw = interpolate(frame, [at - 3, at + 4], [1, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ display: 'block', overflow: 'visible' }}>
      <path d={PATHS.tick} fill="none" stroke={C.orange} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={draw} opacity={frame >= at - 3 ? 1 : 0} />
    </svg>
  );
};
