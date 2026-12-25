// Real cloth, worked out once when the scene is built: weight, folds, drag, and a head to fall over.
// Everything is in the head's own space, so it can be worn by anybody. Same input, same cloth, on every run.
import {THREE,clamp,lerp,smooth} from './kit.js';
const NU=19,NV=22,DT=1/240,REC=4,LEN=.60,WID=.54,cache=new Map();
const HEADS=[[0,.10,-.03,.222,.240,.250],[0,-.60,-.02,.30,.34,.23]],HOOD=[[0,.10,-.03,.255,.292,.278],[0,-.60,-.02,.30,.34,.23]]; // over bare hair, or over the hood she already wears
const ARC=[[-.275,.215],[-.10,.43],[.24,.56],[.53,.36],[.52,.02],[.31,-.27]].map(([y,z])=>new THREE.Vector3(0,y,z)),CV=new THREE.CatmullRomCurve3(ARC,false,'centripetal');
export const lay=(u,v)=>{const L=[[.315,.118],[.330,.02],[.315,-.09],[.245,-.185],[.120,-.235],[-.04,-.262],[-.22,-.275]],q=clamp(v)*.88*(L.length-1),i=Math.min(L.length-2,Math.floor(q)),f=q-i,cv=Math.abs(u)**2.4;return[u*(.198+.02*v),lerp(L[i][0],L[i+1][0],f)-cv*.27*(1-smooth(.3,.75,v))+.008,lerp(L[i][1],L[i+1][1],f)+cv*.02];};
// arc: 0 = hanging in front of the face, 1 = laid back over the head
export const grip=(u,s,up=0)=>{const p=CV.getPoint(clamp(s));return[u*lerp(.235,.20,s),p.y+up*s*.05,p.z-up*s*s*.05];};
export function simulate(key,{t0,t1,arc,grips=[-.86,.15],from=0,free=1e9,settle=.7}){if(cache.has(key))return cache.get(key);
  const HD=from===1?HOOD:HEADS,N=NU*NV,P=new Float32Array(N*3),Q=new Float32Array(N*3),id=(i,j)=>j*NU+i,U=i=>i/(NU-1)*2-1,Vv=j=>j/(NV-1),pin=[];
  for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const k=id(i,j)*3,u=U(i),v=Vv(j);let p;if(from===1){p=lay(u,v);const y=p[1]-.10,z=p[2]+.03,l=Math.hypot(y,z);p[1]+=y/l*.045;p[2]+=z/l*.045;}else p=[u*(.205+.03*v),.315-v*LEN*.97,.128+(1-u*u)*.05+.075*v+.016*Math.sin(u*13+.6)*(.3+v)];P[k]=Q[k]=p[0];P[k+1]=Q[k+1]=p[1];P[k+2]=Q[k+2]=p[2];if(j===0)pin.push([k,p[0],from===1?.352:p[1],(from===1?.150:.128)+(1-u*u)*.05+.010*Math.sin(u*13+.6)]);}
  const C=[],rw=WID/(NU-1),rh=LEN/(NV-1),add=(a,b,l,k)=>C.push([a*3,b*3,l,k]);for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){if(i<NU-1)add(id(i,j),id(i+1,j),rw,1);if(j<NV-1)add(id(i,j),id(i,j+1),rh,1);if(i<NU-1&&j<NV-1){const d=Math.hypot(rw,rh);add(id(i,j),id(i+1,j+1),d,.35);add(id(i+1,j),id(i,j+1),d,.35);}if(i<NU-2)add(id(i,j),id(i+2,j),rw*2,.05);if(j<NV-2)add(id(i,j),id(i,j+2),rh*2,.05);}
  const G=grips.map(u=>{const c=(u+1)/2*(NU-1),L=[];for(let i=0;i<NU;i++)if(Math.abs(i-c)<=1.01)L.push([id(i,NV-1)*3,U(i)]);return L;}),F=[],n0=Math.round(settle/DT),n1=Math.round((t1-t0)/DT);
  for(let n=-n0;n<=n1;n++){const t=t0+Math.max(0,n)*DT,s=clamp(arc(t)),held=t<free,w=(n+n0)*DT;
    for(let k=0;k<N*3;k+=3){for(let a=0;a<3;a++){const v=(P[k+a]-Q[k+a])*.9915;Q[k+a]=P[k+a];P[k+a]+=v;}P[k+1]-=9.8*DT*DT;P[k+2]+=.55*Math.sin(w*2.1+P[k]*9)*DT*DT;P[k]+=.35*Math.sin(w*1.7+P[k+1]*8)*DT*DT;}
    for(let it=0;it<16;it++){for(const[a,b,l,st]of C){const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],d=Math.sqrt(x*x+y*y+z*z)+1e-9;if(st<.1&&d>l)continue;const q=(d-l)/d*.5*st;P[a]+=x*q;P[a+1]+=y*q;P[a+2]+=z*q;P[b]-=x*q;P[b+1]-=y*q;P[b+2]-=z*q;}
      for(const[k,x,y,z]of pin){P[k]=x;P[k+1]=y;P[k+2]=z;}
      if(held)for(const L of G)for(const[k,u]of L){const g=grip(u,s,from);P[k]=g[0];P[k+1]=g[1];P[k+2]=g[2];}
      if(it%4===3)for(let k=0;k<N*3;k+=3)for(const[cx,cy,cz,rx,ry,rz]of HD){const x=(P[k]-cx)/rx,y=(P[k+1]-cy)/ry,z=(P[k+2]-cz)/rz,l=x*x+y*y+z*z;if(l<1&&l>1e-6){const q=1/Math.sqrt(l);P[k]=cx+x*q*rx;P[k+1]=cy+y*q*ry;P[k+2]=cz+z*q*rz;for(let a=0;a<3;a++)Q[k+a]=lerp(Q[k+a],P[k+a],.35);}}}
    if(n>=0&&n%REC===0)F.push(P.slice());}
  const at=(t,u,v,o=new THREE.Vector3())=>{const f=clamp((t-t0)/(DT*REC),0,F.length-1.001),a=Math.floor(f),q=f-a,A=F[a],B=F[a+1]||A,x=clamp((u+1)/2)*(NU-1),y=clamp(v)*(NV-1),i=Math.min(NU-2,x|0),j=Math.min(NV-2,y|0),fx=x-i,fy=y-j;const g=(X,c)=>(X[id(i,j)*3+c]*(1-fx)+X[id(i+1,j)*3+c]*fx)*(1-fy)+(X[id(i,j+1)*3+c]*(1-fx)+X[id(i+1,j+1)*3+c]*fx)*fy;return o.set(...[0,1,2].map(c=>lerp(g(A,c),g(B,c),q)));};
  const R={at,t0,t1};cache.set(key,R);return R;}
