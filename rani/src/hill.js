// The town seen from outside: one hill, terraces, about a hundred houses, a stair of lanes. Shared by every wide view.
import {THREE,rng,fbm,clamp,smooth,lerp} from './kit.js';import {houses,houseMat,kind,ground,peaks} from './town.js';
const raw=(x,z)=>27*Math.exp(-(((x-2)/58)**2)-(((z+38)/50)**2))+2.4*fbm(x*.03+3,z*.03,3,5)-3;
const ST=2.6;export const hill=(x,z)=>{const y=raw(x,z)/ST,i=Math.floor(y),f=y-i;return(i+smooth(.72,1,f))*ST;};
export const MOON=[3,54,-40];
export function plots(){const r=rng(11),L=[],ok=(x,z,s)=>L.every(p=>Math.hypot(p[0]-x,p[2]-z)>(p[5]+s)*.92);for(let k=0;k<5200&&L.length<128;k++){const x=(r()-.5)*104,z=34-r()*74,y=hill(x,z);if(y<-1)continue;const n=[0,1,2,3,0,1,4][r()*7|0],K=kind(n),s=Math.hypot(K.w,K.d)*.5+.35;const sx=(hill(x+3,z)-hill(x-3,z)),sz=(hill(x,z+3)-hill(x,z-3));if(!ok(x,z,s))continue;let yaw=Math.atan2(-sx*.8,Math.max(.4,-sz))+(r()-.5)*.35;yaw=clamp(yaw,-1.1,1.1);const low=Math.min(...[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].map(([a,b])=>hill(x+a*K.w*.45,z+b*K.d*.45)));L.push([x,Math.max(low,y-1.6),z,yaw,n,s]);}return L;}
export function town(){const g=new THREE.Group(),L=plots(),mat=houseMat();g.add(ground(hill,{at:[0,0],near:44,far:420,c:.55,pal:['#3a5a3a','#2f4c3c','#4d5f3c','#6a5540','#55503f']}),houses(L,mat),peaks());g.mat=mat;g.plots=L;return g;}
