import numpy as np,librosa,csv
s,i,j,e=16.742,53.986,76.115,97.54
m,sr=librosa.load('song/work/sep/htdemucs/song/no_vocals.wav',sr=22050); x=np.concatenate([m[int(s*sr):int(i*sr)],m[int(j*sr):int(e*sr)]])
r=librosa.feature.rms(y=x,hop_length=512)[0]; t=librosa.times_like(r,sr=sr,hop_length=512); db=20*np.log10(r+1e-6); ref=np.median(db)
print('band loudness vs its median, per 0.25 s'); print(' '.join(f'{a:.2f}:{db[(t>=a)&(t<a+.25)].mean()-ref:+.0f}' for a in np.arange(35,39.5,.25)))
o=librosa.onset.onset_strength(y=x,sr=sr); on=librosa.onset.onset_detect(onset_envelope=o,sr=sr); tt=librosa.frames_to_time(on,sr=sr); k=[(round(float(a),2),round(float(o[b]/np.median(o[on])),1)) for a,b in zip(tt,on) if 35.4<a<39.2]; print('note starts (time, strength):',k)
f,v,p=librosa.pyin(x[int(35.5*sr):int(39*sr)],fmin=160,fmax=1400,sr=sr,frame_length=2048,hop_length=512); q=[librosa.hz_to_note(z,unicode=False) if z>0 else '-' for z in np.nan_to_num(f)]; print('lead line guess every ~0.12 s:',' '.join(q[::5]))
