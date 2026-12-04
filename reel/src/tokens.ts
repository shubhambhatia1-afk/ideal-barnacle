// Direction A — "Every step shown". Tokens from mathswithmrb.com :root (see src/material.json).
import type React from 'react';
import { loadFonts } from './fonts';

loadFonts();

export const C = {
  navy: '#14213D',
  orange: '#F26B1D',
  paper: '#FFFFFF',
  grid: '#DCE4F2',
  gridOnWhite: '#E6ECF6',
  slate: '#4A5568',
  surfaceAlt: '#F4F7FC',
  onDarkMuted: '#C9D3E6',
} as const;

export const F = {
  display: "'DM Serif Display', Georgia, serif",
  body: "'Inter', system-ui, sans-serif",
  math: "'STIX Two Text', 'Times New Roman', serif",
} as const;

export const GRID = 48; // px; site uses 32 at 1x, 48 reads the same on a 1080-wide frame
export const BORDER = 3;
export const SHADOW = `20px 20px 0 ${C.navy}`;

// Reels safe area (design spec §2): top 220, bottom 420, right 150 kept clear.
export const SAFE = { top: 220, bottom: 1920 - 420, right: 1080 - 150, left: 72 } as const;

// Site SVG geometry (captured in stage 4).
export const PATHS = {
  scribble: 'M2 9 C 60 3, 120 3, 180 7 S 270 11, 298 5',
  logoTick: 'M2 70 L15 63 L31 104 L56 3.5',
  tick: 'M3 13 L9 19 L21 4',
} as const;

export const gridPaper = (line: string = C.gridOnWhite, bg: string = C.paper, size: number = GRID): React.CSSProperties => ({
  backgroundColor: bg,
  backgroundImage: `linear-gradient(${line} 1.5px, transparent 1.5px), linear-gradient(90deg, ${line} 1.5px, transparent 1.5px)`,
  backgroundSize: `${size}px ${size}px`,
});
