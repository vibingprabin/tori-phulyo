# motion.json for the unbroken cut (song beats 344-488), plus a close reading of the guitar in the wordless opening
import json,numpy as np,soundfile as sf,librosa,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
B=np.array(json.load(open('beats_full.json')));g=lambda i:float(np.interp(i,np.arange(len(B)),B));S='sep/htdemucs/full/';a,d=g(344),g(488)
M,sr=sf.read('cut_v2.wav');L=len(M)/sr;F=int(round(L*30));t=[g(344+i)-a for i in range(144)]+[L];bt=lambda T:round(float(np.interp(T,t,range(145))),2)
s=lambda x:int(round(x*sr));o={}
for nm,(lo,hi),src in(('voice',(100,8000),'vocals'),('kick',(30,110),'drums'),('snare',(1500,6000),'drums'),('bass',(30,300),'bass'),('guitar',(200,6000),'other')):
    q=sf.read(S+src+'.wav')[0][s(a):s(d)].mean(1);X=np.abs(librosa.stft(q.astype('f4'),n_fft=2048,hop_length=441));fr=librosa.fft_frequencies(sr=sr,n_fft=2048);E=X[(fr>=lo)&(fr<hi)].mean(0)
    if nm=='voice':E[int((270.6-a)*100):]=0
    h=np.maximum(0,np.log1p(E)-np.log1p(np.roll(E,3)));h[:3]=0;N=lambda z:[round(float(k),3) for k in np.clip(z/np.percentile(z,99),0,1)];o[nm]=N(E);o[nm+'Hit']=N(h)
def peaks(k,th,gap):
    x=np.array(o[k]);r=[]
    for i in range(1,len(x)-1):
        if x[i]>=th and x[i]==x[max(0,i-gap):i+gap+1].max() and (not r or i-r[-1]>=gap):r.append(i)
    return[bt(i/100) for i in r]
W=json.load(open('w_all.json'));cues=[[w,bt(p-a),bt(q-a)] for w,p,q,_ in W if a<p<270.6 and w in set('read day gone sat regret things blessed wronged dreams death wander house room patiently wait there stone'.split())]
kicks,snares=peaks('kickHit',.45,12),peaks('snareHit',.45,12)
# guitar notes 0-33 beats
y=sf.read(S+'other.wav')[0][s(a)-4410:s(210.6)].mean(1);y=librosa.resample(y.astype('f4'),orig_sr=sr,target_sr=22050);H=256
p,v,pr=librosa.pyin(y,fmin=80,fmax=2100,sr=22050,hop_length=H,frame_length=2048);m=librosa.hz_to_midi(p);tm=np.arange(len(m))*H/22050-.1
on=librosa.onset.onset_detect(y=y,sr=22050,hop_length=H,units='time',backtrack=False,delta=.05)-.1
print('onset beat : note after it');print(' '.join('%.2f:%s'%(bt(max(0,x)),(lambda q:'--' if np.isnan(q).all() else int(round(np.nanmedian(q))))(m[(tm>=x+.03)&(tm<x+.12)])) for x in on))
print('kicks 0-34',[k for k in kicks if k<34]);print('snares 0-34',[k for k in snares if k<34]);print('cues',cues);print('loud by beat',[round(float(np.mean(o['guitar'][int(t[i]*100):int(t[i+1]*100)])),2) for i in range(34)])
json.dump(dict(rate=100,beats=144,frames=F,t=[round(z,4) for z in t],cues=cues,kicks=kicks,snares=snares,**o),open('motion.json','w'));print(F)
C=librosa.amplitude_to_db(np.abs(librosa.cqt(y,sr=22050,hop_length=H,fmin=librosa.note_to_hz('C2'),n_bins=180,bins_per_octave=36)),ref=np.max);f,ax=plt.subplots(2,1,figsize=(20,13))
for k in(0,1):
    ax[k].imshow(C,origin='lower',aspect='auto',cmap='magma',vmin=-40,extent=[-.1,C.shape[1]*H/22050-.1,36,96]);ax[k].plot(tm,m,'c.',ms=2);x0,x1=t[17*k],t[17*k+17];ax[k].set_xlim(x0,x1);ax[k].set_xticks([t[i] for i in range(17*k,17*k+18)]);ax[k].set_xticklabels(range(17*k,17*k+18));ax[k].grid(axis='x',alpha=.5)
plt.tight_layout();plt.savefig('solo.png',dpi=60)
