import librosa,numpy as np,json,soundfile as sf
S='sep/htdemucs/full/';sr=22050;z=np.load('on.npz');F=float(z['F']);al,lo=z['al'],z['lo']
t,b=librosa.beat.beat_track(onset_envelope=al,sr=sr,hop_length=220,units='time',start_bpm=128,tightness=400,trim=False)
b=b[b>4.6];i=np.arange(len(b));p,c=np.polyfit(i,b,1);r=b-p*i-c;print('beats',len(b),b[:9].round(2),'period',p,'drift ms',1000*abs(r).max(),'gap min/max',np.diff(b).min(),np.diff(b).max())
pk=lambda x,q:x[max(0,int((q-.05)*F)):int((q+.05)*F)+1].max()
for nm,x in(('low',lo),('all',al)):print(nm,[round(float(np.mean([pk(x,b[k]) for k in range(j,len(b)-1,4)])),3) for j in range(4)])
W=json.load(open('words.json'));print('line starts in beats',[round(float(np.interp(w['t'][0][0],b,i)),2) for w in W])
T0=4.35                                   # film starts just before the first chord; nothing but silence is cut
y,s=sf.read('full.wav');e=20*np.log10(np.abs(y).max(1)+1e-6);a=np.argmax(e>-40)/s;print('first sound >-40dB at',a,'last',(len(e)-np.argmax(e[::-1]>-40))/s)
q=abs(y[:int(5*s)]).max(1);print('peaks per .25 s',[round(float(20*np.log10(q[int(k*.25*s):int((k+1)*.25*s)].max()+1e-6))) for k in range(20)])
v=librosa.load(S+'vocals.wav',sr=sr)[0];o=librosa.load(S+'other.wav',sr=sr)[0]
def lev(x):
    m=librosa.feature.rms(y=x,frame_length=1024,hop_length=220)[0];return m/np.percentile(m,99)
f0,vo,pr=librosa.pyin(v,sr=sr,fmin=90,fmax=700,frame_length=1536,hop_length=441);f0=librosa.hz_to_midi(f0)
np.savez('curves.npz',voice=lev(v),band=lev(o),f0=f0,pr=pr)
for w in W:
    a,c=w['t'][0][0],w['t'][-1][1];g=f0[int(a*50):int(c*50)];g=g[~np.isnan(g)];print('line',w['line'],round(a,1),'median %.1f max %.1f'%(np.median(g),np.percentile(g,98)))
for a,c in((13.2,14.7),(20.5,24.4),(37.5,41.3),(99.8,103.4),(116.7,120.4),(166.8,170.4),(183.6,187.7)):
    print('held',a,[('--' if np.isnan(x) else int(round(x))) for x in f0[int(a*50):int(c*50):8]])
json.dump(dict(beats=[float(x) for x in b],r=[float(x) for x in r]),open('beats_full.json','w'))
