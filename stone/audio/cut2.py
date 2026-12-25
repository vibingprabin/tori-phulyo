# v2: ONE unbroken stretch of the song, beats 344 -> 488 (144 beats). Only the loop point is a join: voice let go in a natural fade with a tail,
# band crossfaded over almost a beat, on the bar line, where both sides play the same chord.
import json,numpy as np,soundfile as sf
from scipy.signal import fftconvolve
B=np.array(json.load(open('beats_full.json')));g=lambda i:float(np.interp(i,np.arange(len(B)),B));S='sep/htdemucs/full/'
y,sr=sf.read('full.wav');v,_=sf.read(S+'vocals.wav');n=min(len(y),len(v));y,v=y[:n],v[:n];s=lambda x:int(round(x*sr));t=np.arange(n)/sr
a,d=g(344),g(488);k=np.clip((t-270.42)/.24,0,1);fade=.5+.5*np.cos(np.pi*k)          # voice fades between the title word and the next line
band=y-v;dry=v*fade[:,None]
r=np.random.default_rng(1);m=s(1.6);ir=r.standard_normal((m,2))*np.exp(-np.arange(m)/sr*4.2)[:,None];ir=np.apply_along_axis(lambda q:np.convolve(q,np.ones(12)/12,'same'),0,ir);ir/=np.sqrt((ir**2).sum(0))
p,q=s(269.2),s(270.66);wet=np.stack([fftconvolve(dry[p:q,c],ir[:,c]) for c in(0,1)],1)*.16;w=np.zeros_like(y);w[p:p+len(wet)]=wet*np.clip((np.arange(len(wet))/sr-1.0)/.4,0,1)[:,None]
x=s(.42);pre=s(.46)                                                                       # crossfade ends just before the downbeat
full=band+dry+w;N=s(d-a);M=full[s(a):s(a)+N].copy();ramp=np.sin(np.linspace(0,np.pi/2,x))[:,None]
i0=N-pre;lead=y[s(a)-pre:s(a)-pre+x];M[i0:i0+x]=M[i0:i0+x]*ramp[::-1]+lead*ramp;M[i0+x:]=y[s(a)-pre+x:s(a)-pre+x+N-i0-x]
tail=w[s(a)+N:s(a)+N+s(1.2)];M[:len(tail)]+=tail
F=round(N/sr*30);L=s(F/30);M=M[:L] if N>=L else np.pad(M,((0,L-N),(0,0)),mode='edge');print('length %.3f s, %d frames'%(L/sr,F))
pk=abs(M).max();M/=max(1,pk/.985);sf.write('cut_v2.wav',M,sr);sf.write('loop_v2.wav',np.concatenate([M[-10*sr:],M[:10*sr]]),sr)
# how unusual is each join compared with ordinary beats? (change of spectrum over the join, percentile)
def jump(z,c):
    f=lambda u:np.log1p(np.abs(np.fft.rfft(z[u:u+4096].mean(1)*np.hanning(4096)))[:900]*4);A=np.mean([f(c-4096*j-4096) for j in range(3)],0);C=np.mean([f(c+4096*j) for j in range(3)],0);return float(np.abs(A-C).mean())
old,_=sf.read('cut.wav');T=np.concatenate([M]*2);To=np.concatenate([old]*2)
ref=sorted(jump(T,s(g(344+i)-a)) for i in range(2,142))
pc=lambda q:round(100*np.searchsorted(ref,q)/len(ref));print('old middle cut',pc(jump(To,s(g(406.1)-a))),'old loop',pc(jump(To,len(old))),'| new loop',pc(max(jump(T,len(M)-pre+z) for z in(0,x//2,x,pre))),'(percentile among ordinary beats)')
