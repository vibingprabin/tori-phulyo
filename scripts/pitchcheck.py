import numpy as np,librosa
v,sr=librosa.load('song/work/voc16.wav',sr=16000); s,i,j,e=16.742,53.986,76.115,97.54
x=np.concatenate([v[int(s*sr):int(i*sr)],v[int(j*sr):int(e*sr)]])
def track(a,b):
    f,vf,p=librosa.pyin(x[int(a*sr):int(b*sr)],fmin=100,fmax=450,sr=sr,frame_length=1024,hop_length=320); m=librosa.hz_to_midi(f); return m
def show(n,a,b,step=.2):
    m=track(a,b); k=int(step*50); o=[]
    for t in range(0,len(m)-k+1,k):
        z=m[t:t+k]; z=z[~np.isnan(z)]; o.append(librosa.midi_to_note(np.median(z),unicode=False) if len(z)>k/3 else '-')
    print(f'{n:9s}{a:6.2f}',' '.join(o)); return m
a=show('phulyo',1.1,5.1); b=show('palki',19.0,22.84); L=min(len(a),len(b)); d=a[:L]-b[:L]; print('  phulyo vs palki: median |diff| semitones',round(float(np.nanmedian(abs(d))),2),'within 1:',round(float(np.nanmean(abs(d)<1)),2))
a=show('aljher',10.76,14.0); b=show('jharera',28.42,31.7); L=min(len(a),len(b)); d=a[:L]-b[:L]; print('  aljher vs jharera: median |diff|',round(float(np.nanmedian(abs(d))),2),'within 1:',round(float(np.nanmean(abs(d)<1)),2))
show('aa1',14.06,18.0); show('aa2',31.76,35.8); show('siuridinchhu',50.45,52.6); show('chulthima1',52.61,54.5); show('chulthima2',54.79,57.3)
