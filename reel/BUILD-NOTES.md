# Build notes: Maths With Mr B reel

Remotion 4.0.484 project. Composition `MrbReel`: 1080×1920, 30 fps, 825 frames (27.5 s).

```bash
npm install
npm run render            # ../out/mrb-reel.mp4 (music + SFX)
npm run render:sfx-only   # ../out/mrb-reel-sfx-only.mp4 (props-nobgm.json → bgm: false)
```

Both renders come from one timeline. The `bgm` input prop only removes the music `<Audio>`.
Add `"safeGuide": true` to the props to overlay the Reels no-go zones for QA stills.

## Where things live

| What | File |
|---|---|
| Beat grid, shot boundaries, key frames (single source of truth) | `src/timeline.ts` |
| Direction A tokens, safe area, site paths | `src/tokens.ts`, `src/material.json` |
| Shots (one file per shot card) | `src/shots/Shot1Worked.tsx` … `Shot6End.tsx` |
| SFX cue table (peak-aligned) and mixer | `src/sfx.ts`, `src/Soundtrack.tsx` |
| Public-page capture (stage 4) | `capture/capture.mjs` |
| Beat analysis | `analysis/beat_analysis.py`, `analysis/*/beat_data.json` |
| QA scripts | `scripts/measure_offset.py`, `scripts/beat_backtest.py`, `scripts/safe_area_check.py`, `scripts/sheet.py` |

## Shot cards and adaptations

Each shot copies the tuned values from its card's demo TSX (the skill isn't imported). The
header of each shot file lists what was kept, adapted and re-skinned.

1. **document-typewriter-reveal.** The homepage worked example is rebuilt as vectors.
   The working is written behind one caret, and a tick lands on each of beats 3–6. The answer
   is 4⁄3 units². The opening is an angled close-up of the question card. The kicker and
   headline rise in as the camera pulls back (f84–102), so the close-up never puts text in the
   no-go zones.
2. **paper-title-card.** Letterpress word entry, with each line pressing on a half-beat.
3. **vertical-word-roll-blur-cycle.** 3 → 4 → 5 → 6 → "3–6." on beats 13–16, then
   "Nobody hides." is typed in.
4. **row-embed.** The five HSC courses from the homepage.
5. **card-stack.** The four parts of a hub lesson pack. The fan opens vertically into a readable
   cascade instead of sideways. Sheet text stays hidden while a sheet is still passing through
   the bottom UI zone.
6. **brand-ink-open,** used as the close: the √ tick is drawn, "Mr B" letterpresses in, then
   the price, the CTA (lands on beat 36) and the URL.

The shot 1, 4, 5 and 6 material is rebuilt from the public pages at mathswithmrb.com and
`/hub/`. The capture script refuses any element containing `#book`, `#about`, `footer` or a
form.

## Text sizes (aesthetic rule Q11) and safe area

Final-pixel heights on the 1080 × 1920 frame:

- **Headings / story captions: ≥ 94 px.**
  - Page headings are 104 px.
  - The shot 2 title is 128 px, with the accent line at 94 px.
  - The shot 3 roll is 124 px; "Nobody hides." is 68 px.
  - "Mr B" is 216 px.
- **Everything else meant to be read: ≥ 32 px.**
  - Kickers, tags, chips and graph labels are 32 px.
  - Course years are 32 px; course focus and hub sheet body text are 34 px.
  - Maths lines are 48 px; the factorised sub-line is 33 px.
  - The price is 40 px, the CTA 56 px and the URL 64 px.
- **Exception:** superscripts, fraction digits and integral limits inside the 48 px maths
  lines follow normal maths proportions (0.5–0.72 em).

Safe area: text stays out of the top 220 px, the bottom 420 px and the right 150 px. Check it
with `python3 scripts/safe_area_check.py ../out/mrb-reel.mp4`. The script flags any dark ink,
so the remaining hits are decoration rather than text:

- card edges, hard shadows and the graph axis in shot 1;
- row shadows in flight in shot 4;
- blank sheet paper in flight in shot 5;
- the navy wipe at f666–675.

## Music

Both bundled calm tracks were analysed (`analysis/`):

| Track | BPM | Grid-fit residual (max) |
|---|---|---|
| tonight-hiphop | 105.0 | 36 ms |
| g-eazy-nba-type | 86.7 | 17 ms |

**g-eazy-nba-type** was chosen. It is the darker, softer and slower of the two, which suits a
calm, teacherly brand, and its beat grid is tighter. The reel starts the track at song beat 18,
the first snare entry, which is 12.94 s into the file.

- Music: "G Eazy NBA type" by Arulo, from Mixkit (https://assets.mixkit.co/music/403/403.mp3). The
  Mixkit Stock Music Free License allows commercial use without attribution. See
  `public/audio/bgm/ATTRIBUTION.md`.
- Cuts land on beats 8, 12, 19, 24 and 32.
- Ticks, roll steps and the CTA also land on beats.
- Back-test of the rendered file: worst error 1.79 f, inside the ±3 f limit. See
  `analysis/backtest.json`.

## Audio output offset

This pipeline (Remotion 4.0.484, AAC 48 kHz in MP4) delays the audio track by **+1.28 f**.
That was measured on 2026-12-04 by cross-correlating 12 SFX probes against the rendered
track; the probes gave +1.27 to +1.29 f.

The music and every SFX start 1.28 f earlier to compensate. The source beat values in
`timeline.ts` are left untouched. Each SFX is placed so its measured energy peak, not its file
start, lands on the action frame (`sfx.ts`). Re-check the offset with `scripts/measure_offset.py`.

## SFX

There are 33 cues, using pen, paper and soft-press sounds only. All come from Freesound and are
CC0, so they need no attribution; they are credited anyway in
`public/audio/sfx/FREESOUND-CREDITS.md`.

The original previews are kept next to the files that were peak-normalised to −3 dBFS.
`audio-manifest.json` records each file's source page, author, licence URL, hashes, analysis and
processing.

## Licences

- **Remotion** is free for individuals and small teams. Before using this video commercially,
  the owner should check that the free licence applies to them (remotion.dev/license).
- **Fonts:** DM Serif Display, Inter and STIX Two Text are all under the SIL Open Font Licence.
  They are self-hosted in `public/fonts`.
