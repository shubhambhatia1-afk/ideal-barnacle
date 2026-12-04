// Central SFX table (sound-design §4.1/§4.5/§4.6). Every cue is written as the frame where the
// sound's *energy peak* should land, derived from SHOTS / beatF / the shot key frames; the
// Sequence start is computed as `target − source peak lag − output offset`.
// Files: public/audio/sfx/*-n.wav (Freesound CC0 previews, peak-normalised; see
// audio-manifest.json and FREESOUND-CREDITS.md). Vocabulary: pen, paper and soft-press only.
import { OUTPUT_AUDIO_OFFSET_F, S1, S2, S3, S4, S5, S6, SHOTS, TRANSITIONS, beatF } from './timeline';
import { SHEET_STARTS } from './shots/Shot5Hub';

const FPS = 30;

// energy_peak_seconds of each processed file (audio-manifest.json → analysis), measured from
// the trimmed start (`trim` seconds) when a cue trims the file.
const FILES = {
  writeA: { src: 'fs-335519-n.wav', peak: 0.325 }, // sharp pencil writing on paper
  writeB: { src: 'fs-211247-n.wav', peak: 0.875 }, // 0.5 mm pencil scribble on printer paper
  tickA: { src: 'fs-742353-n.wav', peak: 0.365 }, // pencil leaving a small mark
  tickB: { src: 'fs-632474-n.wav', peak: 0.005 }, // pencil put down on paper
  underline: { src: 'fs-428338-n.wav', peak: 1.575 }, // quick underlining stroke on paper
  logoStroke: { src: 'fs-435793-n.wav', peak: 0.745 }, // sharpie dragged along paper
  setA: { src: 'fs-406586-n.wav', peak: 0.185 }, // heavy paper set down
  setB: { src: 'fs-672031-n.wav', peak: 0.555 }, // paper sheet falls flat
  flickA: { src: 'fs-615337-n.wav', peak: 0.135 }, // paper flip
  flickB: { src: 'fs-730078-n.wav', peak: 0.115 }, // gentle paper brush
  slide: { src: 'fs-464302-n.wav', peak: 1.135 }, // paper sliding across a table
  press: { src: 'fs-256763-n.wav', peak: 0.425 }, // self-inking stamp pressed and released
  click: { src: 'fs-669468-n.wav', peak: 0.015 }, // low, soft click
} as const;
type FileKey = keyof typeof FILES;

export type SfxCue = {
  /** Sequence start frame (already compensated) */
  from: number;
  src: string;
  volume: number;
  /** seconds trimmed from the head of the file */
  trim?: number;
  durationInFrames?: number;
  /** fade-out frames at the end of the window */
  fadeOut?: number;
  /** frame the peak is designed to land on (for audits) */
  target: number;
  note: string;
};

/** Peak-aligned cue: the file's energy peak lands on `target`. */
const at = (target: number, key: FileKey, volume: number, note: string, opts: { trim?: number; durationInFrames?: number; fadeOut?: number } = {}): SfxCue => {
  const f = FILES[key];
  const lag = (f.peak - (opts.trim ?? 0)) * FPS;
  return { from: Math.max(0, Math.round(target - lag - OUTPUT_AUDIO_OFFSET_F)), src: f.src, volume, target, note, ...opts };
};
/** Texture cue (writing): starts with the action and lasts exactly as long (S4). */
const span = (start: number, frames: number, key: FileKey, volume: number, trim: number, note: string): SfxCue => ({
  from: Math.max(0, Math.round(start - OUTPUT_AUDIO_OFFSET_F)),
  src: FILES[key].src,
  volume,
  trim,
  durationInFrames: frames,
  fadeOut: 3,
  target: start,
  note,
});

const s1 = SHOTS.s1_worked.from;
const s2 = SHOTS.s2_title.from;
const s3 = SHOTS.s3_groups.from;
const s4 = SHOTS.s4_courses.from;
const s5 = SHOTS.s5_hub.from;
const s6 = SHOTS.s6_end.from;

