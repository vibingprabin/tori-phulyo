# Film time: beats 0-37 = song beats 74-111, beats 37-108 = song beats 503-574. Loops 108 -> 0.
import json,numpy as np,soundfile as sf,librosa
P=json.load(open('phrases.json'));per,off=P['period'],P['offset'];g=lambda i:off+per*i
y,sr=sf.read('full.wav');s=lambda t:int(round(t*sr))
L1,L2=37*per,71*per;pre=.13*per            # both joins sit just before the beat, where nobody sings
x=int(.018*sr);w=np.sin(np.linspace(0,np.pi/2,x))[:,None]
def join(a,b):return np.concatenate([a[:-x],a[-x:]*w[::-1]+b[:x]*w,b[x:]])
A=y[s(g(74)-pre)-x//2:s(g(111)-pre)+x//2];B=y[s(g(503)-pre)-x//2:s(g(574)-pre)+x//2]
M=join(A,B);M=np.concatenate([M[-x:]*w[::-1]+M[:x]*w,M[x:-x]])   # crossfade of the loop point
M=np.roll(M,-int(round(pre*sr)),0)                                 # beat 0 on sample 0
n=int(round(108*per*sr));print('len',len(M)/sr,'want',n/sr,'diff samples',len(M)-n)
sf.write('cut.wav',M,sr);sf.write('loop_test.wav',np.concatenate([M[-6*sr:],M[:6*sr]]),sr)
m=M.mean(1);S=np.abs(librosa.stft(np.concatenate([m]*3).astype(np.float32),n_fft=2048,hop_length=441))
S=S[:,round(len(m)/441):2*round(len(m)/441)];f=librosa.fft_frequencies(sr=sr,n_fft=2048);o={}
for k,(a,b) in dict(low=(30,120),mid=(300,2500),high=(4000,12000)).items():
    e=S[(f>=a)&(f<b)].mean(0);fl=np.maximum(0,np.log1p(e)-np.log1p(np.roll(e,3)));n=lambda v:np.clip(v/np.percentile(v,98),0,1)
    o[k]=[round(float(q),3) for q in n(e)];o[k+'Hit']=[round(float(q),3) for q in n(fl)]
json.dump(dict(rate=100,period=per,beats=108,**o),open('motion.json','w'))
# precise starts of sung fragments in film beats
import torchaudio
lab=torchaudio.pipelines.MMS_FA.get_labels(star=None)
for nm,t0,a,b,b0 in(('a',28,32.9,46.4,74),('b',186,208.7,239,466)):
    p=np.load(nm+'.em.npy').argmax(-1);last=-1;r=[]
    for i,c in enumerate(p):
        t=t0+i*.02
        if c!=last and lab[c]!='-' and a<=t<=b:r.append(f'{lab[c]}{(t-off)/per-b0:.1f}')
        last=c
    print(nm,' '.join(r))
