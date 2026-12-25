// 0-4.85 The match takes fire from a flame that is already burning (the last picture of the film), flares, and is thrown into 1949.
import {THREE,C,PER,paper,rect,disc,group,text,flame,sparks,embers,ease,out,smooth,lerp,pulse,noise,clamp} from '../kit.js';
// ---- shared with the last scene, so that beat 108 = beat 0
export const M=b=>{const go=ease(1.6,3,b,2),fly=clamp((b-3)/1.85);return{x:lerp(.55,.9,ease(0,1.2,b,2))*(1-go)+go+fly*fly*4.5,y:lerp(-.55,.25,ease(.3,1.7,b,2))+go*2.6+fly*4.4-fly*fly*13,r:-.85+.55*go+fly*fly*11,k:.25+1.05*out(.6,1.3,b)+1.1*pulse(b,1,1.4)};};
export const tremor=b=>{const t=b*PER,w=Math.sin(Math.PI*clamp(((b%108)+108)%108/108));return[.03*noise(t*1.3,1),.03*noise(t*1.1,3),0];};
export const CAM0={p:[.1,.15,5.4],t:[.15,.1,0],roll:0,fov:40};
export const makeCandle=()=>group([paper('M-26 0C-26 -8 26 -8 26 0V420H-26Z',C.cream),...[0,1,2,3,4].map(i=>paper(`M-26 ${30+i*80}L26 ${4+i*80}V${36+i*80}L-26 ${62+i*80}Z`,C.red,{z:.07,depth:.02})),paper('M-3 -30H3V2H-3Z',C.ink,{z:.02})],{x:0,y:-.95});
export const makeStick=()=>group([paper('M-7 0H7V300H-7Z','#d9b27a'),paper('M0 -20C16 -20 18 8 8 26H-8C-18 8 -16 -20 0 -20Z','#5a1410',{z:.02,depth:.10})]);
export const makeHand=()=>group([paper('M-60 40C-64 -6 -20 -26 6 -20C30 -16 34 6 16 12C40 16 38 40 16 40C34 48 26 68 6 64L-20 130L-80 110Z','#dca880',{depth:.14}),paper('M-6 -2C16 -8 30 4 22 16C10 22 -8 18 -14 10Z','#e7b78f',{z:.14,depth:.10})]);
export const BOX={x:3.6,y:5.0,z:-7,rot:-.10};
export const makeBox=()=>group([rect(9,5.4,C.navy,{depth:.4}),rect(8.4,4.8,C.red,{z:.42,depth:.04}),paper('M0 -120A120 120 0 1 1 0 120A120 120 0 1 1 0 -120Z',C.cream,{z:.48,y:.5}),paper('M-60 -70C-20 -90 0 -60 -20 -40C-60 -30 -50 10 -20 20C0 60 -30 90 -40 100C-90 60 -100 -20 -60 -70ZM40 -90C80 -60 100 0 80 50C50 60 40 30 50 0C20 -10 20 -60 40 -90Z',C.teal,{z:.55,y:.5}),text('TURNING WORLD',{h:.62,color:C.cream,z:.6,y:-1.35}),text('SAFETY MATCHES  ·  SINCE EVER',{h:.28,color:C.gold,z:.6,y:-1.98})],BOX);
export function placeMatch(b,m,stick,hand){stick.position.set(m.x,m.y,.12);stick.rotation.z=m.r;const c=Math.cos(m.r),s=Math.sin(m.r);hand.position.set(m.x+1.95*s+.1*c,m.y-1.95*c+.1*s,.1);hand.rotation.z=m.r;}
export const candleFlame=(f,b,k=1)=>f.set(b,{x:0,y:-.68,z:.02,s:.62,k,lean:0});
export const stage0=(b,m)=>({bg:'#120d0c',keyK:.12,amb:.10,fire:[m.x*.7,m.y+.5,1.4],fireK:.35+.55*m.k+.1*noise(b*6,2),lens:.06,focus:null,shadow:10,half:.3});
export default{in:0,out:4.85,rig:{f:2.1,d:.6,hand:0,kick:0,carry:0},hardStart:true,
 cam:b=>{const m=M(b),g=ease(1.3,3,b,2),f=clamp((b-3)/1.85),q=tremor(b);return{p:[lerp(.1,m.x*.9,g)+q[0],lerp(.15,m.y-.2,g)+q[1],lerp(5.4,9.5,g)+f*3.5],t:[lerp(.15,m.x,g),lerp(.1,m.y-.1,g),0],roll:-.12*g+f*f*.5};},
 build(){const g=new THREE.Group(),cf=flame(4),mf=flame(7),stick=makeStick(),hand=makeHand(),sp=sparks({at:1,n:70,v:7,up:4,size:.05}),sp2=sparks({at:3,n:40,v:5,up:2,size:.05,seed:8}),em=embers(50,{w:16,h:22,size:.05});
  g.add(makeCandle(),cf,mf,stick,hand,sp,sp2,em,makeBox());
  return{group:g,update(b,S){const m=M(b);candleFlame(cf,b,1-.12*pulse(b,1,2));placeMatch(b,m,stick,hand);hand.visible=b<3.05;
    mf.set(b,{x:m.x-.12*Math.sin(m.r),y:m.y+.05,z:.3,s:.55*smooth(.15,1,b)+.001,k:m.k,lean:.9*smooth(1.6,2.4,b)*(1-smooth(2.9,3.1,b))-1.1*smooth(3.1,4.2,b)});sp.set(b,{x:m.x,y:m.y});sp2.set(b,{x:M(3).x,y:M(3).y});em.set(b,smooth(.6,2,b));
    Object.assign(S,stage0(b,m),{flash:.32*pulse(b,1,5)*(b>1)});}};}};
