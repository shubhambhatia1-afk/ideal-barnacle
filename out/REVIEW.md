# Review: Maths With Mr B reel

Renders, 1080×1920, 30 fps, 825 frames (27.5 s), about 7 MB each:
- `mrb-reel.mp4`: music and SFX.
- `mrb-reel-sfx-only.mp4`: SFX only, so a trending Instagram sound can be added.

Both come from one timeline, with identical picture and SFX.

## Process

1. **Independent review.** A clean-context subagent ran `references/final-review.md` and the
   aesthetic rules against `design-spec.md`, the styleframe, the six shot cards and their demo
   TSX. It reported 6 must-fix items and 9 suggestions, with frame numbers.
2. **Fixes and re-render.** All 6 must-fix items were fixed, plus 8 of the suggestions. Both
   versions were re-rendered.
3. **Verification.** A second clean-context subagent checked each must-fix item on the new
   render: all pass. It also found a new problem in shot 4: rows overlapping while flying in.
   That was then fixed, re-rendered and checked frame by frame.

## Must-fix items

| # | Issue (first review) | Fix | Verified |
|---|---|---|---|
| 1 | Shot 4, f419–453: an orange seam struck through the next row while it flew in | The seam sits on the row's bottom border. Flying rows pass under landed rows; when two rows are in the air, the earlier one stays on top | No text overlaps text; seams are clear of text |
| 2 | Shot 5, f600–665: the exit-quiz sheet rested at about 60 % opacity | The text fade is measured from the pile position, not the cascade | Title RGB (16,27,50), the same as the other sheets |
| 3 | Shot 1, f120–152: integral limits 16 px tall, the x³ in the fraction about 21 px, and the 2 touching the ∫ | Limits 36 px, fractions 44 px, superscripts 35 px, more spacing | Limit glyphs 23–25 px tall, x³ 21–23 px; the 2 is 5 px clear of the ∫ |
| 4 | Shot 3: "Nobody hides." complete for only 0.77 s | Typing starts at beat 16.5, at 1.1 f per character | Complete f358–394: 37 f (1.2 s) |
| 5 | Shot 1→2, f157–171: about 15 f of blank paper | Symmetric slide ease; line 1 starts as the sheet lands | 5 text-free frames (f163–167) |
| 6 | Ticks, spread and quiz tick 8–17 dB under the music | Louder cues, plus about an 8 dB music duck under each | Tick 2 is the weakest at −3 dB in the 2–10 kHz band; the rest +0.9 to +12.8 dB. Mix peak −2.1 dBFS, no clipping |

## Suggestions

**Done:**
- Corrected the beat back-test record: the old script double-counted the offset.
- Credits now record each SFX normalisation edit.
- The shot 4 camera push stops when the last row lands.
- The shot 3 sentence stays centred as the roll moves.
- Deliberate departures are written up in `reel/BUILD-NOTES.md`.
- Code comments now match the code.
- Maths spacing and answer-box clearance.
- Hard navy shadows on flying rows.

**Not changed:**
- The roll steps keep about 10 f of rest, against the demo's 13 f. That is set by the beat grid.
- The calm close (aesthetic rule Q8) and the vertical cascade in shot 5 are approved storyboard
  choices; both are documented.
- The verification pass noted two other things, both deliberate:
  - The orange under-glint that sweeps under "Mr B" (f715–724) is the brand-ink-open card's
    signature.
  - Shot 3 is centred on the safe column (x 72–930, centre 501), not the frame centre (540).


## Final measurements

| Check | Result |
|---|---|
| Cuts and beat hits vs the music (`reel/analysis/backtest.json`) | Worst 1.06 f, limit ±3 f. The music sits −0.45 f early: whole-frame `trimBefore` rounding |
| SFX peaks vs action frames | Within ±0.3 f. Output offset +1.28 f, compensated (spread 0.02 f) |
| Safe area (top 220, bottom 420, right 150) | No text in any no-go zone in any frame. Only decoration crosses: card edges and shadows, blank paper in flight, the wipe edge. Tightest text: x 926 against the 930 limit (f90) |
| Text sizes (aesthetic rule Q11) | Captions 68–216 px; everything else meant to be read ≥ 32 px |
| Maths | x² = 2x → x = 0 or 2 → ∫₀²(2x − x²) dx = [x² − x³⁄3]₀² = 4 − 8⁄3 = **4⁄3 units²** |
| Data | Public pages only. No form, WWCC number, email or student data |

## Could not verify

- **Gallery reference videos.** They aren't available offline, so the motion was checked
  against the card docs and demo TSX only.
- **Listening.** There is no audio playback here, so audibility comes from measurements.
  - fs-742353, used as a pencil tick, is described by its uploader as "closing a dental floss
    box". It is worth a listen.
  - fs-669468 is the CTA click.
