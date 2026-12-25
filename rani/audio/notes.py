# The tune of the instruments, note by note (film seconds of the uncut film), for the picture to play.
import numpy as np,librosa,json
SR=22050;L=lambda p:librosa.load(p,sr=SR,mono=True)[0];mix=L('audio/cut.wav');off=int(4.2*SR);v=1.16*L('audio/sep/htdemucs/full/vocals.wav')[off:off+len(mix)];v=np.pad(v,(0,len(mix)-len(v)));y=mix-v;H=256;out=[]
for a,b in[(0,4),(20,60),(115.5,128),(134,135.5),(181,183.8)]:
    s=y[int(a*SR):int(b*SR)];h=librosa.effects.harmonic(s,margin=2);C=np.abs(librosa.cqt(h,sr=SR,hop_length=H,fmin=librosa.note_to_hz('C4'),n_bins=48));on=librosa.onset.onset_detect(y=s,sr=SR,hop_length=H,units='frames',backtrack=False,delta=.06,wait=5);st=librosa.onset.onset_strength(y=s,sr=SR,hop_length=H)
    P=C.copy();P[:36]-=.35*C[12:];P=np.maximum(P,0)
    for i,o in enumerate(on):
        e=min(on[i+1] if i+1<len(on) else P.shape[1],o+18);seg=P[:,o+1:max(o+3,e)].mean(1);k=int(seg.argmax());out.append(dict(t=round(a+o*H/SR,3),p=60+k,s=round(float(st[o]),2),c=round(float(seg[k]/(seg.sum()+1e-9)),2)))
json.dump(out,open('audio/notes.json','w'));B=json.load(open('audio/motion.json'))['beats']
for a,b in[(47.5,60),(116,127.6)]:
    q=[n for n in out if a<=n['t']<b];print(a,b,len(q));print(' '.join('%.2f:%d%s'%(n['t'],n['p'],'*' if n['s']>3 else '') for n in q))
