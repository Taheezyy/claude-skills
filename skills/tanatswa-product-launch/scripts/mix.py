"""Soundtrack for the Starter Kit reel, following real-sound's rules with the recordings available here:
voice = the user's ElevenLabs clips; music = Sascha Ende "Happy Beats / Business Moves Vol. 9" (CC BY 4.0);
SFX = Kenney packs bundled with brag (CC0). Code only selects, trims, places, levels and resamples: nothing is synthesized.
  python3 mix.py <project> <music file> [--start SECONDS]  -> <project>/kit/audio/mix.wav (+ stems) and a report
  <project> holds voice/<LINE>.wav, kit/timeline.json, kit/film.json and out/kit/hits.json
"""
import json, subprocess, glob, os, sys, numpy as np
SR = 48000
ROOT = os.path.abspath(sys.argv[1])
MUSIC = sys.argv[2]
MSTART = float(sys.argv[sys.argv.index('--start') + 1]) if '--start' in sys.argv else 0.0
BRAG = os.environ.get('BRAG_ASSETS', 'assets')   # the brag skill's assets folder (music + Kenney sfx)
T = json.load(open(f'{ROOT}/kit/timeline.json')); DUR = json.load(open(f'{ROOT}/kit/film.json'))['duration']
HITS = json.load(open(f'{ROOT}/out/kit/hits.json'))
N = int(DUR * SR)

def load(path, sr=SR, ch=2):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(sr), '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    return x.reshape(-1, ch).copy()
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def place(bus, x, t, gain_db=0.0):
    i = int(round(t * SR)); x = x * 10 ** (gain_db / 20)
    if i >= len(bus): return
    n = min(len(x), len(bus) - i); bus[i:i + n] += x[:n]
def pitch(x, semis):            # resample = real pitch shift of a real recording (no synthesis)
    if semis == 0: return x
    r = 2 ** (semis / 12); idx = np.arange(0, len(x) - 1, r)
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1).astype(np.float32)
def fade(x, a=0.004, b=0.01):
    na, nb = min(int(a * SR), len(x) // 4), min(int(b * SR), len(x) // 2)
    if na: x[:na] *= np.linspace(0, 1, na)[:, None]
    if nb: x[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return x

# ---------------------------------------------------------------- voice
voice = np.zeros((N, 2), np.float32); speech = np.zeros(N, bool)
for name, st, en, k in T['lines']:
    v = load(f'{ROOT}/voice/{name}.wav')
    v = v * 10 ** ((-20 - db(v)) / 20)                   # every line at the same speech level
    place(voice, fade(v, .01, .03), st)
    speech[int(st * SR):int(min(en, DUR) * SR)] = True

# ---------------------------------------------------------------- music edit (one splice at a bar line)
mus_src = load(MUSIC)
SPL = SRC2 = None
STOP = DUR
music = mus_src[int(MSTART * SR):int(MSTART * SR) + N].copy()   # pick --start so the track's lift lands on the reveal
music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))
stop_i = N; fd = int(0.3 * SR); music[N - fd:] *= np.linspace(1, 0, fd)[:, None]
music = music * 10 ** ((-20 - db(music[:stop_i])) / 20)

# ducking: music sits ~10 dB under speech, opens up between lines; attack 80 ms, release 350 ms
target = np.where(speech, -11.0, -4.0)
g = np.empty(N); cur = -4.0; up = 1 - np.exp(-1 / (0.35 * SR)); dn = 1 - np.exp(-1 / (0.08 * SR))
step = 64
for i in range(0, N, step):
    tg = target[i]; cur += (tg - cur) * (1 - (1 - (dn if tg < cur else up)) ** step); g[i:i + step] = cur
music *= (10 ** (g / 20))[:, None]

# ---------------------------------------------------------------- SFX: one real recording per sound type, placed on the picture's hit frames
SFX = {
    'slide': (f'{BRAG}/sfx/casino/card-slide-1.ogg', -13, 0),
    'tick1': (f'{BRAG}/sfx/interface/click_005.ogg', -15, 0), 'tick2': (f'{BRAG}/sfx/interface/click_005.ogg', -15, 2),
    'tick3': (f'{BRAG}/sfx/interface/click_005.ogg', -15, 4),
    'pop1': (f'{BRAG}/sfx/ui/rollover2.ogg', -13, 0), 'pop2': (f'{BRAG}/sfx/ui/rollover2.ogg', -13, 2), 'pop3': (f'{BRAG}/sfx/ui/rollover2.ogg', -13, 4),
    'click': (f'{BRAG}/sfx/ui/mouseclick1.ogg', -11, 0),
    'impact': (f'{BRAG}/sfx/impact/impactSoft_medium_001.ogg', -9, 0),
    'bong': (f'{BRAG}/sfx/interface/bong_001.ogg', -12, 0),
}
cache = {}
sfx = np.zeros((N, 2), np.float32); placed = []
for h in HITS:
    path, gdb, semis = SFX[h['sfx']]
    key = (path, semis)
    if key not in cache:
        x = load(path); x = x / (np.max(np.abs(x)) + 1e-9) * 0.5; cache[key] = fade(pitch(x, semis), .002, .02)
    t = h['t'] - (0.02 if h['sfx'] == 'slide' else 0)   # a swipe's body peaks just after its start
    place(sfx, cache[key], t, gdb); placed.append((round(h['t'], 3), h['sfx'], os.path.basename(path), semis))

# ---------------------------------------------------------------- master: -14 LUFS, <= -1.5 dBTP
pre = voice + music + sfx
os.makedirs(f'{ROOT}/kit/audio/stems', exist_ok=True)
def write(path, x):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', path], input=x.astype(np.float32).tobytes(), check=True)
for nm, x in (('voice', voice), ('music', music), ('sfx', sfx)): write(f'{ROOT}/kit/audio/stems/{nm}.wav', x)
write(f'{ROOT}/kit/audio/premix.wav', pre)
def lufs(path):
    o = subprocess.run(['ffmpeg', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(o.split('I:')[-1].split('LUFS')[0]); tp = float(o.split('Peak:')[-1].split('dBFS')[0]); return I, tp
I, tp = lufs(f'{ROOT}/kit/audio/premix.wav')
gain = -13.8 - I
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{ROOT}/kit/audio/premix.wav', '-af',
                f'volume={gain:.2f}dB,alimiter=limit={10 ** (-2.3 / 20):.4f}:attack=2:release=60:level=false', '-ar', str(SR), f'{ROOT}/kit/audio/mix.wav'], check=True)
I2, tp2 = lufs(f'{ROOT}/kit/audio/mix.wav')
rep = {'premaster': [I, tp], 'master': [I2, tp2], 'sfx': placed,
       'credits': ['Music: ' + os.path.basename(MUSIC), 'Sound effects: Kenney (kenney.nl), CC0', 'Voices: ElevenLabs']}
json.dump(rep, open(f'{ROOT}/kit/audio/mix_report.json', 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('premaster', 'master')}), len(placed), 'sfx placed')
