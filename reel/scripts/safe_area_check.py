"""Scan the rendered video for content inside the Instagram Reels no-go zones
(top 220 px, bottom 420 px, right 150 px between them). Every Nth frame.
'Ink' = pixels that are neither paper white, grid line, nor navy ground (on dark frames:
anything bright or orange). Usage: python3 scripts/safe_area_check.py ../out/mrb-reel.mp4 [step]
"""
import json, subprocess, sys
import numpy as np

W, H = 1080, 1920
video = sys.argv[1]
step = int(sys.argv[2]) if len(sys.argv) > 2 else 3
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', f"select='not(mod(n\\,{step}))',scale={W//2}:{H//2}", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], check=True, capture_output=True).stdout
frames = np.frombuffer(raw, dtype=np.uint8).reshape(-1, H // 2, W // 2, 3).astype(np.int16)
top, bottom, right = 220 // 2, (H - 420) // 2, (W - 150) // 2
report = []
for k, fr in enumerate(frames):
    n = k * step
    lum = fr.mean(axis=2)
    dark_ground = lum.mean() < 90
    if dark_ground:
        ink = (lum > 120) | ((fr[..., 0] > 180) & (fr[..., 2] < 120))
    else:
        # paper (≥235) and grid lines (~#E6ECF6 / #DCE4F2, lum ≥ 215) are background
        ink = lum < 200
    zones = {
        'top': ink[:top, :].sum(),
        'bottom': ink[bottom:, :].sum(),
        'right': ink[top:bottom, right:].sum(),
    }
    hit = {z: int(v) for z, v in zones.items() if v > 30}
    if hit:
        report.append({'frame': n, **hit})
print(f"checked {len(frames)} frames (every {step}th)")
for r in report:
    print(r)
print('no content in no-go zones' if not report else f'{len(report)} frames with ink in a no-go zone')
