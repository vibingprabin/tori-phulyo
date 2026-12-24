# Quiet effects layer for sequence 1 (frames 762-1070, cut time 25.40-35.70 s). All sounds are made here, no recordings.
# Writes song/sfx/seq1_sfx.wav, song/sfx/seq1_mix.wav, song/sfx_cues.csv and song/sfx/SOURCES.md
import csv, json, wave, os
import numpy as np
from scipy.signal import butter, sosfilt
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'song')
F0, F1 = 762, 1071
w = wave.open(os.path.join(ROOT, 'cut.wav')); SR, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
assert sw == 2 and ch == 2
w.setpos(round(F0/30*SR)); N = round((F1-F0)/30*SR)
song = np.frombuffer(w.readframes(N), '<i2').reshape(-1, 2).astype(float)/32768
rng = np.random.default_rng(2540)
out, cues = np.zeros((N, 2)), []
db = lambda x: 10**(x/20)
def band(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def noise(sec): return rng.standard_normal(int(sec*SR))
def unit(x): return x/np.max(np.abs(x))
def put(name, frame, x, gain, pan, note):
    """x: mono, peak 1. pan: -1 left .. 1 right, number or array."""
    i = round((frame-F0)/30*SR); a = max(0, -i); x = x[a:]; i = max(0, i); x = x[:N-i]
    p = np.asarray(pan, float); p = p[a:a+len(x)] if p.ndim else p
    th = (p+1)*np.pi/4; out[i:i+len(x)] += db(gain)*np.stack([x*np.cos(th), x*np.sin(th)], 1)*1.2
    cues.append([f'{frame/30:.2f}', round(frame, 1), name, gain, (f'{p.flat[0]:.2f}>{p.flat[-1]:.2f}' if p.ndim else f'{float(p):.2f}'), note])
def env(n, att, dec): t = np.arange(n)/SR; return np.minimum(1, t/att)*np.exp(-np.maximum(0, t-att)/dec)
def thump(lo, hi, dec, sec=.3): x = noise(sec); return unit(band(x, lo, hi)*env(len(x), .004, dec))
def grains(sec, rate, lo, hi, shape, dec=.006):
    x = np.zeros(int(sec*SR)); t = 0
    while t < sec:
        t += rng.exponential(1/rate)
        if t >= sec-.03: break
        g = noise(.03)*env(int(.03*SR), .0006, dec*(.5+rng.random())); i = int(t*SR); x[i:i+len(g)] += g*rng.random()**2*shape(t/sec)
    return unit(band(x, lo, hi))
# footsteps: planted feet of the run, exactly on their contact frames
for k, (f, p) in enumerate([(766.5, -.35), (776, -.25), (785.5, -.15), (795, -.1)]):
    s = .75*thump(150, 420, .035); g = grains(.13, 260, 900, 3000, lambda u: 1-u); s[:len(g)] += .5*g
    put('footstep', f, unit(s), -23+rng.uniform(-1, 1), p, 'running foot on earth and gravel')
s = grains(.62, 900, 350, 2600, lambda u: min(1, u*9)*(1-u)**1.4, .012); put('skid', 804.5, s, -22, -.05, 'both feet braking to the edge, gravel')
# bee: a wavering hum on his G#, passing in front of the lens, then further away
def hum(sec, f0):
    n = int(sec*SR); t = np.arange(n)/SR; wob = np.cumsum(noise(sec))[:n]; wob = band(wob, .5, 7, 1); wob /= np.max(np.abs(wob))+1e-9
    ph = 2*np.pi*np.cumsum(f0*(1+.012*wob+.006*np.sin(2*np.pi*5.1*t)))/SR
    return unit(sum(a*np.sin(k*ph) for k, a in [(1, 1), (2, .55), (3, .28), (4, .12), (5, .05)])*(1+.18*np.sin(2*np.pi*23*t))), t
x, t = hum(2.6, 207.65); u = t/2.6
put('bee pass', 762, x*np.interp(t, [0, .25, .95, 1.35, 1.9, 2.6], [.0, .45, .85, 1, .45, 0]), -25, np.interp(u, [0, .35, .6, .8, 1], [-.6, -.3, .15, .6, .75]), 'bee crosses from the inside of the bend to the right')
x, t = hum(1.7, 207.65); put('bee far', 926, x*np.sin(np.pi*t/1.7)**1.5, -33, np.interp(t/1.7, [0, 1], [.2, .6]), 'bee comes to look at him after the landing')
# the fall
put('crumble', 856, grains(.5, 120, 500, 2800, lambda u: .3+.7*u), -27, -.3, 'edge gives way, a few stones')
put('sit down', 863, thump(150, 340, .06), -24, -.3, 'slips and sits on the lip')
x = band(noise(2.05), 220, 1300); t = np.arange(len(x))/SR; H = [871, 879, 886, 895, 904, 912]
m = np.interp(t, [0, .25, 1.6, 2.05], [0, .75, .8, 0])
for h in H: d = t-(h-861)/30; m *= 1+.7*np.where(d > 0, np.exp(-np.clip(d, 0, None)/.09), 0)-.35*np.exp(-(d+.05)**2/.0012)
put('soil slide', 861, unit(x*m), -24.5, np.interp(t, [0, 1, 2.05], [-.25, .05, -.05]), 'earth sliding with him, swells after each terrace')
put('small stones', 863, grains(2.0, 26, 900, 3400, lambda u: 1-.5*u, .008), -25, .15, 'loose stones, uneven')
for k, h in enumerate(H): put('tumble', h, thump(150, 380, .05+.01*(k % 3)), -21.5+[0, -1.5, -.5, .5, -1, -2][k], [-.1, -.1, 0, 0, -.05, -.05][k], ['seated bump, terrace 1', 'seated bump, terrace 2', 'tips over, terrace 3', 'rolls on his back, terrace 4', 'sits up again, slide begins, terrace 5', 'slides over terrace 6'][k])
s = thump(150, 300, .09, .7); r = band(noise(.7), 700, 3000); s += .38*unit(r*env(len(r), .03, .16)); put('soft landing', 920, unit(s), -22, -.08, 'into flowers, on the lift of the note')
for k, h in enumerate([883, 890.5, 899]): put('letter stops', h, thump(420, 1100, .025, .15), -29, [-.35, -.3, -.2][k], 'a stone letter of the word comes to rest')
g = band(noise(.42), 900, 3600); u = np.arange(len(g))/SR; put('petals shaken off', 938, unit(g*np.sin(np.pi*u/.42)*(.55+.45*np.sin(2*np.pi*9*u))), -33, 0., 'he shakes his head')
# wind: opens at the edge, rises in the fall, thins out to far wind for the long silence between them
x = band(noise((F1-F0)/30+.1), 170, 750, 1); t = np.arange(len(x))/SR; f = F0+t*30
x = unit(x*(1+.35*np.sin(2*np.pi*.23*t+1)+.2*np.sin(2*np.pi*.61*t))); put('wind', F0, x*np.interp(f, [762, 800, 818, 850, 866, 900, 918, 935, 955, 1071], [.25, .3, .7, .55, .75, .95, .6, .42, .5, .45]), -21, .25*np.sin(2*np.pi*.11*t), 'starts just before the valley opens; far and even at the end')
# leave the voice alone: dip up to 4 dB while he sings; soften the top for a 1970 recording
v = json.load(open(os.path.join(ROOT, 'voice_curve.json')))['db']; tt = F0/30+np.arange(N)/SR
vd = np.interp(tt, np.arange(len(v))/100, np.where(np.array(v, float) > -12, 1., 0.)); k = int(.12*SR); vd = np.convolve(vd, np.ones(k)/k, 'same')
out *= db(-4*vd)[:, None]
sos = butter(2, 150, 'highpass', fs=SR, output='sos'), butter(2, 4200, 'lowpass', fs=SR, output='sos')
for s in sos: out = sosfilt(s, out, axis=0)
e = np.ones(N); q = int(.02*SR); e[:q] = np.linspace(0, 1, q); e[-q:] = np.linspace(1, 0, q); out *= e[:, None]
mix = song+out; peak = np.max(np.abs(mix)); g = min(1, .985/peak); mix *= g
def save(name, x):
    f = wave.open(os.path.join(ROOT, 'sfx', name), 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1)*32767).round().astype('<i2').tobytes()); f.close()
