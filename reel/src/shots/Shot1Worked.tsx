// Shot 1 · Worked example (hook) — card: document-typewriter-reveal
// Source of tuned values: demos/ui-entrance/document-typewriter-reveal/DocumentTypewriterReveal.tsx
// Kept from the demo: paper-coloured mask that shrinks right-anchored with bezier(0.4,0,0.6,1);
// exactly one caret, riding the reveal edge only inside the text width and fading 2 f after its
// block; 8 f idle caret blink before the first block; monotone Hermite camera with layout-level
// CSS zoom (Q2), opening close and angled (card pitfall: never >1.6× at open).
// Adapted: opening at zoom 1.34 / rotY +12° / rotX 7° (mirrored from the demo's −18° so the near
// edge is the left one and the card's text runs away from the right-hand Reels UI column);
// block wipes 9/10/14/14/14 f (the card's 9 f for the short first line, longer for the wide
// maths rows so the writing stays followable); kicker and headline rise in during the pull-back.
// Re-skinned to Direction A: grid paper instead of the aurora stage, 3 px navy border + hard
// 20 px offset shadow instead of glow/backlight, orange caret/ticks, no dust/grain.
// Material: vector rebuild of the homepage worked example (exact site SVG geometry from
// src/material.json; area between y = x² and y = 2x on [0, 2] = 4⁄3 units²).
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import material from '../material.json';
import { C, F, PATHS, SHADOW, gridPaper } from '../tokens';
import { hermite, ramp, EASE, SITE_EASE } from '../lib/motion';
import { S1 } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const REVEAL_EASE = Easing.bezier(0.4, 0, 0.6, 1);

// ── page layout (1080×1920 page px, same space the camera looks at) ──
const PAGE_W = 1080;
const PAGE_H = 1920;
const CARD = { x: 72, y: 560, w: 838 };
const PAD = 40;
const G = material.worked.graph;
const GSCALE = 1.5; // site graph is 160×280 → 240×420
const GW = 160 * GSCALE;
const GH = 280 * GSCALE;

// ── camera (Hermite anchors; card values at f0, then a slower pull-back to the full card by f120, R3) ──
type Cam = { cx: number; cy: number; zoom: number; rotX: number; rotY: number };
const ANCHORS: (Cam & { f: number })[] = [
  // close on the question card; the left edge comes forward (rotY > 0) so the card's text runs
  // away from the right-hand UI column, and the camera tracks right as the working is written
  { f: 0, cx: 400, cy: 830, zoom: 1.34, rotX: 7, rotY: 12 },
  { f: 40, cx: 515, cy: 870, zoom: 1.17, rotX: 5, rotY: 8 },
  { f: 84, cx: 540, cy: 860, zoom: 1.07, rotX: 2, rotY: 3 },
  { f: 120, cx: 540, cy: 840, zoom: 1.0, rotX: 0, rotY: 0 },
  { f: 170, cx: 540, cy: 840, zoom: 1.008, rotX: 0, rotY: 0 },
];
const KEYS: (keyof Cam)[] = ['cx', 'cy', 'zoom', 'rotX', 'rotY'];
const CURVES = Object.fromEntries(KEYS.map((k) => [k, hermite(ANCHORS.map((a) => a.f), ANCHORS.map((a) => a[k]))])) as Record<keyof Cam, (x: number) => number>;
const camAt = (f: number): Cam => Object.fromEntries(KEYS.map((k) => [k, CURVES[k](f)])) as Cam;
const PERSP = 2200;
const SCREEN_CX = 540;
const SCREEN_CY = 900;

