// Camera with a body. Scenes say where it WANTS to be; the rig gives it mass: lag, overshoot, banking, hand tremor, a knock on the drums,
// and the speed of one shot carries over the cut into the next. Simulated once at 240 Hz, then read back, so every frame is still independent.
import {THREE,lerp,n1 as noise,music,secOf} from './kit.js';
const HZ=240,D=1/HZ,PER=1;
export function simulate(scenes){let carry=[0,0,0,0];for(const s of scenes){const r={f:1.6,d:.8,bank:.018,hand:.35,kick:.12,carry:0,...(s.rig||{})},S0=s.in-(s.pre||0),n=Math.ceil((s.out-S0)*PER*HZ)+3,P=new Float32Array(n*9),w=6.2832*r.f;
  const g=b=>{const c=s.cam(b);return[...c.p,...c.t,c.roll||0,c.fov||40];},x=g(S0),v=x.map((_,i)=>(g(S0+.02)[i]-x[i])/(.02*PER));
  if(r.carry&&!s.hardStart){const f=new THREE.Vector3(x[3]-x[0],x[4]-x[1],x[5]-x[2]).normalize(),R=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0)).normalize(),U=new THREE.Vector3().crossVectors(R,f),k=r.carry,L=24;const c=carry.map(q=>Math.max(-L,Math.min(L,q))*k);for(let i=0;i<3;i++){const q=R.getComponent(i)*c[0]+U.getComponent(i)*c[1]+f.getComponent(i)*c[2];v[i]+=q;v[i+3]+=q*(i<3?.8:0);}}
  let kx=0,kv=0,bank=0,lv=0;for(let i=0;i<n;i++){const b=S0+i*D/PER,T=g(b),F=g(b+.03);for(const q of s.cuts||[])if(b>=q&&b-D<q){const N=g(q+.02);for(let j=0;j<8;j++){x[j]=T[j];v[j]=(N[j]-T[j])/.02;}}else if(b<q&&b+.03>=q)for(let j=0;j<8;j++)F[j]=T[j]+v[j]*.03;for(let j=0;j<8;j++){const tv=(F[j]-T[j])/(.03*PER),a=w*w*(T[j]-x[j])+2*r.d*w*(tv*.75-v[j]);v[j]+=a*D;x[j]+=v[j]*D;}
    const f=new THREE.Vector3(x[3]-x[0],x[4]-x[1],x[5]-x[2]).normalize(),R=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0)).normalize();const lat=R.x*v[0]+R.y*v[1]+R.z*v[2];lv+=(lat-lv)*Math.min(1,D*14);bank=Math.max(-.22,Math.min(.22,-lv*r.bank));
    kv+=(-900*kx-22*kv+0)*D;kx+=kv*D;
    const t=b,ex=s.exact?s.exact(b):0,h=r.hand*(1-ex),o=i*9;for(let j=0;j<8;j++)P[o+j]=lerp(x[j],T[j],ex);P[o]+=h*(.07*noise(t*1.3,1)+.025*noise(t*4.7,2));P[o+1]+=h*(.07*noise(t*1.1,3)+.025*noise(t*5.3,4));P[o+3]+=h*.045*noise(t*1.7,5);P[o+4]+=h*.045*noise(t*1.5,6);P[o+6]+=bank*(1-ex)+h*.006*noise(t*1.2,7);P[o+8]=kx;
    if(i===n-3){const U=new THREE.Vector3().crossVectors(R,f);carry=[lat,U.x*v[0]+U.y*v[1]+U.z*v[2],f.x*v[0]+f.y*v[1]+f.z*v[2],0];}}
  s.t0=S0;s.track=P;s.trackN=n;}}
export function at(s,b){const q=Math.max(0,Math.min(s.trackN-2,(b-s.t0)*PER*HZ)),i=Math.floor(q),u=q-i,P=s.track,o=[];for(let j=0;j<9;j++)o.push(lerp(P[i*9+j],P[i*9+9+j],u));return o;}
