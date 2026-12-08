"""Cut one ElevenLabs take into per-line clips at its pauses (ElevenLabs ignores <break> tags, so lines run together).

  python3 cut_voice.py take.mp3 OUTDIR PREFIX N            # find the N-1 longest pauses, write PREFIX1..PREFIXN.wav
  python3 cut_voice.py take.mp3 OUTDIR PREFIX --cuts 0:2.94,3.59:9.63,...   # explicit start:end pairs (seconds)

Prints each clip's start/end and how quiet its edges are. Every cut edge must sit in silence (< -45 dB); if one does not,
move that cut and re-run. Always send the user one stitched check file (voice_check.mp3) before using the clips.
"""
import sys, os, subprocess, numpy as np
SR = 48000

def load(p):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    return x.copy()

def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)

def pauses(x, hop=0.01, thr=-42.0, min_len=0.18):
    h = int(hop * SR); n = len(x) // h
    db = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-12)
    quiet = db < thr; out = []; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if (j - i) * hop >= min_len and i > 0 and j < n: out.append((i * hop, j * hop))
            i = j
        else: i += 1
    return out

def main():
    src, outdir, prefix = sys.argv[1:4]; os.makedirs(outdir, exist_ok=True)
    x = load(src)
    if '--cuts' in sys.argv:
        segs = [tuple(map(float, c.split(':'))) for c in sys.argv[sys.argv.index('--cuts') + 1].split(',')]
    else:
        n = int(sys.argv[4]); ps = sorted(pauses(x), key=lambda p: p[1] - p[0], reverse=True)[:n - 1]
        ps.sort(); edges = [0.0] + [p for q in ps for p in q] + [len(x) / SR]
        segs = [(edges[2 * k] if k == 0 else edges[2 * k] - 0.04, edges[2 * k + 1] + 0.08) for k in range(n)]
        segs = [(max(0, a), min(len(x) / SR, b)) for a, b in segs]
    for k, (a, b) in enumerate(segs, 1):
        c = x[int(a * SR):int(b * SR)]
        e0, e1 = rms_db(c[:int(0.03 * SR)]), rms_db(c[-int(0.03 * SR):])
        flag = '' if max(e0, e1) < -45 else '   <-- edge not silent, move this cut'
        out = os.path.join(outdir, f'{prefix}{k}.wav')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', out],
                       input=c.astype(np.float32).tobytes(), check=True)
        print(f'{prefix}{k}: {a:6.2f}-{b:6.2f}s  dur {b - a:5.2f}  edges {e0:6.1f}/{e1:6.1f} dB{flag}')

if __name__ == '__main__':
    main()
