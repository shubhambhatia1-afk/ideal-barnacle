"""Peak-normalise the Freesound previews to -3 dBFS (WAV, 44.1 kHz mono) and record it.

The original MP3 previews stay next to the processed files. Each manifest entry gets
`source_file`/`source_sha256` (the untouched preview), `file`/`sha256`/`analysis` for the
processed WAV, and a `changes` record (sound-design §4.1, sfx-sourcing §3).

Run from reel/:  python3 scripts/normalize_sfx.py
"""
import hashlib
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path

SFX = Path(__file__).resolve().parent.parent / 'public' / 'audio' / 'sfx'
SKILL = Path.home() / '.claude' / 'skills' / 'video-shotcraft' / 'assets' / 'scripts' / 'sfx-source.py'
TARGET_PEAK = -3.0


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    manifest_path = SFX / 'audio-manifest.json'
    m = json.loads(manifest_path.read_text())
    for a in m['assets']:
        src_name = a.get('source_file', a['file'])
        src = SFX / src_name
        gain = round(TARGET_PEAK - a.get('source_analysis', a['analysis'])['sample_peak_dbfs'], 2)
        out = SFX / src_name.replace('.mp3', '-n.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-af', f'volume={gain}dB', '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', str(out)], check=True)
        analysis = json.loads(subprocess.run(['python3', str(SKILL), 'analyze', str(out)], check=True, capture_output=True, text=True).stdout)
        if isinstance(analysis, dict) and 'analysis' in analysis:
            analysis = analysis['analysis']
        elif isinstance(analysis, list):
            analysis = analysis[0].get('analysis', analysis[0])
        if 'source_file' not in a:
            a['source_file'], a['source_sha256'], a['source_analysis'] = a['file'], a['sha256'], a['analysis']
        a['file'], a['sha256'], a['analysis'] = out.name, sha(out), analysis
        a['changes'] = [{
            'at': datetime.now(timezone.utc).isoformat(),
            'op': 'peak-normalise',
            'detail': f'ffmpeg volume={gain}dB to a {TARGET_PEAK} dBFS sample peak; decoded MP3 preview re-encoded as 16-bit 44.1 kHz mono WAV',
            'from_file': a['source_file'],
            'from_sha256': a['source_sha256'],
        }]
        print(f"{a['id']:10} gain {gain:+6.2f} dB -> {out.name}  peak {analysis.get('sample_peak_dbfs')}  energy peak {analysis.get('energy_peak_seconds')}s")
    manifest_path.write_text(json.dumps(m, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
