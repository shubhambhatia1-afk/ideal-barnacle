# Handover: Maths With Mr B Instagram reel

Planning is finished and approved. What's left is the build: capture, animate, add sound,
render and review. That needs Node.js, so it moves to a Claude Code cloud session
(claude.ai/code), which you can drive from an iPad.

## Part 1 — what you do (about 10 minutes)

1. **Make a GitHub repository.** At github.com, create a new **private** repository,
   for example `mathswithmrb-reel`. Tick "Add a README" so it isn't empty.
2. **Upload the plan files.** In the repository, choose **Add file → Upload files** and
   upload these three files, keeping the `styleframes` folder for the last one:
   - `HANDOVER.md` (this file)
   - `design-spec.md`
   - `styleframes/direction-a.html`

   On an iPad, the easiest way is to save them to the Files app first (OneDrive or
   AirDrop), then upload from Files.
3. **Open Claude Code on the web.** Go to claude.ai/code, connect GitHub if asked, and
   pick the `mathswithmrb-reel` repository.
4. **Allow network access** in the session's environment settings, at least for:
   `github.com`, `registry.npmjs.org`, `fonts.googleapis.com`, `fonts.gstatic.com`,
   `freesound.org`, `cdn.freesound.org`, `mathswithmrb.com`, and Remotion's Chrome
   download (`storage.googleapis.com` / `remotion.media`). If the environment offers
   "full" network access, that's simplest.
5. **Paste the prompt in Part 2** as your first message.
6. **When it's done,** open `out/` in the repository on GitHub and download the MP4s.

## Part 2 — prompt to paste into the cloud session

> Read `HANDOVER.md` and `design-spec.md` in this repository, then build the reel.
> Planning is finished and approved, so don't ask me to re-confirm the brief, look,
> shot map or storyboard.
>
> First install the video-shotcraft skill:
> `git clone --depth 1 https://github.com/Vincentwei1021/video-shotcraft ~/.claude/skills/video-shotcraft`
> Then read its `SKILL.md`. We used its **co-creation** mode and have finished stages
> 0–3 (brief, decisions, visual direction, shot map, storyboard). Continue from
> `references/pipeline.md` **stage 4** (final material capture), then stages 5–7.
>
> Follow Part 3 of `HANDOVER.md`. Commit your work to a branch and open a pull request
> when the renders and review are done.

## Part 3 — notes for the cloud session

### Status

- Mode: co-creation, sign-off complete ("production release"). The approved record is
  `design-spec.md`: brief, decision table, Direction A tokens, feature→shot map, and the
  frame-level storyboard (825 f @ 30 fps, 1080×1920).
- Styleframes: `styleframes/direction-a.html`. One approved change: the end card does
  **not** repeat the three-line tagline (shot 2 already says it).
- Nothing has been built yet. No captures, project, audio or renders exist.

### Build steps

1. **Tools.** Node.js LTS (install if missing), Python 3 with `librosa` for beat
   analysis, and ffmpeg (system ffmpeg, or `npx remotion ffmpeg`).
2. **Project.** Make a Remotion project at `reel/`, starting from the skill's
   `template/` dependencies. Composition `MrbReel`, 1080×1920, 30 fps, 825 frames.
   Copy needed components from `assets/lib/` (don't import the skill).
3. **Shot cards.** For each card in the design spec's shot map, check the name in
   `gallery/api/library.json`, read the full card in `references/shots/`, and read
   the exact demo TSX it points to. Keep the tuned easing and timing, and every
   "known pitfall" parameter. Re-skin everything to the Direction A tokens; replace
   all video-shotcraft logos and wording.
4. **Material.**
   - Shots 1, 4, 5 and 6 are vector rebuilds from site content (worked example, course
     list, hub lesson pack, logo). Get the text and exact SVG paths from the public
     pages at mathswithmrb.com and /hub/. Keep the maths correct: area between
     y = x² and y = 2x on [0, 2] is 4⁄3 units².
   - Fonts: DM Serif Display, Inter, STIX Two Text, loaded so rendering is
     deterministic, for example with `@remotion/google-fonts`.
   - Public pages only. No enquiry form, WWCC number, email, or any student data.
5. **Music and SFX.** Run beat analysis on the two calmer bundled tracks
   (`assets/audio/bgm/tonight-hiphop.mp3`, `g-eazy-nba-type.mp3`). Pick the one that
   suits a calm, teacherly brand and snap cuts and key hits to its beats (±3 f), per
   `references/music-beat-sync.md`. SFX come from Freesound via
   `assets/scripts/sfx-source.py`, CC0 by default, following `references/sound-design.md`
   and `references/sfx-sourcing.md`. Pen, paper and soft-press sounds only; no
   game-like sounds.
6. **Render two versions** from the same timeline using the `bgm` input prop:
   - `out/mrb-reel.mp4` (music + SFX)
   - `out/mrb-reel-sfx-only.mp4` (SFX only, so a trending Instagram sound can be added)
7. **Checks.**
   - `npx remotion still` per shot while building; full render plus ffmpeg frame grabs
     after each round.
   - Every frame keeps text inside the Reels safe area: top 220 px, bottom 420 px and
     right 150 px stay clear of important content.
   - Text sizes meet aesthetic rule Q11 at final pixels.
   - Then a separate, clean-context subagent runs `references/final-review.md` against
     `design-spec.md` and reports issues with frame numbers. Fix them before delivery.
8. **Deliver.** Commit the two MP4s (they should be well under 50 MB), the `reel/`
   source, the SFX manifest and credits files, and a short `out/REVIEW.md` with the
   review result.

### Leave out

- Don't open the motion workbench (`workbench/scripts/open.mjs`). There's no local
  browser in the cloud.
- Don't post to any social media.
- The skill's closing suggestions (crediting its author, the showcase page, the
  Jianying export) are optional. Mention them once at most.
- Remotion licence: free for individuals and small teams. The owner should check it
  applies before using the video commercially.
