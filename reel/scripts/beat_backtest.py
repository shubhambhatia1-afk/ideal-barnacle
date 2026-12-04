"""Post-render beat back-test (music-beat-sync §5b).
Measures the beat grid from the rendered video's own audio track and reports, for every cut and
beat-pinned key hit, the distance to the nearest measured beat. Pass: every |error| ≤ 3 f.
Usage: python3 scripts/beat_backtest.py ../out/mrb-reel.mp4
"""
import json, subprocess, sys
import numpy as np
import librosa

FPS = 30
video = sys.argv[1]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], check=True, capture_output=True).stdout
y = np.frombuffer(raw, dtype=np.float32)
sr = 44100
# 1) Where does the music sit in the render? Cross-correlate the rendered track with the source
#    BGM (from the analysed start point). This includes every encode/offset effect.
data = json.load(open('analysis/g-eazy-nba-type/beat_data.json'))
MUSIC_START = data['t0'] + 18 * data['T']
src = librosa.load('public/audio/bgm/g-eazy-nba-type.mp3', sr=sr, mono=True, offset=MUSIC_START, duration=26)[0]
seg = y[: int(26.5 * sr)]
xc = np.correlate(seg[: len(src) + int(0.3 * sr)], src[: int(20 * sr)], mode='valid')
delta = int(np.argmax(xc)) / sr  # seconds: source sample at MUSIC_START appears at `delta` in the render
print(f"BGM sits {delta * FPS:+.2f} f in the render (0 = exactly on frame 0)")
# 2) Measured beats = the source's detected beat times (real transients), shifted into render time.
src_beats = np.array(data['beats'])
grid = src_beats - MUSIC_START + delta
grid = grid[(grid > -1) & (grid < 28.5)]
# 3) Second opinion: tempo-constrained beat track on the rendered mix itself.
yp = librosa.effects.hpss(y)[1]
_, rb = librosa.beat.beat_track(y=yp, sr=sr, start_bpm=86.67, tightness=800, units='time')
print(f"rendered-mix beat track: {len(rb)} beats, median interval {np.median(np.diff(rb)):.4f} s ({60 / np.median(np.diff(rb)):.2f} BPM)")

T_ = 0.692309
bf = lambda n: round(n * T_ * FPS)
anchors = {
    'cut 1→2 (paper lands)': bf(8), 'cut 2→3': bf(12), 'cut 3→4': bf(19), 'cut 4→5': bf(24), 'wipe 5→6': bf(32),
    'tick 1': bf(3), 'tick 2': bf(4), 'tick 3': bf(5), 'answer tick 4': bf(6),
    'roll 1': bf(13), 'roll 2': bf(14), 'roll 3': bf(15), 'roll 4 (3–6)': bf(16), '"Nobody hides." types': bf(17),
    'sheets spread (b28)': bf(28), 'quiz tick': bf(30), 'CTA lands': bf(36),
}
worst = 0
rows = []
for name, f in anchors.items():
    near = grid[np.argmin(np.abs(grid * FPS - f))] * FPS
    err = f - near
    worst = max(worst, abs(err))
    near2 = rb[np.argmin(np.abs(rb * FPS - f))] * FPS
    rows.append({'anchor': name, 'frame': f, 'nearest_beat_f': round(float(near), 2), 'error_f': round(float(err), 2), 'mix_track_beat_f': round(float(near2), 2)})
    print(f"  {name:<24} frame {f:>4}  nearest source beat {near:7.2f} f  error {err:+.2f} f   | mix-track beat {near2:7.2f} f ({f - near2:+.2f} f)")
print(f"worst |error| = {worst:.2f} f  -> {'PASS' if worst <= 3 else 'FAIL'} (≤3 f)")
json.dump({'bgm_offset_f': delta * FPS, 'anchors': rows, 'worst_abs_error_f': worst}, open('analysis/backtest.json', 'w'), indent=1)
