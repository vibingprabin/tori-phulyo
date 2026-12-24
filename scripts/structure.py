import numpy as np, librosa, json, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
b='song/work/sep/htdemucs/song/'
v,sr=librosa.load(b+'vocals.wav',sr=16000); m,_=librosa.load(b+'no_vocals.wav',sr=22050)
h=160; r=librosa.feature.rms(y=v,frame_length=640,hop_length=h)[0]; db=20*np.log10(r+1e-6); db-=np.percentile(db,99)
on=db>-24; seg=[]; s=None
for i,x in enumerate(np.append(on,False)):
    if x and s is None: s=i
    if not x and s is not None: seg.append([s/100,i/100]); s=None
mg=[]
for a,c in seg:
    if mg and a-mg[-1][1]<0.35: mg[-1][1]=c
    else: mg.append([a,c])
mg=[x for x in mg if x[1]-x[0]>.25]; json.dump(mg,open('song/work/vocal_segments.json','w'))
print('vocal phrases:'); print('  '.join(f'{a:.1f}-{c:.1f}' for a,c in mg))
oe=librosa.onset.onset_strength(y=m,sr=22050); 
for sb in (90,120): 
    t,bt=librosa.beat.beat_track(onset_envelope=oe,sr=22050,start_bpm=sb); bt=librosa.frames_to_time(bt,sr=22050); print('start',sb,'tempo',t,'beats',len(bt),'interval sd',np.diff(bt).std().round(3)); 
np.savetxt('song/work/beats.txt',bt,fmt='%.3f')
f,ax=plt.subplots(5,1,figsize=(18,15)); C=librosa.amplitude_to_db(np.abs(librosa.cqt(v,sr=16000,hop_length=320,fmin=librosa.note_to_hz('C2'),n_bins=60)),ref=np.max)
for k in range(5):
    a,c=k*45,(k+1)*45; ax[k].imshow(C[:,a*50:c*50],origin='lower',aspect='auto',extent=[a,min(c,C.shape[1]/50),0,60],vmin=-45,cmap='magma'); ax[k].set_xticks(range(a,c,3))
plt.tight_layout(); plt.savefig('song/work/vocals.png',dpi=65)