export const SFX: SfxCue[] = [
  // ── Shot 1 · worked example: pen scratch per written block (two samples alternating, stepped down)
  ...S1.blocks.map((b, i) =>
    span(s1 + b.cue, b.wipe + 2, i % 2 ? 'writeB' : 'writeA', [0.5, 0.42, 0.46, 0.4, 0.38][i], i % 2 ? 0.25 : 0.12, `shot 1 · pen writes block ${i + 1}`),
  ),
  // soft pen tick per ✓ (on beats b3–b6), alternating samples; they build to the answer tick and
  // the music ducks under each one (DUCKS below) so the light pencil marks stay audible
  ...S1.ticks.map((t, i) => at(s1 + t, i % 2 ? 'tickB' : 'tickA', [0.8, 0.85, 1.0, 1.0][i], `shot 1 · tick ${i + 1} lands`)),
  // marker swipe under "shown."
  at(s1 + Math.round((S1.scribble[0] + S1.scribble[1]) / 2), 'underline', 0.9, 'shot 1 · scribble under "shown."', { trim: 1.2, durationInFrames: 18, fadeOut: 5 }),
  // ── 1 → 2: the next sheet slides up and lands on b8
  at(TRANSITIONS.paperUp.to, 'slide', 0.42, 'transition · paper slides up (lands on b8)', { trim: 0.8, durationInFrames: 20, fadeOut: 6 }),
  // ── Shot 2 · soft paper thump as each line presses down (b8.5 / b9 / b9.5)
  ...S2.lineStarts.map((ls, i) => at(s2 + ls + 5, i % 2 ? 'setB' : 'setA', [0.5, 0.42, 0.46][i], `shot 2 · line ${i + 1} presses`, i % 2 ? { trim: 0.4 } : {})),
  // ── Shot 3 · light paper flick per roll, soft settle when "3–6." lands
  ...S3.steps.map((st, i) => at(s3 + st + 2, i % 2 ? 'flickB' : 'flickA', [0.34, 0.3, 0.27, 0.32][i], `shot 3 · wheel roll ${i + 1}`)),
  at(s3 + S3.steps[3] + 9, 'setA', 0.3, 'shot 3 · "3–6." settles'),
  // ── Shot 4 · paper set-down per row (alternating, stepped down)
  ...S4.cues.map((c, i) => at(s4 + c + S4.fly, i % 2 ? 'setB' : 'setA', [0.52, 0.46, 0.4, 0.35, 0.31][i], `shot 4 · row ${i + 1} embeds`, i % 2 ? { trim: 0.4 } : {})),
  // ── Shot 5 · paper slide per sheet (seats ≈7 f after launch), soft swish on the spread, quiz tick
  ...SHEET_STARTS.map((st, i) =>
    i % 2
      ? at(s5 + st + 7, 'flickB', [0.5, 0.45, 0.4, 0.36][i], `shot 5 · sheet ${i + 1} lands`)
      : at(s5 + st + 7, 'slide', [0.42, 0.38, 0.34, 0.3][i], `shot 5 · sheet ${i + 1} lands`, { trim: 0.9, durationInFrames: 14, fadeOut: 4 }),
  ),
  at(s5 + S5.fan + 4, 'flickA', 0.75, 'shot 5 · sheets spread'),
  at(s5 + S5.quizTick, 'tickA', 1.0, 'shot 5 · tick on the exit quiz'),
  // ── Shot 6 · pen stroke on the √ tick, soft press on the wordmark, light click on the button
  span(s6 + S6.tick[0], S6.tick[1] - S6.tick[0] + 4, 'logoStroke', 0.45, 0.15, 'shot 6 · √ tick drawn'),
  at(s6 + S6.wordmark + 7, 'press', 0.55, 'shot 6 · "Mr B" presses in'),
  at(beatF(36), 'click', 0.5, 'shot 6 · CTA button lands (b36)'),
];

// Music ducking (≈ −6 dB) around the quiet foley that the measured mix showed masked by the music:
// the four ticks, the scribble, the spread and the quiz tick. Output frames; attack 3 f before the
// target, hold 4 f, release over 8 f.
export const DUCKS: number[] = [
  ...S1.ticks.map((t) => s1 + t),
  s1 + Math.round((S1.scribble[0] + S1.scribble[1]) / 2),
  s5 + S5.fan + 4,
  s5 + S5.quizTick,
];
export const DUCK_GAIN = 0.5;
export const duckAt = (f: number) => {
  let g = 1;
  for (const d of DUCKS) {
    const x = f - d;
    let k = 0;
    if (x >= -3 && x < 0) k = (x + 3) / 3;
    else if (x >= 0 && x <= 4) k = 1;
    else if (x > 4 && x < 12) k = 1 - (x - 4) / 8;
    g = Math.min(g, 1 - (1 - DUCK_GAIN) * k);
  }
  return g;
};
