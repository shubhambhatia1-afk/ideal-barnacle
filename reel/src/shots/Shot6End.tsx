// Shot 6 · End card — card: brand-ink-open (used as a close)
// Source of tuned values: demos/typography/brand-ink-open/BrandInkOpen.tsx
// Kept: an ink stroke drawn by an invisible pen first (pathLength dashoffset, bezier(0.3,0,0.2,1));
// glyph-by-glyph letterpress of the wordmark — delay +3 f per glyph, 12 f, scale 1.6→1 with
// transform-origin centre bottom, blur 6→0, a short accent dash flashing under each glyph as it
// lands; kicker typed at 0.7 f per character with an accent block cursor blinking on a 2 f cycle;
// a full rest of the complete lockup (≥1 s, here 1.7 s).
// Adapted as a close: the crosshair becomes the site's √-tick logo path and the cursor stops
// blinking when the URL lands; no exit (it's the last frame of the reel). Price line, CTA button
// and URL from styleframe 3; the three-line tagline is removed (approved change: shot 2 says it).
// Re-skinned: navy ground with faint grid, orange tick/vinculum/CTA, white wordmark.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, F, PATHS, gridPaper } from '../tokens';
import { EASE, ramp } from '../lib/motion';
import { S6, TRANSITIONS, SHOTS } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const WORD = 'Mr B';
const KICK = 'Maths with';
const DOT = 0.7;

export const Shot6End: React.FC<{ lead?: number }> = ({ lead = 0 }) => {
  const frame = useCurrentFrame() - lead;
  const wipeLen = TRANSITIONS.navyWipe.to - TRANSITIONS.navyWipe.from;
  const wipe = ramp(frame, TRANSITIONS.navyWipe.from - SHOTS.s6_end.from, wipeLen, EASE.snappy);

  const tickDraw = interpolate(frame, [S6.tick[0], S6.tick[1]], [1, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const vinculum = interpolate(frame, [S6.tick[1] - 4, S6.tick[1] + 8], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });

  const kickChars = Math.max(0, Math.floor((frame - S6.kicker) / DOT));
  const kickDone = S6.kicker + KICK.length * DOT;
  const cursorOn = frame >= S6.kicker && frame < S6.url + 10 && (frame < kickDone || Math.floor((frame - kickDone) / 2) % 2 === 0);

  const price = ramp(frame, S6.price, 18, EASE.out);
  const ctaT = ramp(frame, S6.cta, 12, EASE.overshoot);
  const ctaShadow = ramp(frame, S6.cta + 4, 8, EASE.out);
  const url = ramp(frame, S6.url, 14, EASE.out);

  return (
    <AbsoluteFill style={{ clipPath: `inset(${((1 - wipe) * 100).toFixed(3)}% 0 0 0)` }}>
      <AbsoluteFill style={{ ...gridPaper('rgba(220,228,242,0.07)', C.navy) }} />

      {/* logo lockup: "MATHS WITH" kicker over √-tick + "Mr B" under the vinculum */}
      <div style={{ position: 'absolute', left: 96, top: 380, color: C.paper }}>
        <div style={{ display: 'flex', alignItems: 'center', height: 44, marginLeft: 124, fontFamily: F.body, fontWeight: 600, fontSize: 38, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
          <span style={{ whiteSpace: 'pre' }}>{KICK.slice(0, kickChars)}</span>
          <span style={{ display: 'inline-block', width: 18, height: 36, marginLeft: 6, background: C.orange, opacity: cursorOn ? 0.9 : 0 }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 4 }}>
          <svg viewBox="0 0 56 111" width={120} height={236} style={{ overflow: 'visible', flex: 'none' }}>
            <path d={PATHS.logoTick} fill="none" stroke={C.orange} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={tickDraw} opacity={frame >= S6.tick[0] ? 1 : 0} />
          </svg>
          <div style={{ position: 'relative', marginLeft: -6, marginBottom: 6, padding: '0 14px 0 8px' }}>
            {/* vinculum continues the tick's top stroke across the wordmark */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 7, background: C.orange, transform: `scaleX(${vinculum})`, transformOrigin: '0 50%' }} />
            <div style={{ display: 'inline-flex', alignItems: 'flex-end', fontFamily: F.display, fontSize: 216, lineHeight: 1, whiteSpace: 'pre', paddingTop: 10 }}>
              {WORD.split('').map((ch, i) => {
                const delay = S6.wordmark + i * 3;
                const t = interpolate(frame, [delay, delay + 12], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.7, 0.25, 1) });
                const g = delay + 12;
                const glint = interpolate(frame, [g - 4, g, g + 4], [0, 1, 0], clamp);
                return (
                  <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: t, transform: `scale(${(1.6 - 0.6 * t).toFixed(4)})`, transformOrigin: 'center bottom', filter: t < 1 ? `blur(${((1 - t) * 6).toFixed(2)}px)` : undefined }}>
                    {ch === ' ' ? ' ' : ch}
                    {ch !== ' ' && <span style={{ position: 'absolute', left: '50%', bottom: -4, transform: 'translateX(-50%)', width: `${glint * 100}%`, height: 4, background: C.orange, opacity: glint }} />}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* call to action */}
      <div style={{ position: 'absolute', left: 96, width: 814, top: 860 }}>
        <p style={{ margin: 0, fontFamily: F.body, fontWeight: 500, fontSize: 40, lineHeight: 1.35, color: C.onDarkMuted, opacity: price, transform: `translateY(${(1 - price) * 20}px)` }}>
          Group lessons from <b style={{ color: C.paper, fontWeight: 700 }}>$50</b>
          <br />
          Marsden Park &amp; online
        </p>
        <div
          style={{
            marginTop: 44, background: C.orange, color: C.navy, fontFamily: F.body, fontWeight: 700, fontSize: 56, textAlign: 'center', padding: '38px 20px',
            boxShadow: `${(16 * ctaShadow).toFixed(1)}px ${(16 * ctaShadow).toFixed(1)}px 0 ${C.paper}`,
            opacity: Math.min(1, ctaT * 3), transform: `scale(${(0.86 + 0.14 * ctaT).toFixed(4)})`, transformOrigin: '50% 50%', whiteSpace: 'nowrap',
          }}
        >
          Book a free consultation
        </div>
        <p style={{ margin: '64px 0 0', fontFamily: F.body, fontWeight: 600, fontSize: 64, color: C.paper, letterSpacing: '0.005em', opacity: url, transform: `translateY(${(1 - url) * 20}px)` }}>
          mathswithmrb<span style={{ color: C.orange }}>.com</span>
        </p>
      </div>
    </AbsoluteFill>
  );
};