// ── maths typography ──
const M: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ fontFamily: F.math, fontStyle: 'italic', ...style }}>{children}</span>
);
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontFamily: F.math, fontStyle: 'normal' }}>{children}</span>;
const Sup: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontSize: '0.72em', verticalAlign: '0.6em', lineHeight: 0, marginLeft: '0.06em', fontStyle: 'normal', fontFamily: F.math }}>{children}</span>
);
const Frac: React.FC<{ n: React.ReactNode; d: React.ReactNode }> = ({ n, d }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', fontSize: '0.92em', lineHeight: 1.0, margin: '0 0.1em', fontFamily: F.math, fontStyle: 'normal' }}>
    <span style={{ padding: '0 0.15em' }}>{n}</span>
    <span style={{ borderTop: `0.07em solid ${C.navy}`, padding: '0 0.15em', alignSelf: 'stretch', textAlign: 'center' }}>{d}</span>
  </span>
);
const Big: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontFamily: F.math, fontStyle: 'normal', fontSize: '1.3em', verticalAlign: '-0.08em' }}>{children}</span>
);
const Lims: React.FC<{ hi: string; lo: string }> = ({ hi, lo }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', verticalAlign: 'middle', fontSize: '0.75em', lineHeight: 0.95, marginLeft: '0.16em', marginRight: '0.04em', fontFamily: F.math, fontStyle: 'normal' }}>
    <span>{hi}</span>
    <span>{lo}</span>
  </span>
);

