# MakeHuman CC0 base -> one lean adult man in a T-shirt and shorts, in metres, feet on y=0. Writes man.bin + man.json
import numpy as np,json,struct
V=[];G={};g=None
for l in open('base.obj'):
    p=l.split()
    if not p:continue
    if p[0]=='v':V.append([float(x) for x in p[1:4]])
    elif p[0]=='g':g=p[1];G.setdefault(g,[])
    elif p[0]=='f':G[g].append([int(x.split('/')[0])-1 for x in p[1:]])
V=np.array(V)
def tgt(n):
    D=np.zeros_like(V)
    for l in open(n+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();D[int(a[0])]=[float(x) for x in a[1:4]]
    return D
for e in('caucasian','african','asian'):V=V+tgt(e+'-male-young')/3
U='universal-male-young-'
for n,k in((U+'averagemuscle-averageweight',.35),(U+'averagemuscle-minweight',.2),(U+'maxmuscle-averageweight',.30),(U+'maxmuscle-minweight',.15),('male-young-averagemuscle-averageweight-idealproportions',.35),('male-young-maxmuscle-averageweight-idealproportions',.25)):V=V+k*tgt(n)
ex={n:tgt(n)*.1 for n in('eye-left-closure','eye-right-closure','eye-left-slit','eye-right-slit','eyebrows-left-down','eyebrows-right-down','eyebrows-left-inner-up','eyebrows-right-inner-up','mouth-open','mouth-corner-puller','mouth-depression','mouth-compression','mouth-part-later','nose-compression')}
S=json.load(open('default.mhskel'));W=json.load(open('default_weights.mhw'))['weights'];Bn=S['bones'];J=S['joints']
V*=.1;y0=V[[i for f in G['body'] for i in f]][:,1].min();V[:,1]-=y0
jp=lambda n:V[J[n]].mean(0)
keep=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','head','jaw','eye.L','eye.R']
for s in'LR':
    keep+=[x+'.'+s for x in('clavicle','shoulder01','upperarm01','lowerarm01','wrist','upperleg01','lowerleg01','foot','toe1-1','toe2-1')]+[f'finger{i}-{j}.{s}' for i in range(1,6) for j in(1,2,3)]
def up(b):
    if b and b[:3]=='toe' and b not in keep:return('toe1-1' if b[3]=='1' else'toe2-1')+b[-2:]
    while b and b not in keep:b=Bn[b]['parent']
    return b or'root'
ix={b:i for i,b in enumerate(keep)};order=[]
def add(b):
    if b in order:return
    p=Bn[b]['parent']
    if p:add(up(p))
    order.append(b)
for b in keep:add(b)
ix={b:i for i,b in enumerate(order)}
A=np.zeros((len(V),len(order)))
for b,l in W.items():
    for v,w in l:A[v,ix[up(b)]]+=w
A/=np.maximum(A.sum(1,keepdims=True),1e-9)
tail={'upperarm01':'upperarm02','lowerarm01':'lowerarm02','upperleg01':'upperleg02','lowerleg01':'lowerleg02','toe2-1':'toe3-3','toe1-1':'toe1-2'}
bones=[]
for b in order:
    t=b;k=b.split('.')[0]
    if k in tail:t=tail[k]+b[len(k):]
    bones.append(dict(n=b,p=ix[up(Bn[b]['parent'])] if Bn[b]['parent'] else -1,h=[round(float(x),5) for x in jp(Bn[b]['head'])],t=[round(float(x),5) for x in jp(Bn[t]['tail'])]))
def norm(P,F):
    N=np.zeros_like(P)
    for f in F:
        n=np.cross(P[f[2]]-P[f[0]],P[f[-1]]-P[f[1]])
        for i in f:N[i]+=n
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def sub(P,F,At):   # one Catmull-Clark step, attributes follow the same weights
    X=np.concatenate([P,At],1);n=len(X);E={};ef=[]
    fp=np.array([X[f].mean(0) for f in F])
    for k,f in enumerate(F):
        for a,b in zip(f,f[1:]+f[:1]):E.setdefault((min(a,b),max(a,b)),[]).append(k)
    ei={e:i for i,e in enumerate(E)};ep=np.array([(X[a]+X[b]+fp[q[0]]+fp[q[1]])/4 if len(q)==2 else (X[a]+X[b])/2 for (a,b),q in E.items()])
    Q=np.zeros_like(X);R=np.zeros_like(X);c=np.zeros(n);ce=np.zeros(n);bd=[[] for _ in range(n)]
    for k,f in enumerate(F):
        for i in f:Q[i]+=fp[k];c[i]+=1
    for (a,b),q in E.items():
        m=(X[a]+X[b])/2;R[a]+=m;R[b]+=m;ce[a]+=1;ce[b]+=1
        if len(q)==1:bd[a].append(m);bd[b].append(m)
    c1=np.maximum(c,1)[:,None];Y=(Q/c1+2*R/np.maximum(ce,1)[:,None]+(c1-3)*X)/c1
    for i in range(n):
        if bd[i]:Y[i]=(X[i]*2+sum(bd[i][:2]))/4
    H=[]
    for k,f in enumerate(F):
        m=len(f)
        for j in range(m):
            a,b,z=f[j],f[(j+1)%m],f[j-1];H.append([a,n+len(fp)+ei[(min(a,b),max(a,b))],n+k,n+len(fp)+ei[(min(a,z),max(a,z))]])
    Z=np.concatenate([Y,fp,ep]);return Z[:,:3],H,Z[:,3:]
def pack(P,F,At):
    u=sorted({i for f in F for i in f});m={v:i for i,v in enumerate(u)};return P[u],[[m[i] for i in f] for f in F],At[u]
def smooth(P,F,it,k=.5):
    nb=[set() for _ in P]
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]):nb[a].add(b);nb[b].add(a)
    nb=[list(s) for s in nb];ed={}
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]):e=(min(a,b),max(a,b));ed[e]=ed.get(e,0)+1
    bnd={i for e,c in ed.items() if c==1 for i in e};P=P.copy()
    for _ in range(it):
        Q=np.array([P[n].mean(0) if n else P[i] for i,n in enumerate(nb)]);k2=np.full((len(P),1),k);k2[list(bnd)]=0;P+=k2*(Q-P)
    return P