save('seq1_sfx.wav', out); save('seq1_mix.wav', mix)
with open(os.path.join(ROOT, 'sfx_cues.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    c = csv.writer(f); c.writerow(['cut_time', 'frame', 'sound', 'gain_db', 'pan', 'note', 'sequence', 'file']); [c.writerow(r+['seq1', 'sfx/seq1_sfx.wav']) for r in sorted(cues, key=lambda r: float(r[1]))]
open(os.path.join(ROOT, 'sfx', 'SOURCES.md'), 'w').write('seq1_sfx.wav: every sound is generated by scripts/sfx_seq1.py (filtered noise, sine hum). No recordings used.\n')
L = lambda x: 20*np.log10(np.sqrt(np.mean(x**2))+1e-9); P = lambda x: 20*np.log10(np.max(np.abs(x))+1e-9)
print(f'SR {SR} | song rms {L(song):.1f} peak {P(song):.1f} | sfx rms {L(out):.1f} peak {P(out):.1f} | mix peak {P(mix):.2f}, gain {20*np.log10(g):.2f} dB, clipped {int(np.sum(np.abs(mix)>=.999))}')
for n, a, b in [('bend', 762, 811), ('breath/skid', 811, 820), ('edge', 820, 853), ('fall', 856, 918), ('landing', 918, 935), ('breath', 941, 949), ('aa', 953, 1062)]:
    i, j = [round((q-F0)/30*SR) for q in (a, b)]; print(f'{n:12s} song rms {L(song[i:j]):6.1f}  sfx rms {L(out[i:j]):6.1f}  sfx peak {P(out[i:j]):6.1f}  gap {L(song[i:j])-L(out[i:j]):.1f} dB')
