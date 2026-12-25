// The plain of every stone he ever pushed: long straight tracks to the horizon, a stone at the end of each.
import {THREE,fbm,clamp,smooth,lerp,rng,stuff,secOf} from './kit.js';import {ash,boulderGeo} from './world.js';import {cubeMat} from './vox.js';
export const LW=3.1;                         // one lane every 5.2 m; stones roll towards +z and stop
const hs=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s);};
export const lane=i=>{const x=(i+.5)*LW+(hs(i+.3)-.5)*.6,r=.42+.50*hs(i+7)**2+(hs(i+3)>.93?.45:0);let z=-5-46*hs(i+11)**1.3-Math.abs(i)*.22;let R=r;if(i===0){z=-3.2;R=.80;}if(i===-1)z=-8.5;if(i===1)z=-6.2;return{x,z,r:R};};
export const g0=(x,z)=>.25*fbm(x*.03,z*.03,4,3)+.05*fbm(x*.5,z*.5,3,9);
export const gh=(x,z)=>{let y=g0(x,z);const i=Math.floor(x/LW),L=lane(i),d=Math.abs(x-L.x)/(L.r*.62);if(z<L.z&&d<2)y+=L.r*(-.17*Math.exp(-d*d*2.2)+.07*Math.exp(-((d-1.15)**2)*14));return y;};
export function ground(o={}){return ash(gh,{at:[1.5,-6],near:22,far:900,c:.24,...o});}
const geo=boulderGeo;
// u: front = how far (m from him) the gold has woken, back = how far it has gone out again
const ROWS=7;const more=(i,r)=>{const L=lane(i);return r?{x:L.x+(hs(i*7+r)-.5)*.7,z:L.z-r*7.5-5*hs(i*3+r*11),r:.42+.45*hs(i*5+r*3)**2}:L;};
export function stones(N=40,{lift=0}={}){const u={front:{value:-9},back:{value:-9},amp:{value:1}};const m=new THREE.InstancedMesh(geo(),cubeMat({u,body:`float sm=step(.80,f3(floor(p*4.)*.55+floor(wp.x/3.1)*3.7,2)*1.32);float d=length(wp.xz-vec2(1.5,0.));float on=smoothstep(0.,5.+d*.10,front-d+2.*vR)*(1.-smoothstep(0.,5.+d*.10,back-d+2.*vR));col=mix(col,vec3(1.,.58,.11),max(sm*.9,on*step(.35,vR)*.85));glow=vec3(1.,.45,.09)*on*(sm*1.6+.55*step(.35,vR))*amp;`}),(N*2+1)*ROWS);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const O=new THREE.Object3D();
  m.set=(t=0,up=null)=>{for(let k=0;k<(N*2+1)*ROWS;k++){const row=k/(N*2+1)|0,i=k%(N*2+1)-N+row*1000,L=more(i-row*1000,row),y=g0(L.x,L.z)+L.r*.80;O.position.set(L.x,y,L.z);O.rotation.set(hs(i+1)*6,hs(i+2)*6,hs(i+5)*6);if(up){const[a,b,c]=up(i,L);O.position.y+=a;O.rotation.x+=b;O.rotation.y+=c;}O.scale.setScalar(L.r);O.updateMatrix();m.setMatrixAt(k,O.matrix);}m.instanceMatrix.needsUpdate=true;return m;};m.set();m.userData.u=u;return m;}
