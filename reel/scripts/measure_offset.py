"""Measure the output-audio offset (sound-design §4.6): cross-correlate sharp SFX sources
against the rendered SFX-only track. Prints residual (frames) per probe.
Usage: python3 scripts/measure_offset.py ../out/mrb-reel-sfx-only.mp4
"""
import json, subprocess, sys
import numpy as np

SR = 48000
FPS = 30

def load(path, trim=0.0):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(trim), '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

video = sys.argv[1]
track = load(video)
cues = json.loads(subprocess.run(['node', 'scripts/dump-sfx.mjs'], check=True, capture_output=True, text=True).stdout)
probes = [c for c in cues if c['src'] in ('fs-669468-n.wav', 'fs-632474-n.wav', 'fs-406586-n.wav', 'fs-742353-n.wav')]
res = []
for c in probes:
    src = load(f"public/audio/sfx/{c['src']}", c.get('trim') or 0)[: int(0.4 * SR)]
    start = c['from'] / FPS
    lo, hi = int((start - 0.15) * SR), int((start + 0.25) * SR) + len(src)
    seg = track[max(0, lo):hi]
    xc = np.correlate(seg, src, mode='valid')
    norm = np.sqrt(np.convolve(seg ** 2, np.ones(len(src)), mode='valid')) * np.linalg.norm(src) + 1e-9
    k = int(np.argmax(xc / norm))
    actual = (max(0, lo) + k) / SR
    off_f = (actual - start) * FPS
    res.append(off_f)
    # where the source's energy peak actually lands in the rendered track vs the designed target
    m = json.load(open('public/audio/sfx/audio-manifest.json'))
    pk = next(a['analysis']['energy_peak_seconds'] for a in m['assets'] if a['file'] == c['src']) - (c.get('trim') or 0)
    landed = actual * FPS + pk * FPS
    print(f"{c['note']:<38} placed {c['from']:>4}f  found {actual*FPS:8.2f}f  offset {off_f:+.2f}f  peak lands {landed:7.2f}f vs target {c['target']:7.2f}f ({landed - c['target']:+.2f}f)  corr {float((xc/norm)[k]):.2f}")
print(f"median offset {np.median(res):+.2f} f  spread {np.ptp(res):.2f} f")