// A block of text revealed by a paper mask shrinking right-anchored, with one caret on its edge.
const WriteBlock: React.FC<{ cue: number; wipe: number; frame: number; caretH: number; children: React.ReactNode; isCaret: boolean; style?: React.CSSProperties }> = ({ cue, wipe, frame, caretH, children, isCaret, style }) => {
  const coverT = interpolate(frame, [cue, cue + wipe], [1, 0], { ...clamp, easing: REVEAL_EASE });
  const caretOp = coverT > 0 ? 1 : interpolate(frame, [cue + wipe, cue + wipe + 2], [1, 0], clamp);
  return (
    <span style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', ...style }}>
      {children}
      {coverT > 0 && (
        // paper mask: overhangs right/left a little so glyph overshoot never leaks (card: "right side over-cover")
        <span style={{ position: 'absolute', left: -6, right: -40, top: -14, bottom: -14, overflow: 'hidden' }}>
          <span style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${coverT * 100}%`, background: C.paper }} />
        </span>
      )}
      {isCaret && frame >= cue && caretOp > 0 && (
        <span
          style={{
            position: 'absolute',
            left: `calc(${((1 - coverT) * 100).toFixed(3)}% + 2px)`,
            top: '50%',
            marginTop: -caretH / 2,
            width: 5,
            height: caretH,
            background: C.orange,
            opacity: caretOp,
          }}
        />
      )}
    </span>
  );
};

const Tick: React.FC<{ at: number; frame: number; size?: number }> = ({ at, frame, size = 56 }) => {
  const draw = interpolate(frame, [at - 3, at + 4], [1, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ display: 'block', overflow: 'visible' }}>
      <path d={PATHS.tick} fill="none" stroke={C.orange} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={draw} opacity={frame >= at - 3 ? 1 : 0} />
    </svg>
  );
};

const Graph: React.FC<{ frame: number }> = ({ frame }) => {
  const [g0, g1] = S1.graphDraw;
  const curveDraw = interpolate(frame, [g0, g0 + 26], [1, 0], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const lineDraw = interpolate(frame, [g0 + 8, g0 + 30], [1, 0], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const fill = interpolate(frame, [g1 - 12, g1], [0, 1], clamp);
  const marks = interpolate(frame, [g1 - 8, g1], [0, 1], clamp);
  return (
    <svg viewBox={G.viewBox} width={GW} height={GH} style={{ display: 'block', overflow: 'visible' }}>
      <path d={G.grid} stroke={C.gridOnWhite} strokeWidth={0.8} fill="none" />
      <path d={G.region} fill={C.orange} fillOpacity={0.22 * fill} />
      <path d={G.axis} stroke={C.navy} strokeWidth={1.4} fill="none" />
      <path d={G.axisHead} stroke={C.navy} strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={G.curve} fill="none" stroke={C.navy} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={curveDraw} />
      <line x1={G.line[0]} y1={G.line[1]} x2={G.line[2]} y2={G.line[3]} stroke={C.orange} strokeWidth={2.4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={lineDraw} />
      <g opacity={marks}>
        <path d={G.guide} stroke={C.navy} strokeWidth={1} strokeDasharray="3 3" fill="none" />
        <circle cx={34} cy={236} r={3.4} fill={C.navy} />
        <circle cx={122} cy={60} r={3.4} fill={C.navy} />
        <text x={40} y={262} fontFamily={F.math} fontSize={21.5} fill={C.navy}>O</text>
        <text x={114} y={50} textAnchor="end" fontFamily={F.math} fontSize={21.5} fill={C.navy}>(2, 4)</text>
        <text x={117} y={262} fontFamily={F.math} fontSize={21.5} fill={C.navy}>2</text>
      </g>
    </svg>
  );
};

const ROW_H = GH / 4; // 112 px
const MAIN = 48; // px, maths rows
const SUB = 33; // px, the factorised sub-line

export const Shot1Worked: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camAt(frame);
  const headIn = ramp(frame, S1.headIn[0], S1.headIn[1] - S1.headIn[0], SITE_EASE);
  const blocks = S1.blocks;

  // one caret: the latest block still being written (or within 2 f after)
  let caretIdx = -1;
  blocks.forEach((b, i) => {
    if (frame >= b.cue && frame <= b.cue + b.wipe + 2) caretIdx = i;
  });
  const idle = frame >= S1.idleCaret && frame < blocks[0].cue ? (Math.floor((frame - S1.idleCaret) / 4) % 2 === 0 ? 1 : 0.25) : 0;

  const answerBox = ramp(frame, blocks[4].cue + blocks[4].wipe - 1, 6, EASE.out);
  const scribble = interpolate(frame, [S1.scribble[0], S1.scribble[1]], [1, 0], { ...clamp, easing: SITE_EASE });

  const blk = (i: number, child: React.ReactNode, caretH = MAIN * 0.9, style?: React.CSSProperties) => (
    <WriteBlock cue={blocks[i].cue} wipe={blocks[i].wipe} frame={frame} caretH={caretH} isCaret={caretIdx === i} style={style}>
      {child}
    </WriteBlock>
  );

  const rows: { content: React.ReactNode; tick: number }[] = [
    {
      tick: S1.ticks[0],
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {blk(0, <M>x<Sup>2</Sup> <R>=</R> 2x</M>)}
          {blk(1, <span style={{ fontSize: SUB, color: C.slate }}><M>x</M><R>(</R><M>x</M> <R>− 2) = 0, so</R> <M>x</M> <R>= 0 or 2</R></span>, SUB * 0.9)}
        </div>
      ),
    },
    {
      tick: S1.ticks[1],
      content: blk(2, <M>A <R>=</R> <span style={{ fontFamily: F.math, fontStyle: 'normal', fontSize: '1.35em', verticalAlign: '-0.12em' }}>∫</span><Lims hi="2" lo="0" /><R>(2</R>x <R>−</R> x<Sup>2</Sup><R>)</R> dx</M>),
    },
    {
      tick: S1.ticks[2],
      content: blk(3, <M><R>= </R><Big>[</Big>x<Sup>2</Sup> <R>−</R> <Frac n={<M>x<Sup>3</Sup></M>} d="3" /><Big>]</Big><Lims hi="2" lo="0" /></M>),
    },
    {
      tick: S1.ticks[3],
      content: blk(
        4,
        <M>
          <R>= 4 − </R>
          <Frac n="8" d="3" />
          <R> = </R>
          <span style={{ display: 'inline-block', padding: '2px 8px', outline: `3px solid rgba(20,33,61,${answerBox})`, outlineOffset: 0 }}>
            <Frac n="4" d="3" />
            <R> units</R>
            <Sup>2</Sup>
          </span>
        </M>,
      ),
    },
  ];

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, perspective: `${(PERSP * cam.zoom).toFixed(2)}px`, perspectiveOrigin: `${SCREEN_CX}px ${SCREEN_CY}px` }}>
        <div
          style={{
            position: 'absolute',
            width: PAGE_W,
            height: PAGE_H,
            zoom: cam.zoom,
            transform: `translate(${(SCREEN_CX / cam.zoom - cam.cx).toFixed(3)}px, ${(SCREEN_CY / cam.zoom - cam.cy).toFixed(3)}px) rotateY(${cam.rotY.toFixed(3)}deg) rotateX(${cam.rotX.toFixed(3)}deg)`,
            transformOrigin: `${cam.cx.toFixed(2)}px ${cam.cy.toFixed(2)}px`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* grid paper extends well past the page so the angled open never shows an edge */}
          <div style={{ position: 'absolute', left: -1200, top: -1200, width: PAGE_W + 2400, height: PAGE_H + 2400, ...gridPaper() }} />

          {/* headline block */}
          <div style={{ position: 'absolute', left: 96, top: 250, right: 170, color: C.navy, opacity: headIn, transform: `translateY(${((1 - headIn) * 28).toFixed(2)}px)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: F.body, fontWeight: 600, fontSize: 32, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
              <span style={{ width: 56, height: 5, background: C.orange }} />
              HSC maths · Year 12 Advanced
            </div>
            <div style={{ fontFamily: F.display, fontSize: 104, lineHeight: 1.02, letterSpacing: '-0.01em', marginTop: 26, whiteSpace: 'nowrap' }}>
              Every step{' '}
              <span style={{ position: 'relative', display: 'inline-block' }}>
                shown.
                <svg viewBox="0 0 300 14" preserveAspectRatio="none" style={{ position: 'absolute', left: '-1%', width: '102%', bottom: -18, height: 30, overflow: 'visible' }}>
                  <path d={PATHS.scribble} fill="none" stroke={C.orange} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={scribble} vectorEffect="non-scaling-stroke" opacity={frame >= S1.scribble[0] ? 1 : 0} />
                </svg>
              </span>
            </div>
          </div>

          {/* the worked-example card */}
          <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, background: C.paper, border: `3px solid ${C.navy}`, boxShadow: SHADOW, boxSizing: 'border-box', padding: `${PAD}px ${PAD}px ${PAD + 4}px`, color: C.navy }}>
            <span style={{ display: 'inline-block', background: C.orange, color: C.navy, fontFamily: F.body, fontWeight: 700, fontSize: 32, letterSpacing: '0.14em', textTransform: 'uppercase', padding: '10px 18px' }}>
              {material.worked.tag}
            </span>
            <p style={{ margin: '26px 0 0', fontFamily: F.body, fontWeight: 500, fontSize: 44, lineHeight: 1.3, paddingBottom: 26, borderBottom: `2px solid ${C.navy}` }}>
              Find the area enclosed by<br /><M style={{ fontSize: '1.1em' }}>y <R>=</R> x<Sup>2</Sup></M> and <M style={{ fontSize: '1.1em' }}>y <R>=</R> 2x</M>.
            </p>
            <div style={{ display: 'flex', gap: 26, marginTop: 30, alignItems: 'stretch' }}>
              <div style={{ flex: 'none' }}>
                <Graph frame={frame} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingRight: 10, borderRight: `2px solid rgba(242,107,29,0.45)` }}>
                {rows.map((r, i) => (
                  <div key={i} style={{ height: ROW_H, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: i ? `2px solid ${C.grid}` : 'none', fontSize: MAIN, lineHeight: 1.1, position: 'relative' }}>
                    <div style={{ position: 'relative' }}>
                      {r.content}
                      {i === 0 && idle > 0 && <span style={{ position: 'absolute', left: -2, top: '22%', width: 5, height: MAIN * 0.9, background: C.orange, opacity: idle }} />}
                    </div>
                    <div style={{ position: 'absolute', right: -72, top: '50%', marginTop: -26 }}>
                      <Tick at={r.tick} frame={frame} size={52} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ width: 52, flex: 'none' }} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
