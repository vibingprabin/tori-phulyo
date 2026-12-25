# fragments the model hears, with start time and beat position inside a 16-beat line
import numpy as np,json
from pathlib import Path
import torchaudio
lab=torchaudio.pipelines.MMS_FA.get_labels(star=None);P=json.load(open('phrases.json'))
per=P['period'];L0={'a':33.05,'b':206.45}
for n,t0,a,b in(('a',28,32.5,47),('b',186,205,240)):
    p=np.load(n+'.em.npy').argmax(-1);g=[];last=-1
    for i,c in enumerate(p):
        t=t0+i*.02
        if c!=last and lab[c]!='-' and a<=t<=b:
            if g and t-g[-1][2]<.17:g[-1][1]+=lab[c];g[-1][2]=t
            else:g.append([t,lab[c],t])
        last=c
    print(n);print('  '.join(f'{x[0]:.2f}({(x[0]-L0[n])/per:.1f}) {x[1][:7]}' for x in g))
