import numpy as np,librosa,soundfile as sf,json
SR=44100;L=lambda p:librosa.load(p,sr=SR,mono=False)[0]
mix=L('audio/cut.wav');N=mix.shape[1];off=int(4.2*SR);voc=1.16*L('audio/sep/htdemucs/full/vocals.wav')[:,off:off+N];voc=np.pad(voc,((0,0),(0,N-voc.shape[1])));band=mix-voc
J=[(19.10,36.04),(42.05,49.51),(89.84,116.15),(156.97,166.32)]
def env(x,a,b):
    m=x.mean(0)[int(a*SR):int(b*SR)];s=librosa.onset.onset_strength(y=m,sr=SR,hop_length=88,n_fft=1024,center=True);return s-s.mean()
out=[]
for a,b in J: # line the strokes up to a few milliseconds
    e=env(band,a-2.2,a+2.2);best=max((float(np.dot(e,env(band,b-2.2+d,b+2.2+d)[:len(e)])/(np.linalg.norm(e)*np.linalg.norm(env(band,b-2.2+d,b+2.2+d)))),d) for d in np.arange(-.04,.041,.002));out.append((a,round(b+best[1],4)));print('%.2f -> %.2f shift %+.3f match %.2f'%(a,b,best[1],best[0]))
J=out;segs=[];s=0.
for a,b in J:segs.append((s,a));s=b
segs.append((s,N/SR));T=sum(b-a for a,b in segs);O=np.zeros((2,int(T*SR)+SR));t=0.;pre=.018
def lay(src,a,b,t,fi,fo):   # old time a..b placed at new time t, with fades
    i,j=int(a*SR),min(N,int(b*SR));x=src[:,i:j].copy();n=x.shape[1]
    if fi:k=int(fi*SR);x[:,:k]*=np.sin(np.linspace(0,np.pi/2,k))
    if fo:k=int(fo*SR);x[:,-k:]*=np.cos(np.linspace(0,np.pi/2,k))
    p=int(t*SR);O[:,p:p+n]+=x
VO=[.83,.0,.10,.11];VI=[-1.3,0,-.02,.06]                       # voice: how long it may ring past the band's change; when it may start before it
for i,(a,b) in enumerate(segs):
    f=.05;A=a-(pre+f/2 if i else 0);E=b-(pre-f/2) if i<len(segs)-1 else b
    lay(band,A,E,t-(a-A),f if i else 0,f if i<len(segs)-1 else 0)
    vi=VI[i-1] if i else 0;ve=b+VO[i] if i<len(segs)-1 else b;lay(voc,a-vi,ve,t-vi,.04 if i else 0,.06 if i<len(segs)-1 else 0);t+=b-a
O=O[:,:int(T*SR)];r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);t=0
for i,(a,b) in enumerate(segs[:-1]):t+=b-a;p=int(t*SR);print('join at %d:%05.2f level before/after %.1f / %.1f dB'%(t//60,t%60,r(O[:,p-SR:p]),r(O[:,p:p+SR])),'biggest step %.3f (usual %.3f)'%(np.abs(np.diff(O[:,p-3000:p+3000])).max(),np.abs(np.diff(O[:,p-9*SR:p-SR])).max()))
sf.write('audio/cut2.wav',O.T,SR,subtype='PCM_16');json.dump({'segs':segs,'dur':T},open('audio/cuts.json','w'));print('length %.2f s, peak %.2f'%(T,np.abs(O).max()),segs)
