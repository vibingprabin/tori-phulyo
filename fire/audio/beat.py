import librosa,numpy as np,json
y,sr=librosa.load('full.wav',sr=22050,mono=True)
o=librosa.onset.onset_strength(y=y,sr=sr,aggregate=np.median)
t,b=librosa.beat.beat_track(onset_envelope=o,sr=sr,units='time',start_bpm=145,tightness=200)
print('dur',len(y)/sr,'tempo',t,'n',len(b),'first',b[:6].round(2))
d=np.diff(b);print('beat med',np.median(d),'min',d.min(),'max',d.max())
r=librosa.feature.rms(y=y,hop_length=512)[0];tt=librosa.times_like(r,sr=sr,hop_length=512);db=librosa.amplitude_to_db(r,ref=np.max)
for s in range(0,int(tt[-1]),8):print(s,' '.join('%3d'%db[(tt>=s+k)&(tt<s+k+1)].mean() for k in range(8) if ((tt>=s+k)&(tt<s+k+1)).any()))
json.dump([float(x) for x in b],open('beats_full.json','w'))
