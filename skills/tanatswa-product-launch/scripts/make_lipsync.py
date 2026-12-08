"""Per-character mouth-open curves at 60 Hz from the placed voice clips -> lipsync.json for rig.js.

  python3 make_lipsync.py <project>       # reads <project>/kit/timeline.json + <project>/voice/<LINE>.wav

timeline.json: {"lines": [[name, start, end, beat], ...]}; a line whose name starts with 'S' is Susan, 'A' is Alejandro
(edit SPEAKER below for other casts). Loudness -> openness: clip((dB + 42) / 24), fast attack (~1 frame), slow release
(~4 frames), so the mouth snaps open on syllables and closes softly. The film draws mouth = envelope * 0.9.
"""
import sys, json, subprocess, numpy as np
FPS, SR = 60, 48000
SPEAKER = {'A': 'alejandro', 'S': 'susan'}

def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                                        capture_output=True, check=True).stdout, np.float32)

root = sys.argv[1]
T = json.load(open(f'{root}/kit/timeline.json'))
dur = json.load(open(f'{root}/kit/film.json'))['duration']
n = int(dur * FPS) + 1
curves = {v: np.zeros(n) for v in SPEAKER.values()}
hop = SR // FPS
for name, st, en, *_ in T['lines']:
    x = load(f'{root}/voice/{name}.wav'); k = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[:k * hop].reshape(k, hop) ** 2).mean(1)) + 1e-9)
    env = np.clip((db + 42) / 24, 0, 1)
    i0 = int(round(st * FPS)); who = SPEAKER[name[0]]
    seg = curves[who][i0:i0 + k]; curves[who][i0:i0 + len(seg)] = np.maximum(seg, env[:len(seg)])
for who, c in curves.items():          # attack / release smoothing
    out = np.zeros_like(c); v = 0.0
    for i, target in enumerate(c):
        v += (target - v) * (0.85 if target > v else 0.22); out[i] = v
    curves[who] = [round(float(z), 3) for z in out]
json.dump({'fps': FPS, **curves}, open(f'{root}/kit/lipsync.json', 'w'))
print('lipsync.json:', {k: len(v) for k, v in curves.items()}, 'frames')
