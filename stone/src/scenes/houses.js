// The house. Rooms stand in a row along x; the front is cut away, so the camera can slide past walls from room to room.
import {THREE,clamp,smooth,lerp,key,secOf,music,rng,fbm,pulse,n1} from '../kit.js';import {sculpture,ash,hit,dust,setStone,MID} from '../world.js';import {makeMan} from '../man.js';import {path,stand} from '../act.js';import {wall,box,plaster,wood,ring,candle} from '../house.js';
export const fl=(x,z)=>.16*fbm(x*.35,z*.35,3,5)+.05*fbm(x*1.6,z*1.6,3,6)+.10;
export const base=(S,o)=>Object.assign(S,{sun:[3,5,7],sunK:1.7,sunC:'#ffdcc0',soft:.25,halo:0,top:'#16343a',hor:'#2f5a52',low:'#0c0f0c',skyK:1.0,skyLight:.55,amb:.42,bruise:.06,cl:0,fog:.012,fogC:'#1b2a22',lens:.02,ex:1.55,shadow:9,lampC:'#ff9a42',lampR:.22,vig:1.15,glow:.10},o);
const RW=5.0,H=4.4,N=6,FH=[1.0,1.5,2.1,2.8,3.5,4.6];
const cx=i=>i*RW;
export default{in:102,out:114.05,rig:{f:4.2,d:.72,hand:.2,kick:.12,bank:.010},build(){const g=new THREE.Group();g.add(ash(fl,{at:[RW*2.5,1],near:19,far:60,n:520,tint:[.95,1.05,.9]}));const R=rng(3);
    for(let i=-1;i<=N+1;i++){const w=wall(6.4,H,1.15,2.45,{t:.28,arch:.3,x0:-1.0});w.rotation.y=Math.PI/2;w.position.set(cx(i)-RW/2,0,-.2);g.add(w);}
    g.add(box(RW*(N+3),H,.3,RW*2.5,H/2,-3.5,plaster()),box(RW*(N+3),.3,7,RW*2.5,H+.15,-.2,wood()));for(let i=-1;i<=N;i++){for(const dx of[-1.6,0,1.6])g.add(box(.16,.2,6.4,cx(i)+dx,H-.1,-.2,wood()));}
    const F=[],C=[];for(let i=0;i<N;i++){const f=sculpture();f.material.userData.wantsEnv=true;f.scale.setScalar(FH[i]/1.2);f.position.set(cx(i)+.55,fl(cx(i)+.55,-1.7)-.05,-1.75);f.rotation.y=-.1+.3*Math.sin(i*5);f.set({k:0});g.add(f);F.push(f);for(const s of[-1,1]){const c=candle(.24,8);c.position.set(cx(i)+s*2.05,1.9+.2*R(),-3.2);g.add(c);C.push(c);}}
    const man=makeMan();g.add(man);const P=path(fl,[0,.75],Math.PI/2);
    return{group:g,update(b,S){const t=secOf(b),q=(b-102)/2,i=clamp(Math.floor(q),0,N-1),p=(q-i)*2;                // p = beats inside this room
      const s=key(b,[[101,-4],...[...Array(N)].flatMap((_,k)=>[[102+2*k+.10,cx(k)-1.35,'s'],[102+2*k+.55,cx(k)-.35-.05*k,'o'],[102+2*k+1.25,cx(k)-.30-.05*k]]),[114,cx(N)-1.6,'s']]);
      const lit=k=>{const u=b-(102+2*k)-.55;return u;};F.forEach((f,k)=>{const u=lit(k),cold=u<0?0:smooth(0,.55,u),kk=u<.25?0:smooth(.25,1.15,u);f.set({k:kk,cold,heat:u<0?.32+.2*music.guitar(b):.32*(1-cold)});});C.forEach((c,k)=>c.flame.scale.set(1,2.6*(1+.2*Math.sin(t*19+k*2)),1));
      const u=lit(i),at=[cx(i)+.55,fl(cx(i)+.5,-1.7)+FH[i]*.5,-1.7],lk=smooth(-.35,0,u)*(1-smooth(.75,1.05,u));stand(man,P,s,{t,run:.75*(1-lk),stride:1.5,ash:.30,look:lk>.3?at:null,turn:0,side:'L',touch:[[cx(i)+.06,1.42,.30],[.35,0,-1]],k:lk,smile:.6*pulse(u,-.05,3),sad:.5*smooth(.4,.8,u),slump:.35*smooth(.4,.8,u)*lk});
      base(S,{shadowAt:[cx(q-.3),1.5,-1],lamp:[cx(i)+.55,fl(cx(i),0)+FH[i]*.55,-.75],lampK:(u<0?26:26*(1-smooth(0,.55,u)))*(.6+.16*FH[i])+5,sun:[2,4,8]});}};},
  cam(b){const x=key(b,[[101.5,-1.5],...[...Array(N)].flatMap((_,k)=>[[102+2*k+.42,cx(k)-.05,'s'],[102+2*k+1.55,cx(k)+.35,'l']]),[114.1,cx(N)-1.0,'i']]);return{p:[x,1.75,9.2],t:[x+.05,1.72,0],fov:35+.6*((b-102)/2),roll:0};}};
