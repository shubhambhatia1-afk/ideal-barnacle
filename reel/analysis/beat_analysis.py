"""Beat analysis for the two calmer bundled BGM candidates (music-beat-sync.md §1–3).

Usage: python3 analysis/beat_analysis.py <bgm.mp3> <name> [<bgm2.mp3> <name2> ...]
Writes analysis/<name>/beat_data.json and grid_drift.json. All times are float seconds.
"""
import json
import sys
from pathlib import Path

import numpy as np
import librosa
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent


def band_env(y, sr, lo, hi):
    sos = butter(4, [lo, hi], btype="band", fs=sr, output="sos")
    env = librosa.onset.onset_strength(y=sosfilt(sos, y), sr=sr)
    return env, librosa.times_like(env, sr=sr)


def fit_grid(beats):
    i = np.arange(len(beats))
    A = np.vstack([i, np.ones_like(i)]).T
    (T, t0), *_ = np.linalg.lstsq(A, beats, rcond=None)
    return float(T), float(t0), beats - (t0 + i * T)


def grid_score(t0, T, onsets, dur):
    n = int((dur - t0) / T)
    grid = t0 + np.arange(n + 1) * T
    grid = grid[(grid >= 0) & (grid <= dur)]
    d = np.array([np.min(np.abs(onsets - g)) for g in grid])
    hit = d <= 0.035
    match = float(hit.mean())
    mean_abs = float(d[hit].mean() * 1000) if hit.any() else None
    signed = np.array([onsets[np.argmin(np.abs(onsets - g))] - g for g in grid])
    sel = hit
    slope = float(np.polyfit(grid[sel], signed[sel], 1)[0]) if sel.sum() > 3 else 0.0
    return {
        "match": round(match, 4),
        "mean_abs_ms": None if mean_abs is None else round(mean_abs, 2),
        "drift_ms_total": round(slope * (grid[-1] - grid[0]) * 1000, 2),
        "first_beat_hit": bool(hit[0]) if len(hit) else False,
    }


def analyse(path, name):
    y, sr = librosa.load(path, sr=None, mono=True)
    dur = len(y) / sr
    yp = librosa.effects.hpss(y)[1]  # percussive part
    tempo, beats = librosa.beat.beat_track(y=yp, sr=sr, tightness=400, units="time")
    T, t0, res = fit_grid(beats)
    # pull t0 back to the first beat >= 0
    while t0 - T >= 0:
        t0 -= T
    onsets = librosa.onset.onset_detect(y=yp, sr=sr, units="time", backtrack=False)
    cands = {}
    for k, mult in (("0.5x", 2.0), ("1x", 1.0), ("2x", 0.5)):
        cands[k] = {"bpm": round(60 / (T * mult), 3), **grid_score(t0, T * mult, onsets, dur)}
    best = max(cands, key=lambda k: (cands[k]["match"] if k != "2x" else cands[k]["match"] - 0.15))

    kick_env, times = band_env(yp, sr, 40, 160)
    snare_env, _ = band_env(yp, sr, 150, 3000)
    hat_env, _ = band_env(yp, sr, 6000, min(14000, sr / 2 - 100))
    hits = []
    nbeats = int((dur - t0) / T)
    for n in range(nbeats + 1):
        t = t0 + n * T
        j = int(np.argmin(np.abs(times - t)))
        w = slice(max(0, j - 2), j + 3)
        hits.append({
            "n": n, "t": round(t, 4),
            "kick": round(float(kick_env[w].max()), 3),
            "snare": round(float(snare_env[w].max()), 3),
            "hat": round(float(hat_env[w].max()), 3),
        })
    rms = librosa.feature.rms(y=y)[0]
    rt = librosa.times_like(rms, sr=sr)
    # RMS per beat (for structure)
    rms_beats = [round(float(rms[(rt >= t0 + n * T) & (rt < t0 + (n + 1) * T)].mean()), 4) for n in range(nbeats)]

    out = HERE / name
    out.mkdir(parents=True, exist_ok=True)
    data = {
        "file": str(Path(path).name), "duration": round(dur, 3), "sr": sr,
        "bpm": round(60 / T, 3), "t0": round(t0, 5), "T": round(T, 6),
        "fit_residual_ms_max": round(float(np.abs(res).max() * 1000), 2),
        "fit_residual_ms_mean": round(float(np.abs(res).mean() * 1000), 2),
        "beats": [round(float(b), 4) for b in beats],
        "hits": hits, "rms": rms_beats,
    }
    (out / "beat_data.json").write_text(json.dumps(data, indent=1))
    (out / "grid_drift.json").write_text(json.dumps({"candidates": cands, "winner": best,
        "reason": "highest onset coverage at the 1x/0.5x grid; 2x penalised (double-time grids always over-match hi-hats)"}, indent=2))
    print(f"{name}: dur {dur:.1f}s  bpm {60/T:.2f}  t0 {t0:.4f}  resid max {np.abs(res).max()*1000:.0f}ms mean {np.abs(res).mean()*1000:.1f}ms")
    for k, v in cands.items():
        print("   ", k, v)
    # energy per 4-beat bar for the first 60 s
    bars = [round(float(np.mean(rms_beats[b:b + 4])), 3) for b in range(0, min(len(rms_beats), int(60 / T)), 4)]
    print("    rms/bar:", bars)


if __name__ == "__main__":
    args = sys.argv[1:]
    for p, n in zip(args[::2], args[1::2]):
        analyse(p, n)