j={b['n']:np.array(b['h']) for b in bones};T={b['n']:np.array(b['t']) for b in bones}
head=T['head'];print('height',V[[i for f in G['body'] for i in f]][:,1].max().round(3))
parts={}
exn=list(ex);EX=np.concatenate([ex[n] for n in exn],1)
allA=np.concatenate([A,EX],1);nb=len(order)
def emit(name,P,F,At,exp=False):
    N=norm(P,F);w=At[:,:nb];o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True)
    tri=[t for f in F for t in((f[0],f[1],f[2]),)+(((f[0],f[2],f[3]),) if len(f)==4 else())]
    parts[name]=dict(P=P.astype('f4'),N=N.astype('f4'),si=o.astype('u1'),sw=ww.astype('f4'),ix=np.array(tri,'u4'))
    if exp:parts[name]['ex']=At[:,nb:].astype('f4')
    print(name,len(P),'verts',len(tri),'tris')
_c=lambda f:V[f].mean(0);ua=np.array([b for b in bones if b['n']=='upperarm01.L'][0]['h']);el=np.array([b for b in bones if b['n']=='lowerarm01.L'][0]['h']);_d=el-ua;_h=[b for b in bones if b['n']=='upperleg01.L'][0]['h'][1];_k=[b for b in bones if b['n']=='lowerleg01.L'][0]['h'][1];_n=[b for b in bones if b['n']=='neck01'][0]['h']
def hidden(c):
    a=((c*[np.sign(c[0]) or 1,1,1]-ua)@_d)/(_d@_d)
    if abs(c[0])>ua[0]*1.02 and c[1]>_h and a>0:return a<.60
    return (_k+.13<c[1]<_h+.06 and abs(c[0])<ua[0]+.05) or (_h+.04<c[1]<_n[1]-(.045 if abs(c[0])<.085 else -.05) and abs(c[0])<ua[0]*1.04)
bF=[f for f in G['body'] if not hidden(_c(f))];P,F,At=pack(V,bF,allA);P1,F1,At1=sub(P,F,At);emit('body',P1,F1,At1,True)
for s in'lr':
    P,F,At=pack(V,G[f'helper-{s}-eye'],allA);emit('eye_'+s,P,F,At)
P,F,At=pack(V,G['helper-upper-teeth']+G['helper-lower-teeth'],allA);emit('teeth',P,F,At)
P,F,At=pack(V,G['helper-hair'],allA);emit('hair',*sub(P,F,At),True)
# clothes from the close-fitting helper
tF=G['helper-tights'];C=np.array([V[f].mean(0) for f in tF]);ua=j['upperarm01.L'];el=j['lowerarm01.L'];d=el-ua;L=d@d
arm=lambda c:((c*[np.sign(c[0]) or 1,1,1]-ua)@d)/L
wx=ua[0]*1.02;hip=j['upperleg01.L'][1];kn=j['lowerleg01.L'][1];waist=hip+.10;nk=j['neck01'];print('hip',hip,'knee',kn,'shoulder',ua,'elbow',el,'neck',nk)
isarm=lambda c:abs(c[0])>wx and c[1]>hip+.0 and arm(c)>0
def cloth(name,sel,off,it,flare):
    P,F,At=pack(V,[f for f,c in zip(tF,C) if sel(c)],allA);N=norm(P,F);P=P+N*off;P=smooth(P,F,it);P=flare(P);P,F,At=sub(P,F,At);emit(name,P,F,At)
    return P
def shirtflare(P):
    k=np.clip((ua[1]-.08-P[:,1])/.35,0,1);Q=P.copy();body=np.abs(P[:,0])<wx*1.05;Q[body]*=(np.stack([1+.10*k,1+0*k,1+.16*k],1))[body];return Q
cloth('shirt',lambda c:(arm(c)<.70 if isarm(c) else c[1]>waist-.13 and c[1]<nk[1]+.004-.30*max(0,c[2]-nk[2]-.02)),.017,9,shirtflare)
def shortflare(P):
    Q=P.copy();k=np.clip((hip-P[:,1])/(hip-kn),0,1);cx=np.sign(P[:,0])*j['upperleg01.L'][0]*(1-.35*k)
    Q[:,0]=cx+(P[:,0]-cx)*(1+.22*k);cz=j['upperleg01.L'][2]*(1-k)+j['lowerleg01.L'][2]*k;Q[:,2]=cz+(P[:,2]-cz)*(1+.2*k);return Q
cloth('shorts',lambda c:c[1]<waist and c[1]>kn+.07 and not isarm(c) and abs(c[0])<wx+.05,.010,5,shortflare)
buf=b'';meta=dict(bones=bones,ex=exn,parts={})
for n,p in parts.items():
    m={}
    for k,a in p.items():
        while len(buf)%4:buf+=b'\0'
        m[k]=[len(buf),a.dtype.str[1:],a.size];buf+=a.tobytes()
    meta['parts'][n]=m
open('man.bin','wb').write(buf);json.dump(meta,open('man.json','w'));print(len(buf)/1e6,'MB',len(order),'bones')
