import numpy as np,librosa
B=np.loadtxt('song/work/beats.txt'); n=lambda t: np.interp(t,B,np.arange(len(B)))
print('interval by region',[round(float(np.diff(B[(B>a)&(B<a+20)]).mean()),4) for a in range(10,200,20)])
for nm,a,b in [('chorus1-2',17.28,98.06),('chorus2-3',98.06,161.26),('paliyo1-2',66.46,77.5),('laharai1-2',129.52,140.65),('line T-M',17.28,35.2),('T-M v3',161.26,178.78),('aa last two',191.9,196.3),('loop',16.75,97.40),('splice',53.986,76.115)]: print(nm,round(b-a,2),'s beats',round(float(n(b)-n(a)),2))
m,_=librosa.load('song/work/sep/htdemucs/song/no_vocals.wav',sr=22050); O=librosa.onset.onset_strength(y=m,sr=22050,hop_length=256); fps=22050/256
# metre: accent strength autocorrelation in beats
b=np.array([O[int(t*fps)-3:int(t*fps)+4].max() for t in B[4:-4]]); b=(b-b.mean())/b.std(); print('accent autocorr',{k:round(float((b[:-k]*b[k:]).mean()),2) for k in range(2,17)})
C=librosa.feature.chroma_cqt(y=m,sr=22050,hop_length=512); f2=22050/512; X=np.array([C[:,int(B[i]*f2):int(B[i+1]*f2)].mean(1) for i in range(len(B)-1)]); X-=X.mean(0); X/=np.linalg.norm(X,axis=1,keepdims=True); print('harmony autocorr',{k:round(float((X[:-k]*X[k:]).sum(1).mean()),2) for k in range(2,25)})
i0=int(round(n(53.986))); print('splice scan (skip beats: match over 6 beats around)',sorted([(round(float(np.mean([X[i+d]@X[i+k+d] for d in range(-4,2)])),2),k,round(B[i],2),round(B[i+k],2)) for i in range(i0-3,i0+1) for k in range(37,43) if B[i+k]<77.35],reverse=True)[:8])
