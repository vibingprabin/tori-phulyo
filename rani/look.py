# look.py <folder> <from> <to>: smoothness, dark, flat and frozen frames
import sys,numpy as np;from PIL import Image
d,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
F=[np.asarray(Image.open(f'out/{d}/f{i:04d}.jpg').convert('RGB').resize((90,160)),dtype=float) for i in range(a,b+1)]
D=np.array([abs(F[i+1]-F[i]).mean() for i in range(len(F)-1)]);m=np.array([f.mean() for f in F]);s=np.array([f.std() for f in F])
o=sorted(np.argsort(-D)[:14]);print('largest steps',[(int(i+1+a),round(float(D[i]),1)) for i in o],'median',round(float(np.median(D)),2))
print('darkest',int(m.argmin())+a,round(float(m.min()),1),'flattest',int(s.argmin())+a,round(float(s.min()),1),'frozen',int((D<.05).sum()))
