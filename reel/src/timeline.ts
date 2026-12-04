// Single source of truth for timing (workbench.md §2): beat grid → SHOTS → key hits → SFX.
// Music: assets/audio/bgm/g-eazy-nba-type.mp3 (Mixkit, "G Eazy NBA type" by Arulo).
// Analysis: analysis/g-eazy-nba-type/beat_data.json (86.666 BPM, t0 0.48119 s, T 0.692309 s,
// fit residual ≤17 ms). The reel starts the track at song beat 18 (the first snare entry),
// so reel beat n sits at song beat 18 + n.

export const FPS = 30;
export const DURATION = 825; // 27.5 s

export const SONG_T0 = 0.48119; // source analysis value, never mixed with render offsets
export const BEAT_INT = 0.692309; // s per beat
export const SONG_START_BEAT = 18;
export const MUSIC_START_SEC = SONG_T0 + SONG_START_BEAT * BEAT_INT; // 12.9428 s into the file
// Output-audio offset of this render pipeline (Remotion 4.0.484, AAC 48 kHz, mp4), measured by
// cross-correlating SFX/BGM sources against the rendered track (sound-design §4.6,
// music-beat-sync §5b). It is compensated in the audio layer (Soundtrack.tsx): BGM and every
// SFX start earlier by this amount, so picture cuts stay on the beat grid below.
export const OUTPUT_AUDIO_OFFSET_F = 1.28; // measured 2026-12-04: 12 SFX probes, +1.27…+1.29 f

export const beatT = (n: number) => n * BEAT_INT;
export const beatF = (n: number) => Math.round(beatT(n) * FPS);

// Storyboard frames before snapping → after snapping to the nearest beat:
//   cut 1/2 165 → b8 (166) · cut 2/3 255 → b12 (249) · cut 3/4 390 → b19 (395)
//   cut 4/5 495 → b24 (498) · wipe 5/6 660 → b32 (665)
export const SHOTS = {
  s1_worked: { from: 0, to: beatF(8) },
  s2_title: { from: beatF(8), to: beatF(12) },
  s3_groups: { from: beatF(12), to: beatF(19) },
  s4_courses: { from: beatF(19), to: beatF(24) },
  s5_hub: { from: beatF(24), to: beatF(32) },
  s6_end: { from: beatF(32), to: DURATION },
} as const;
export type ShotKey = keyof typeof SHOTS;
export const dur = (k: ShotKey) => SHOTS[k].to - SHOTS[k].from;

// Overlapping transitions (absolute frames).
export const TRANSITIONS = {
  paperUp: { from: beatF(8) - 14, to: beatF(8) }, // shot 2 sheet slides up over shot 1, lands on b8
  navyWipe: { from: beatF(32), to: beatF(32) + 12 }, // navy ground wipes up from b32
} as const;

// ── Shot-local key frames (frame numbers relative to the shot's own start) ──

// Shot 1 · worked example (document-typewriter-reveal). Blocks are written one at a time
// behind a single caret with the card's bezier(0.4,0,0.6,1) wipe: the card's 9 f for the short first
// line, 10 f for the sub-line and 14 f for the wide maths rows.
export const S1 = {
  graphDraw: [0, 40] as const,
  headIn: [84, 102] as const, // kicker + headline rise in as the camera pulls back (kept out of the close-up)
  idleCaret: 32, // caret blinks at the first line from here (card: 8 f standby)
  // [cue, wipe frames]; ticks land on beats b3, b4, b5, b6
  blocks: [
    { line: 0, cue: 40, wipe: 9 },
    { line: 0, cue: 50, wipe: 10, sub: true },
    { line: 1, cue: 64, wipe: 14 },
    { line: 2, cue: 86, wipe: 14 },
    { line: 3, cue: 106, wipe: 14 },
  ],
  ticks: [beatF(3), beatF(4), beatF(5), beatF(6)], // 62, 83, 104, 125
  scribble: [beatF(6) + 2, beatF(6) + 14] as const, // 127–139
} as const;

// Shot 2 · paper title card. Each line's first word presses down ≈5 f into its 9 f entry: line 1 as
// the sheet settles (f172), lines 2 and 3 on b9 / b9.5 (187 / 197).
export const S2 = {
  lineStarts: [1, 16, 26], // line 1 starts as the sheet lands (no blank sheet), lines 2–3 on b9 / b9.5
  wordGap: 4,
  wordDur: 9,
  dash: [40, 58] as const,
} as const;

// Shot 3 · word roll. Roll steps start on beats b13–b16 (window 16 f each).
export const S3 = {
  steps: [beatF(13), beatF(14), beatF(15), beatF(16)].map((f) => f - beatF(12)), // 21, 42, 63, 83
  window: 16,
  // "Nobody hides." types from b16.5 (just after "3–6." settles) at 1.1 f/char, done ≈ f108,
  // so the complete line holds ≥ 1.2 s before the cut (design-spec: ≥ 1 s read time)
  typeStart: Math.round(beatT(16.5) * FPS) - beatF(12), // 94
  typePerChar: 1.1,
} as const;

// Shot 4 · row embed (card cues 12/22/31/39/46, fly 12 f).
export const S4 = {
  head: 0,
  cues: [12, 22, 31, 39, 46],
  fly: 12,
} as const;

// Shot 5 · card stack. Four sheets spring in faster and faster, then one shared fan spring.
export const S5 = {
  head: 0,
  starts: [15, 33, 47, 58],
  fan: beatF(28) + 4 - beatF(24), // 88 → fan spring starts 4 f after b28
  quizTick: beatF(30) - beatF(24), // 125
} as const;

// Shot 6 · end card (brand-ink-open used as a close). Relative to s6_end.from (665).
export const S6 = {
  tick: [12, 38] as const, // √ tick draws 677–703
  wordmark: 38, // "Mr B" presses in 703–715
  kicker: 46, // "MATHS WITH" types in
  price: 57,
  cta: beatF(36) - beatF(32) - 4, // CTA pop lands on b36 (748)
  url: 98, // 763
} as const;
