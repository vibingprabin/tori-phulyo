# where is beat one? drum weight on each of 4 beats, and similarity of possible splice points
import numpy as np,librosa,json
P=json.load(open('phrases.json'));per,off=P['period'],P['offset']
y,sr=librosa.load('full.wav',sr=22050);S=np.abs(librosa.stft(y,hop_length=256));f=librosa.fft_frequencies(sr=sr)
fl=lambda lo,hi:np.maximum(0,np.diff(np.log1p(S[(f>=lo)&(f<hi)]).mean(0),prepend=0))
low,mid=fl(30,120),fl(1500,6000);C=librosa.feature.chroma_cqt(y=y,sr=sr,hop_length=256)
pk=lambda x,t:x[max(0,int((t-.05)*sr/256)):int((t+.05)*sr/256)+1].max()
for a,b in((33,66),(200,225),(225,262)):
    i=np.arange(int(np.ceil((a-off)/per)),int((b-off)/per));t=off+per*i
    print(a,b,'low by beat%4',[round(float(np.mean([pk(low,x) for x in t[i%4==k]])),3) for k in range(4)],'mid',[round(float(np.mean([pk(mid,x) for x in t[i%4==k]])),3) for k in range(4)])
def chord(t):
    m=C[:,int(t*sr/256):int((t+per*4)*sr/256)].mean(1);return 'C C# D D# E F F# G G# A A# B'.split()[int(m.argmax())]
for nm,t in(('A',33.05),('B',206.45),('chorus',225.0)):
    i0=round((t-off)/per);print(nm,'beat',i0,'mod4',i0%4,'grid time',round(off+per*i0,3),'chords per bar',[chord(off+per*(i0+4*k)) for k in range(-1,10)])
