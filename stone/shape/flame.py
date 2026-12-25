# The sculpture, and how it becomes a boulder: 33 meshes, k=0 flame .. k=1 stone. Unit size: about 1 high, standing on y=0.
import numpy as np,json;from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
def bez(p,n=26):
    t=np.linspace(0,1,n)[:,None];p=np.array(p,float);return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t**2*p[2]+t**3*p[3]
# five tongues: root, two handles, tip, root radius, twist out of the plane
TG=[([-.17,.24],[-.50,.26],[-.52,.50],[-.43,.73],.135,.06),
    ([-.13,.36],[-.44,.60],[-.40,.86],[-.52,1.10],.175,-.07),
    ([.02,.38],[-.06,.74],[.10,.90],[-.13,1.24],.19,.05),
    ([.15,.30],[.40,.50],[.24,.72],[.33,.98],.155,-.06),
    ([.20,.20],[.50,.18],[.44,.42],[.56,.62],.12,.06)]
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def sdf(X,Y,Z,k):
    e=k*k*(3-2*k);fz=.50+.5*e                                  # the flame is flat, the stone is round
    z=Z/fz;cy=.30+.10*e;r=np.sqrt((X/1.18*(1+.18*e))**2+((Y-cy)/(.86+.14*e))**2+z**2);d=(r-(.300+.10*e))*.9
    for a,b,c,t,w,tw in TG:
        P=bez([a,b,c,t]);R=np.array([0,cy]);L=1-e                 # the tongues draw back into the body along their own curve
        m=max(2,int(round(2+24*L)));P=P[:m];n=len(P);q=np.linspace(0,1,n)
        if L<.02:continue
        dt=np.full(X.shape,9.)
        for i in range(n-1):
            p0,p1=P[i],P[i+1];z0,z1=tw*q[i]**1.5*1.6,tw*q[i+1]**1.5*1.6;r0,r1=w*(1-q[i])**.95*(.35+.65*L)+.004,w*(1-q[i+1])**.95*(.35+.65*L)+.004
            dx,dy,dz=p1[0]-p0[0],p1[1]-p0[1],z1-z0;l=dx*dx+dy*dy+dz*dz+1e-12
            s=np.clip(((X-p0[0])*dx+(Y-p0[1])*dy+(z-z0)*dz)/l,0,1);dt=np.minimum(dt,np.sqrt((X-p0[0]-s*dx)**2+(Y-p0[1]-s*dy)**2+(z-z0-s*dz)**2)-(r0+(r1-r0)*s))
        d=smin(d,dt,.06)
    return d
rg=np.random.default_rng(5);G=rg.standard_normal((9,9,9))
def lump(P):return map_coordinates(G,((P*3.1+4.0)%8).T,order=3,mode='wrap')
PL=rg.standard_normal((15,3));PL/=np.linalg.norm(PL,axis=1,keepdims=True);PD=.335+.055*rg.random(15);N=33;h=.0125
def one(i):
    k=i/(N-1);xs=np.arange(-.75,.78,h);ys=np.arange(-.12,1.34,h);zs=np.arange(-.5,.52,h);X,Y,Z=(q.astype('f4') for q in np.meshgrid(xs,ys,zs,indexing='ij'))
    D=sdf(X,Y,Z,k);w=max(0,(k-.45)/.55);w=w*w*(3-2*w)
    if w>0:
        for q,dd in zip(PL,PD):D=np.maximum(D,X*q[0]+(Y-.40)*q[1]+Z*q[2]-(dd+(1-w)*.25)) if w>=1 else -smin(-D,-(X*q[0]+(Y-.40)*q[1]+Z*q[2]-(dd+(1-w)*.25)),.02)
    D=D.astype('f4');V,F,_,_=marching_cubes(D,0,spacing=(h,h,h));V+=[xs[0],ys[0],zs[0]]
    n=np.stack([map_coordinates(g,((V-[xs[0],ys[0],zs[0]])/h).T,order=1) for g in np.gradient(D)],1)
    n/=np.linalg.norm(n,axis=1,keepdims=True)
    V=V+n*(lump(V)*.016*(.35+1.1*k))[:,None]                      # dents; stones have more
    # normals again from the faces, area weighted
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);s=np.sign((fn*n[F[:,0]]).sum());F=F if s>0 else F[:,::-1];fn*=s
    m=np.zeros_like(V)
    for c in range(3):np.add.at(m,F[:,c],fn)
    m/=np.linalg.norm(m,axis=1,keepdims=True)
    V[:,1]-=V[:,1].min();return len(V),len(F),round(float(V[:,1].max()),4),V.astype('f4').tobytes()+m.astype('f4').tobytes()+F.astype('u4').tobytes()
if __name__=='__main__':
    from multiprocessing import Pool
    meta=[];o=0
    with Pool(5) as P,open('shape/flame.bin','wb') as f:
        for a,b,c,z in P.imap(one,range(N)):meta.append([o,a,b,c]);f.write(z);o+=len(z)
    json.dump(meta,open('shape/flame.json','w'));print(o/1e6,'MB',meta[0],meta[-1])
