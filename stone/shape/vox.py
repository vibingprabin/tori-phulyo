# voxel flame and voxel boulder with the same number of cubes, each cube paired so one can turn into the other
import numpy as np,json,sys;sys.argv=['x'];sys.path.insert(0,'shape')
from flame import sdf;from scipy.optimize import linear_sum_assignment as lsa
H=.028;ax=lambda a,b:np.arange(a+H/2,b,H)
X,Y,Z=(q.astype('f4') for q in np.meshgrid(ax(-.782,.79),ax(-.034,1.33),ax(-.51,.52),indexing='ij'));rg=np.random.default_rng(5);rg.standard_normal((9,9,9));PL=rg.standard_normal((15,3));PL/=np.linalg.norm(PL,axis=1,keepdims=True);PD=.335+.055*rg.random(15)
def cells(k):
    D=sdf(X,Y,Z,k)
    if k>=1:
        for q,d in zip(PL,PD):D=np.maximum(D,X*q[0]+(Y-.40)*q[1]+Z*q[2]-d)
    m=(D<.011)&(D>-2.3*H);g=np.stack(np.gradient(D),-1);P=np.stack([X,Y,Z],-1)[m];return P,g[m]/np.linalg.norm(g[m],axis=1,keepdims=True),D[m]
def cap(a,b,r):
    a=np.array(a,'f4');d=np.array(b,'f4')-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1);return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-r
def ell(c,r):
    q=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2);return (q-1)*min(r)
def box(x0,x1,y0,y1,z0,z1):return np.maximum.reduce([x0-X,X-x1,y0-Y,Y-y1,z0-Z,Z-z1])
U=lambda *a:np.minimum.reduce(a)
def horse():
    ro=[np.maximum.reduce([np.abs(np.hypot(X,Y-1.0)-.955)-.035,np.abs(Z-z)-.035,np.abs(X)-.47]) for z in(-.12,.12)]
    lg=[cap((x*.17,.44,z*.07),(x*.27,.10,z*.12),.045) for x in(-1,1) for z in(-1,1)]
    return U(ell((0,.50,0),(.28,.14,.13)),cap((-.19,.53,0),(-.32,.80,0),.085),cap((-.33,.82,0),(-.48,.72,0),.07),cap((-.30,.88,-.05),(-.29,.97,-.06),.03),cap((-.30,.88,.05),(-.29,.97,.06),.03),cap((.25,.56,0),(.40,.38,0),.05),*lg,*ro)
def guitar():
    b=np.maximum(U(np.hypot(X/1.12,Y-.25)-.25,np.hypot(X,Y-.56)-.185),np.abs(Z)-.075);b=np.maximum(b,-np.maximum(np.hypot(X,Y-.47)-.075,-Z-.0));return U(b,box(-.05,.05,.5,1.10,-.02,.10),box(-.09,.09,1.08,1.28,-.04,.07),box(-.13,.13,.17,.21,.05,.12))
def house():
    b=U(box(-.38,.38,0,.52,-.28,.28),np.maximum((Y-.50-(.46-np.abs(X))*.95)*.72,np.maximum(.48-Y,np.abs(Z)-.34)),box(.17,.29,.6,1.0,-.10,.04))
    for c in(box(-.09,.09,-.1,.30,.21,1),box(-.29,-.16,.22,.38,.21,1),box(.16,.29,.22,.38,.21,1)):b=np.maximum(b,-c)
    return b
def crown():
    t=np.arctan2(Z,X)*7/(2*np.pi)+.5;tr=np.abs((t%1)-.5)*2;R=np.hypot(X,Z);top=.42+.30*tr;b=np.maximum(np.abs(R-.40)-.045,np.maximum(-Y,(Y-top)*.6));bl=[ell((.40*np.cos((j+.5)*2*np.pi/7),.76,.40*np.sin((j+.5)*2*np.pi/7)),(.06,.06,.06)) for j in range(7)];return U(b,np.maximum(np.abs(R-.40)-.075,np.abs(Y-.05)-.05),*bl)
def surf(D):
    m=(D<.011)&(D>-2.3*H);g=np.stack(np.gradient(D),-1);return np.stack([X,Y,Z],-1)[m],g[m]/np.maximum(1e-6,np.linalg.norm(g[m],axis=1,keepdims=True)),D[m]
def fill(P,n,*q):
    e=n-len(P);i=np.concatenate([np.arange(len(P)),rg.choice(len(P),e,replace=e>len(P))]) if e else np.arange(n);return[z[i] for z in(P,*q)]
B0,_,DB0=cells(1)
def save(name,A,NA,DA,red):
    n=max(len(A),len(B0));c=len(A);A,NA,DA=fill(A,n,NA,DA);B,DB=fill(B0,n,DB0);a=np.lexsort((A[:,0],A[:,1].round(2)));b=np.lexsort((B[:,0],B[:,1].round(2)));A,NA,DA=A[a],NA[a],DA[a];B,DB=B[b],DB[b]
    for s in range(0,n,400):
        c2=((A[s:s+400,None]-B[None,s:s+400])**2).sum(-1);r,q=lsa(c2);B[s:s+400]=B[s:s+400][q];DB[s:s+400]=DB[s:s+400][q]
    A[:,1]-=A[:,1].min()-H/2;B[:,1]-=B[:,1].min()-H/2;rim=np.clip(1-np.abs(NA[:,2])*1.15,0,1)*(DA>-H*1.1)*red
    np.concatenate([A,B,rim[:,None],(DA>-H*.95)[:,None]],1).astype('f4').tofile(f'shape/{name}.bin');json.dump(dict(n=n,h=H),open(f'shape/{name}.json','w'));print(name,c,n,A.min(0).round(2),A.max(0).round(2))
for f in(crown,):save('vox_'+f.__name__,*surf(f().astype('f4')),0)
