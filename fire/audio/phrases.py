# When the voice starts and stops, in seconds of the full song and in beats. No text is used.
import numpy as np,soundfile as sf,json
B=np.array(json.load(open('beats_full.json')))
i=np.arange(len(B));m=(B>30)&(B<265);per,off=np.polyfit(i[m],B[m],1);res=B[m]-(per*i[m]+off)
print(f'beat {per:.5f}s = {60/per:.2f} BPM, drift worst {abs(res).max()*1000:.0f} ms')
out={'period':per,'offset':off}
for n,t0 in(('a',28),('b',186)):
    v,sr=sf.read(n+'.16.wav');h=160;k=len(v)//h
    db=20*np.log10(np.sqrt((v[:k*h].reshape(k,h)**2).mean(1))+1e-6);db=np.convolve(db,np.ones(3)/3,'same')
    on=db>np.percentile(db,95)-22;seg=[];s=None
    for j,x in enumerate(on):
        if x and s is None:s=j
        if not x and s is not None:
            if seg and s-seg[-1][1]<6:seg[-1][1]=j
            elif j-s>5:seg.append([s,j])
            s=None
    seg=[[round(t0+a/100,2),round(t0+b/100,2)] for a,b in seg if b-a>5];out[n]=seg
    print(n,len(seg),'phrases');print(' '.join(f'{a}-{b}' for a,b in seg))
json.dump(out,open('phrases.json','w'))
