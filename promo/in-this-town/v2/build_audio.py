# v2 audio: slower mascot (atempo 1.08), "stalak dot app" line, TikTok music on the intro, song under water then clear on the comparison
import json, subprocess, numpy as np
SR = 48000; AT = 1.08
def load(f, ss=None, t=None, af=None, ch=2):
    c = ['ffmpeg', '-v', 'error']
    if ss is not None: c += ['-ss', '%.3f' % ss]
    if t is not None: c += ['-t', '%.3f' % t]
    c += ['-i', f]
    if af: c += ['-af', af]
    c += ['-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(c, capture_output=True).stdout, np.float32)
    return a.reshape(-1, ch).copy()
V = '/home/claude/town/voix/'
M = json.load(open(V + 'mascotte.json')); OLD = json.load(open('../hf/timing.json')); HEY = json.load(open(V + 'hey.json'))
TXT = [w[2] for w in OLD['words']]
T1 = ['IF', 'YOUR', 'SONG', 'DROPS', 'FRIDAY,', 'DO', 'NOT', 'POST', 'ANYTHING', 'BEFORE', 'YOU', 'WATCH', 'THIS', 'VIDEO!']
GAP = 0.10; CLEAR = 2.7; AT1 = 1.04; KEEP = 0.11
def tighten(x):
    """v5: shorten the pauses inside a line (silences > 0.2 s become 0.11 s). Returns the audio and a time map."""
    m = np.abs(x[:, 0]); fr = int(0.005 * SR); n = len(m) // fr
    e = np.array([m[i * fr:(i + 1) * fr].max() for i in range(n)]); sil = e < 0.035
    cuts = []; i = 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]: j += 1
            d = (j - i) * 0.005; lead = (i == 0) or (j == n)
            keep = 0.02 if lead else KEEP
            if d > (0.04 if lead else 0.2):
                c0 = i * 0.005 + keep / 2; c1 = j * 0.005 - keep / 2; cuts.append((c0, c1))
            i = j
        else: i += 1
    out = []; p = 0.0
    for c0, c1 in cuts: out.append(x[int(p * SR):int(c0 * SR)]); p = c1
    out.append(x[int(p * SR):]); y = np.concatenate(out)
    def tm(t): return t - sum(min(t, c1) - c0 for c0, c1 in cuts if t > c0)
    return y, tm
