# reg.py <folder> <frame a> <frame b> ...: size change and shift between neighbouring frames
import sys,numpy as np;from PIL import Image,ImageFilter
d=sys.argv[1];W,H=180,320
def g(i):return Image.open(f'out/{d}/f{i:04d}.jpg').convert('L').resize((W,H)).filter(ImageFilter.GaussianBlur(1.5))
def fit(a,b):
    B=np.asarray(b,float)[40:-40,25:-25];B=B-B.mean();best=(-9,)
    def sc(s,x,y):
        A=np.asarray(a.transform((W,H),Image.AFFINE,(1/s,0,W/2-(W/2+x)/s,0,1/s,H/2-(H/2+y)/s),Image.BILINEAR),float)[40:-40,25:-25];A=A-A.mean();return (A*B).sum()/np.sqrt((A*A).sum()*(B*B).sum()+1e-9)
    c=[1.,0.,0.];st=[.04,4.,4.];v=sc(*c)
    for _ in range(9):
        for _ in range(6):
            ch=False
            for k in range(3):
                for sg in(-1,1):
                    q=c[:];q[k]+=sg*st[k];w=sc(*q)
                    if w>v:c,v,ch=q,w,True
            if not ch:break
        st=[x/2 for x in st]
    return c,v
for i in range(int(sys.argv[2]),int(sys.argv[3])):
    c,v=fit(g(i),g(i+1));print(i,'size x%.4f shift %.2f %.2f match %.3f'%(*c,v))
