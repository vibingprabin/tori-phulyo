import sys, json, numpy as np, librosa
wav,out=sys.argv[1:3]
y,sr=librosa.load(wav,sr=22050)
tempo,b=librosa.beat.beat_track(y=y,sr=sr)
on=librosa.onset.onset_detect(y=y,sr=sr,units='time')
rms=librosa.feature.rms(y=y,hop_length=512)[0]; t=librosa.times_like(rms,sr=sr,hop_length=512)
db=librosa.amplitude_to_db(rms,ref=np.max)
json.dump(dict(tempo=float(np.atleast_1d(tempo)[0]),beats=[round(float(x),2) for x in librosa.frames_to_time(b,sr=sr)],
 onsets=[round(float(x),2) for x in on],
 loudness_db_per_half_second=[[i/2,round(float(db[(t>=i/2)&(t<i/2+.5)].mean()),1)] for i in range(int(t[-1]*2))]),open(out,'w'))
print(out,'tempo',tempo,'beats',len(b),'onsets',len(on))
