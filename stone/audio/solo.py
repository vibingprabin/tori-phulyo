# bar line, similarity of possible loop joins, melody of the guitar solo
import librosa,numpy as np,json
B=np.array(json.load(open('beats_full.json')));S='sep/htdemucs/full/';sr=22050
dr=librosa.load(S+'drums.wav',sr=sr)[0];X=np.abs(librosa.stft(dr,hop_length=256));f=librosa.fft_frequencies(sr=sr)
fl=lambda a,c:np.maximum(0,np.diff(np.log1p(X[(f>=a)&(f<c)]).mean(0),prepend=0));lo,mi=fl(30,110),fl(1500,6000)
pk=lambda x,t:x[max(0,int((t-.06)*sr/256)):int((t+.06)*sr/256)+1].max()
for a,b in((312,368),(432,500)):
    print(a,'kick',[round(float(np.mean([pk(lo,B[i]) for i in range(a,b) if i%4==k])),2) for k in range(4)],'snare',[round(float(np.mean([pk(mi,B[i]) for i in range(a,b) if i%4==k])),2) for k in range(4)])
y=librosa.load('full.wav',sr=sr)[0];C=librosa.feature.chroma_cqt(y=y,sr=sr,hop_length=512);N='C C# D D# E F F# G G# A A# B'.split()
ch=lambda i:N[int(C[:,int(B[i]*sr/512):int(B[i+4]*sr/512)].mean(1).argmax())]
ba=librosa.load(S+'bass.wav',sr=sr)[0]
def bn(i):
    s=ba[int(B[i]*sr):int(B[i+4]*sr)];p=librosa.yin(s,fmin=35,fmax=200,sr=sr);return librosa.midi_to_note(int(round(np.median(librosa.hz_to_midi(p)))),unicode=False)
for k in range(4):print('phase',k,'bass bars 304..370:',' '.join(bn(i) for i in range(304+k,370,4)))
print('chorus bars',' '.join(bn(i) for i in range(432,500,4)))
print('beats',{i:round(float(B[i]),2) for i in range(304,376,4)});print({i:round(float(B[i]),2) for i in range(376,504,4)})
g=librosa.load(S+'other.wav',sr=sr)[0];s=g[int(174*sr):int(210*sr)];p,v,pr=librosa.pyin(s,fmin=110,fmax=2000,sr=sr,hop_length=512)
m=librosa.hz_to_midi(p);t=174+np.arange(len(m))*512/sr
for a in range(174,210,2):
    q=m[(t>=a)&(t<a+2)];print(a,' '.join('--' if np.isnan(x) else str(int(round(x))) for x in q[::6]))
np.save('solo_pitch.npy',np.stack([t,m,pr]))