SRC = {'M2': (4.50, 9.34), 'M3': (9.72, 16.55), 'M4': (16.95, 18.64), 'M5': (19.20, 24.82), 'M5b': (24.90, 27.25), 'M6': (27.62, 32.61), 'M7': (33.05, 34.72)}
TH = 3.5   # v7: the narrator is faster and starts on the very first sample; « except me! » is a new, enthusiastic take
PLAN = [('N1', V + 'raw-Puck.wav', 0.235, 0.80, 1.2, False), ('N2', V + 'raw-Puck.wav', 1.33, 1.40, 1.2, False), ('N3', V + 'raw-Puck.wav', 3.12, 0.80, 1.0, False), ('MH', V + 'hey.wav', 0, 1.0, 1.0, False), ('M1', V + 'hey.wav', 1.84, 5.36, AT1, True)]
for k in ('M2', 'M3', 'M4', 'M5', 'M5b', 'M6'): PLAN.append((k, V + 'mascotte.wav', SRC[k][0], SRC[k][1] - SRC[k][0], AT, True))
PLAN += [('MS', '/home/claude/demo-video/voix/voix-v5.wav', 20.74, 1.22, 1.0, True), ('M7', V + 'mascotte.wav', SRC['M7'][0], SRC['M7'][1] - SRC['M7'][0], AT, True)]
t = 0.0; spans = {}; place = {}; parts = []
for name, f, ss, dur, at, tg in PLAN:
    x = load(f, ss, dur, 'atempo=%.3f' % at if at != 1 else None, 1)
    tm = lambda v: v
    if tg: x, tm = tighten(x)
    x = x * {'MS': 0.95, 'MH': 1.5, 'M1': 1.1}.get(name, 1.0)
    if name == 'N3':   # « except me »: clearly the loudest line of the intro (peak-normalised, soft-clipped)
        r_ = float(np.sqrt(np.mean(x ** 2))); x = np.tanh(x / r_ * 0.55) * 0.45
    n = len(x); f_ = min(int(0.012 * SR), n // 4); x[:f_] *= np.linspace(0, 1, f_)[:, None]; x[-f_:] *= np.linspace(1, 0, f_)[:, None]
    if name == 'N2': t = 0.72
    if name == 'N3': t = 2.46
    if name == 'MH': t = TH
    if name == 'M1': t = TH + 0.92
    parts.append((t, x)); place[name] = (t, ss or 0, at, tm); spans[name] = [t, t + n / SR]
    t += n / SR + GAP
    if name == 'M5': t += CLEAR
D = round(t - GAP + 0.25, 2)
vo = np.zeros((int(D * SR) + SR, 1), np.float32)
for at_t, x in parts:
    i = int(at_t * SR); vo[i:i + len(x)] += x
vo = vo[:int(D * SR)]
def wtime(ln, s):
    t0, a, at, tm = place[ln]; return round(t0 + tm(max(0, s - a) / at), 3)
W = [['N', 0.0, 'IN'], ['N', 0.12, 'THIS'], ['N', 0.30, 'TOWN,'], ['N', 0.76, 'EVERY'], ['N', 1.06, 'RAPPER'], ['N', 1.38, 'FLOPS…'], ['N', 2.50, 'EXCEPT'], ['N', 2.84, 'ME!']]; W.append(['MH', TH, 'HEY!'])
spans['N'] = [0.0, spans['N3'][1]]
for (s, e, w), tx in zip(HEY[1:], T1): W.append(['M1', wtime('M1', s), tx])
k = 20
for (s, e, w) in M[12:]:
    ln = [n for n, (a, b) in SRC.items() if a - 0.15 <= s < b][-1]
    W.append([ln, wtime(ln, s), TXT[k]]); k += 1
ms = place['MS'][0]; W += [['MS', round(ms + 0.02, 3), 'STALAK'], ['MS', round(spans['MS'][0] + (spans['MS'][1] - spans['MS'][0]) * 0.48, 3), '.APP']]
W.sort(key=lambda w: w[1])
# mouth flips (mascot only)
m = vo[:, 0]; step = SR // 30; r = np.array([np.sqrt(np.mean(m[i:i + step] ** 2)) for i in range(0, len(m) - step, step)])
thr = 0.5 * np.median(r[r > 0.01]); flips = []; st = 0
for i, v in enumerate(r):
    tt = i / 30; o = 1 if (v > thr and tt > TH) else 0
    if o != st: flips.append([round(tt, 3), o]); st = o
json.dump({'D': D, 'words': W, 'flips': flips, 'spans': spans}, open('timing.json', 'w'))
TC = [w[1] for w in W if w[2] == 'BOOM.'][0]; CE = spans['M5'][1] + CLEAR
print('D', D, 'TC', TC, 'CE', CE, {k: [round(x, 2) for x in v] for k, v in spans.items()}, len(flips))
# ---- music
N = int(D * SR); tt = np.arange(N) / SR
rec = load('/home/claude/town/mus/rec.wav'); song = load('/home/claude/demo-video/work/song_full.wav')
rms = lambda x: float(np.sqrt(np.mean(x ** 2)))
rec *= 0.16 / rms(rec[:4 * SR]); song *= 0.16 / rms(song[10 * SR:25 * SR])
SW = TH + 0.02; PER = 16 * 60 / 116.0
mus = np.zeros((N, 2), np.float32)
n = int(SW * SR) + int(0.25 * SR); seg = rec[:n].copy(); f_ = int(0.25 * SR); seg[-f_:] *= np.linspace(1, 0, f_)[:, None]; mus[:n] += seg
# end: the intro music comes back for the loop
# song: song time = 15.089 + (t - TC); before that, the same bars one period earlier/later
st = lambda t: 15.089 + (t - TC)
tj = TC - PER + 0.0        # jump point (hidden under the voice and the low-pass)
def put(t0, t1, off):
    a = int(t0 * SR); b = int(t1 * SR); s = int((st(t0) + off) * SR); x = song[s:s + (b - a)].copy(); f_ = int(0.06 * SR)
    x[:f_] *= np.linspace(0, 1, f_)[:, None]; x[-f_:] *= np.linspace(1, 0, f_)[:, None]; return a, x
sg = np.zeros((N, 2), np.float32)
k = 0
while st(SW) + k * PER < 0.3: k += 1
segs = []; t0 = SW
while k > 0:
    t1 = min(TC - 0.6, t0 + PER) if k == 1 else t0 + PER
    t1 = t0 + PER; segs.append((t0, t1 + 0.06, k * PER)); t0 = t1; k -= 1
segs.append((t0, D, 0))
for a_, b_, off in segs:
    i, x = put(a_, min(b_, D), off); sg[i:i + len(x)] += x[:N - i]
print('song segs', [(round(a, 2), round(b, 2), round(st(a) + o, 2)) for a, b, o in segs])
class sf:
    @staticmethod
    def write(f, x, sr):
        x = np.asarray(x, np.float32); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', str(x.shape[1]), '-i', '-', f], input=x.tobytes())
sf.write('/tmp/sg.wav', sg, SR); lp = load('/tmp/sg.wav', af='lowpass=f=650,lowpass=f=650')[:N]
# w: 0 under water, 1 clear (progressive on the way out, quicker on the way back)
w = np.clip((tt - TC) / 2.2, 0, 1) ** 1.5 * np.clip((CE - tt) / 0.7, 0, 1)
env = np.abs(vo[:, 0]); kk = int(0.05 * SR); env = np.convolve(env, np.ones(kk) / kk, 'same'); env = np.clip(env / 0.06, 0, 1)
kk = int(0.25 * SR); env = np.convolve(env, np.ones(kk) / kk, 'same')
def lvl(x, a, b): return float(np.sqrt(np.mean(x[int(a * SR):int(b * SR)] ** 2)))
print('levels lp', lvl(lp, 8, 20), 'clear', lvl(sg, TC + 2, CE), 'rec', lvl(mus, 0, 3.4), 'vo', lvl(vo, 4, 20))
gu = 0.085 / lvl(lp, 8, 20); gc = 0.21 / lvl(sg, TC + 2, CE)
under = lp * gu * (1.0 - 0.35 * env)[:, None]; clear = sg * gc * (1.0 - 0.5 * env)[:, None]
fin = np.clip((tt - SW) / 0.15, 0, 1); fout = np.clip((D - tt) / 0.5, 0, 1)
out = mus * (0.15 / lvl(mus, 0, 3.4)) + (under * (1 - w)[:, None] + clear * w[:, None]) * (fin * fout)[:, None] + vo * 1.55
sf.write('/home/claude/town/vo2.wav', vo, SR); sf.write('/home/claude/town/mix2_raw.wav', np.clip(out, -1, 1), SR)
json.dump({'TC': TC, 'CE': CE, 'SW': SW, 'TH': TH, 'FE': round(spans['N2'][1], 3)}, open('marks.json', 'w'))
