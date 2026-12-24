# Sudden changes between neighbouring frames. From film/: ../.venv/Scripts/python tools/pops.py <folder in out/> <from>   (seq1_v2 supplies <from>-1070)
import sys
import numpy as np
from PIL import Image
d,a=sys.argv[1],int(sys.argv[2])
D=[];p=None
for f in range(1760):
    n=f'out/seq1_v2/f{f:04d}.png' if a<=f<=1070 else f'out/{d}/f{f:04d}.png'
    x=np.asarray(Image.open(n).convert('RGB').resize((68,120),Image.BOX),float)
    if p is not None: D.append((f,np.abs(x-p).mean(2)))
    p=x
m=[e.mean() for _,e in D]
for i in range(3,len(D)-3):
    nb=np.median(m[i-3:i]+m[i+1:i+4]);pc=np.maximum(D[i-1][1],D[i+1][1]);c=((D[i][1]>45)&(D[i][1]>3*pc+10)).sum()
    if m[i]>1.5*nb+1.2 or(c>300 and m[i]>1.3*nb): print(D[i][0],'%.1f near %.1f cells %d'%(m[i],nb,c))
