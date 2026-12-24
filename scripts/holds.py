import numpy as np,librosa,csv,json
v,sr=librosa.load('song/work/voc16.wav',sr=16000); s,i,j,e=16.742,53.986,76.115,97.54
x=np.concatenate([v[int(s*sr):int(i*sr)],v[int(j*sr):int(e*sr)]]); H=160
r=librosa.feature.rms(y=x,frame_length=640,hop_length=H)[0]; db=20*np.log10(r+1e-6); db-=np.percentile(db,99)
f=librosa.yin(x,fmin=90,fmax=500,sr=sr,frame_length=1024,hop_length=H); n=min(len(f),len(db)); m=librosa.hz_to_midi(f[:n]); db=db[:n]; on=db>-22; m[~on]=np.nan
from scipy.ndimage import median_filter
q=median_filter(np.nan_to_num(m,nan=0),15); R=list(csv.DictReader(open('song/cut_words.csv',encoding='utf-8-sig')))
json.dump(dict(fps=100,midi=[None if a<1 else round(float(a),2) for a in q],db=[round(float(a),1) for a in db]),open('song/voice_curve.json','w'))
print('silences >0.25s:'); g=np.where(~on)[0]; sp=np.split(g,np.where(np.diff(g)>1)[0]+1); print('  '.join(f'{a[0]/100:.2f}-{a[-1]/100:.2f}' for a in sp if len(a)>25))
for k,w in enumerate(R):
    a=float(w['cut_start']); b=float(R[k+1]['cut_start']) if k+1<len(R) else n/100
    if b-a<1.4: continue
    A,Bb=int(a*100),min(n,int(b*100)); o=np.where(on[A:Bb])[0]
    t=A; steps=[]; 
    while t<Bb-12:                                   # steady notes: pitch stays within 0.6 semitone for >=0.18 s
        if q[t]<1: t+=1; continue
        u=t
        while u<Bb and q[u]>1 and abs(q[u]-np.median(q[t:u+1]))<.6: u+=1
        if u-t>=18: steps.append(f"{t/100:.2f}-{u/100:.2f} {librosa.midi_to_note(np.median(q[t:u]))}")
        t=max(u,t+1)
    print(w['word'],f'{a:.2f}->{b:.2f} | voice ends {(A+o[-1])/100:.2f} | loudest {(A+int(np.argmax(db[A:Bb])))/100:.2f} |',', '.join(steps))
