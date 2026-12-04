# Maths With Mr B — Instagram reel design spec

Mode: plan together (video-shotcraft co-creation). This file is the record of what was
agreed, and the baseline for the final independent review.

## 1. Brief (approved)

| Item | Decision |
|---|---|
| Product | HSC maths tutoring by a qualified NSW maths teacher. Groups of 3–6 or 1:1, Year 10 to Extension 2, Marsden Park and online. https://mathswithmrb.com |
| Audience | Parents of Year 10–12 students in Marsden Park / Schofields / Rouse Hill / Riverstone; students for 1:1 online |
| Format | Vertical reel, 1080×1920, 30 fps, about 27–30 s, English |
| Main message | "Small groups. Real teacher. Real exam technique." |
| Must show | Worked example step by step; groups of 3–6; every HSC course; resource hub lesson pack |
| Call to action | "Book a free consultation" + mathswithmrb.com |
| Prices | One line only: "Group lessons from $50" |
| Sound | Instrumental music + light SFX, no voiceover. All points readable muted. Two renders: with music, and SFX only (for adding a trending Instagram sound) |
| Privacy | Public pages only. No enquiry form, WWCC number, email or student data on screen |

## 2. Decisions

| Need | Effect | Choice |
|---|---|---|
| Vertical, ~30 s | Shot count, layout | 6 shots. Text centred and kept inside the Reels safe area (top 220 px, bottom 420 px, right 150 px kept clear) |
| Muted scrolling parents | Hook, pacing | Motion starts on frame 0. Every point is on-screen text with ≥1 s read time |
| Prove the teaching | Material | Worked example is the hero shot |
| Free consultation, from $50 | Ending | End card with price line, CTA button, URL, held ≥1.5 s |
| No voice | Rhythm | Cuts land on music beats once a track is chosen (±3 f) |

## 3. Visual direction (approved): A — "Every step shown"

Styleframes: `styleframes/direction-a.html` (hook, hub feature, end card).

Tokens, from mathswithmrb.com `:root`:
- Colours: navy `#14213D` (text, borders, shadows, end-card ground), orange `#F26B1D` (accent, ticks, scribble, CTA), paper `#FFFFFF`, grid `#E6ECF6` on white, slate `#4A5568` (secondary), soft grid `#DCE4F2`.
- Type: DM Serif Display 400 (headlines), Inter 400–700 (labels, body), STIX Two Text italic (maths).
- Shapes: 0 radius; 3 px navy border; hard offset shadow `20px 20px 0 navy` (site uses 8 px at 1×); 48 px grid paper.
- Signature marks: orange hand scribble underline (site SVG path `M2 9 C 60 3, 120 3, 180 7 S 270 11, 298 5`); √-tick logo (path `M2 70 L15 63 L31 104 L56 3.5`) with "Mr B" under the vinculum.
- Motion character: calm and exact, like a teacher writing. Easing from the site: `cubic-bezier(0.16, 1, 0.3, 1)`. No glows, no handheld shake.

## 4. Feature → shot map (approved)

| # | Feature | Card (style) | Backup |
|---|---|---|---|
| 1 | Worked example (hook) | `document-typewriter-reveal` | `draw-svg-trace` |
| 2 | Headline | `paper-title-card` | `marker-underline-title` |
| 3 | Groups of 3–6 | `vertical-word-roll-blur-cycle` | `pill-slot-cycle` |
| 4 | Every HSC course | `row-embed` | `list-reveal` |
| 5 | Resource hub lesson pack | `card-stack` | `list-stack-press` |
| 6 | End card | `brand-ink-open` (used as a close) | `logo-shrink-wordmark-lockup` |

Dropped: "How it works" steps (possible separate reel). Optional signature transition
`line-carry-transition` not used — see storyboard transitions.

## 5. Storyboard

30 fps, 825 frames (27.5 s). Frame numbers are before beat-snapping; once the music
track is analysed, cuts and key hits move to the nearest beat (±3 f).

| # | Frames (s) | Card | Action | On-screen text | Material | SFX | Out |
|---|---|---|---|---|---|---|---|
| 1 | 0–165 (0–5.5) | document-typewriter-reveal | f0 already moving: camera close and slightly angled on the question card. f0–40 graph draws (parabola, line, region fills orange). f40–120 three working lines write in behind a cursor, orange tick lands after each; answer "= 4⁄3 units²" lands. Camera pulls back to the full card by f120. f126–138 scribble under "shown." Hold to 165 | "Every step shown." · "Find the area enclosed by y = x² and y = 2x." | Vector rebuild of homepage worked example (exact maths) | Pen scratch per line (2 samples alternating, stepped down), soft pen tick per ✓, marker swipe on scribble | Paper slides up, f155–171 |
| 2 | 165–255 (5.5–8.5) | paper-title-card | Three lines press onto the grid word by word (f171–215); "Real exam technique." in orange italic; short dash closes. Hold f215–255 | "Small groups. / Real teacher. / Real exam technique." | Hero headline | Soft paper thump per line ×3 | Cut on beat |
| 3 | 255–390 (8.5–13) | vertical-word-roll-blur-cycle | "Groups of" fixed; number wheel rolls 3 → 4 → 5 → 6 (≈f285/303/321), lands on "3–6" turning orange at f340. "Nobody hides." types f345–360. Hold to 390 | "Groups of 3–6." · "Nobody hides." | Ways to learn section | Light paper flick per roll, soft settle on land | Cut on beat |
| 4 | 390–495 (13–16.5) | row-embed | Kicker + heading on; five course rows drop, flatten and lock in f402–458, orange seam lights on each. Rest f458–495 | "Every HSC course" · Year 10 / Standard / Advanced / Extension 1 / Extension 2 | Courses section (no prices) | Paper set-down per row, alternating samples, stepped down | Cut on beat |
| 5 | 495–660 (16.5–22) | card-stack | Heading on; four lesson-pack sheets spring up one by one f510–580; stack fans out f590–620; tick on quiz sheet. Hold to 660 | "Resource hub · 24/7" · "Every lesson, online." · Notes / Three-tier worksheet / Full worked solutions / Exit quiz | Hub page + sample lesson | Paper slide per sheet, soft swish on fan | Navy wipe up, f660–672 |
| 6 | 660–825 (22–27.5) | brand-ink-open (as close) | √ tick draws f672–700; "Mr B" presses in f700–712; kicker types; price line f720–740; CTA button pops f745–760; URL f765–775. Hold f775–825 (1.7 s) | "Maths with Mr B" · "Group lessons from $50 · Marsden Park & online" · [Book a free consultation] · mathswithmrb.com | Logo, end-card styleframe | Pen stroke on tick, soft press on wordmark, light click on button | End |

Change from styleframe 3: the three-line tagline is removed from the end card because
shot 2 already says it (no repeated tagline rule).

Pacing checks: one main motion per shot; wordmark hold ≥1 s (1.7 s); every batch move
ends with ≥0.5 s rest; no camera-level beat hits (element-level only).

Music: pick from bundled Mixkit tracks after beat analysis (lean: the calmer hip-hop
tracks, `tonight-hiphop` ~103 BPM or `g-eazy-nba-type` ~86 BPM). Deliver with-music and
SFX-only renders. SFX from Freesound, CC0 by default.
