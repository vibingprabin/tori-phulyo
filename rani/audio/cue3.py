import numpy as np,librosa,json
SR=22050;H=256;off=int(4.2*SR);n=len(librosa.load('audio/cut.wav',sr=SR)[0]);D='audio/sep/htdemucs/full/';l=lambda k:np.pad((x:=librosa.load(D+k+'.wav',sr=SR)[0][off:off+n]),(0,n-len(x)))
b=l('other')+l('drums')+l('bass');v=l('vocals');S=np.abs(librosa.stft(b,n_fft=1024,hop_length=H))**2;M=librosa.feature.melspectrogram(S=S,sr=SR,n_mels=36,fmin=45,fmax=11000);A=10*np.log10(M+1e-6);A=np.maximum(A,A.max()-75);f=lambda t:int(round(t*SR/H))
# timbre shape in time: each band against its own average over the 3 s around it (loudness of the passage does not matter)
from scipy.ndimage import uniform_filter1d;Z=A-uniform_filter1d(A,f(3),axis=1);Z/=Z.std(1,keepdims=True)
a,e=4.72,5.22;T=Z[:,f(a):f(e)];m=T.shape[1];R=np.array([(Z[:,i:i+m]*T).sum()/(np.linalg.norm(Z[:,i:i+m])*np.linalg.norm(T)+1e-9) for i in range(Z.shape[1]-m)])
hi=A[27:].mean(0);hz=(hi-uniform_filter1d(hi,f(3)))/hi.std();ve=uniform_filter1d(v**2,int(.12*SR))**.5
Sg=json.load(open('audio/cuts.json'))['segs']
def new(o):
    s=0
    for p,q in Sg:
        if o<p:return None
        if o<q:return s+o-p
        s+=q-p
g=R.copy();out=[]
while len(out)<44:
    i=int(g.argmax());out.append((R[i],i));g[max(0,i-f(.45)):i+f(.45)]=-1
print('usual: median %.2f 95%% %.2f 99%% %.2f'%(np.median(R),np.percentile(R,95),np.percentile(R,99)))
W=json.load(open('audio/words.json'));ends=[w[1]-4.2 for x in W for w in x['t']];last=[x['t'][-1][1]-4.2 for x in W]
for s,i in sorted(out,key=lambda q:q[1]):
    t=i*H/SR+.11;k=f(t);nt=new(t);q=min([t-x for x in ends if x<t+.15] or [99]);vq=ve[int((t+.0)*SR):int((t+.3)*SR)].mean()
    print('%s match %.2f old %6.2f new %s bright %+.1f voice %.3f since word end %.1f'%('**' if s>.45 else '  ',s,t,'  cut  ' if nt is None else '%d:%05.2f'%(nt//60,nt%60),hz[k:k+f(.2)].max(),vq,q))
