// 42.6-44.75 The same stage, the same frame, and nobody in it. One candle that nearly goes out on 43.5, and then goes on burning.
import {THREE,C,PER,paper,rect,disc,group,text,flame,ease,out,smooth,lerp,noise,clamp} from '../kit.js';
import {stage,guitar,FLOOR,STAGECAM} from './s16_metal.js';
const life=b=>1-.86*smooth(42.95,43.48,b)+.90*smooth(43.62,44.35,b),CX=1.62,CZ=2.7;
export default{in:42.6,out:44.75,hardStart:true,rig:{f:1.2,d:.95,bank:0,hand:.28,kick:0,carry:0},
 cam:b=>{const u=smooth(42.7,44.9,b);return{p:[STAGECAM.p[0],STAGECAM.p[1],STAGECAM.p[2]-1.1*u],t:[STAGECAM.t[0]+.15*u,STAGECAM.t[1]-.35*u,0]};},
 build(){const g=new THREE.Group(),ST=stage(true);ST.head.knobs(0);g.add(ST);
  // chair, three-quarter, plain wood
  const w='#b79a86',w2='#8c7362',ch=new THREE.Group();ch.position.set(.42,FLOOR,-.2);const bar=(x,y,z,W,H,D,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(W,H,D),paperMat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m;};
  const pm=rect(1,1,w).material,pm2=rect(1,1,w2).material;function paperMat(c){return c===w?pm:pm2;}
  for(const x of[-.95,.95])ch.add(bar(x,1.05,.85,.17,2.1,.17,w),bar(x,2.35,-.85,.17,4.7,.17,w));ch.add(bar(0,2.16,0,2.2,.16,2.0,w),bar(0,4.35,-.85,1.9,.5,.12,w),bar(0,3.5,-.85,1.9,.26,.12,w),bar(0,.85,.85,1.8,.12,.1,w2),bar(-.95,.7,0,.1,.12,1.6,w2),bar(.95,.7,0,.1,.12,1.6,w2));ch.rotation.y=.42;g.add(ch);
  // the guitar leans on it. The lead lies on the floor and is plugged into nothing
  const G=guitar();G.scale.setScalar(.98);G.position.set(-1.72,FLOOR+1.72,.75);G.rotation.set(-.14,.10,-.20);g.add(G);
  const cv=new THREE.CatmullRomCurve3([[-1.15,.62,1.1],[-.85,.08,1.4],[-1.5,.05,1.9],[-2.4,.05,2.1],[-2.3,.05,2.7],[-1.3,.05,2.5],[-.9,.05,3.0],[-.45,.05,3.1]].map(p=>new THREE.Vector3(p[0],FLOOR+p[1],p[2]))),lead=new THREE.Mesh(new THREE.TubeGeometry(cv,80,.045,6),rect(1,1,'#c22a6a').material);lead.castShadow=true;g.add(lead);
  g.add(group([rect(.42,.15,'#e8e0d0',{x:.2,depth:.12}),rect(.3,.07,'#cfc6b4',{x:.55,depth:.08})],{x:-.45,y:FLOOR+.1,z:3.1,rot:.03}));
  // candle, and the matchbox that is everywhere: somebody came and lit it
  g.add(paper('M-19 0C-19 -5 19 -5 19 0V84H-19Z',C.cream,{x:CX,y:FLOOR+.86,z:CZ,depth:.3}),paper('M-19 -2C-8 -6 8 -6 19 0V22C15 34 11 26 9 14C4 10 0 30 -6 40C-12 34 -10 12 -19 14Z','#fbf2dc',{x:CX,y:FLOOR+.87,z:CZ+.3,depth:.05}),disc(.42,'#6b5a78',{x:CX,y:FLOOR+.02,z:CZ+.15,depth:.05}),paper('M-2 -12H2V2H-2Z',C.ink,{x:CX,y:FLOOR+.86,z:CZ+.14,depth:.03}));g.children[g.children.length-2].rotation.x=-Math.PI/2;
  const bx=group([rect(.86,.5,C.navy,{depth:.2}),rect(.78,.42,C.red,{z:.21,depth:.01}),disc(.13,C.cream,{y:.06,z:.23,depth:.01}),text('TURNING WORLD',{h:.075,color:C.cream,y:-.14,z:.26})],{x:CX+.78,y:FLOOR+.25,z:CZ+.1});bx.rotation.y=-.25;g.add(bx);
  const cf=flame(77);g.add(cf);const wisp=[...Array(7)].map((_,i)=>{const m=disc(.05+.012*i,'#8f88a8',{depth:.01});m.material=m.material.clone();m.material.transparent=true;m.material.opacity=0;m.castShadow=false;m.userData.own=[];g.add(m);return m;});
  return{group:g,update(b,S){const t=b*PER,k=clamp(life(b),.1,1.1),dr=smooth(42.95,43.4,b)*(1-smooth(43.6,44.1,b)),y=FLOOR+.92;cf.set(b,{x:CX,y,z:CZ+.22,s:.22+.60*k,k:.55+.5*k,lean:-.75*dr+.08*noise(t*1.6,5)});
    wisp.forEach((m,i)=>{const u=(((b-43.25)*1.1+i/7)%1+1)%1;m.position.set(CX-.25*dr-.5*u*u+.1*Math.sin(u*7+i),y+.3+1.9*u,CZ+.1-.02*i);m.scale.set(.5+1.2*u,1.4+2.6*u,1);m.material.opacity=.2*(1-u)*Math.sin(Math.PI*Math.min(1,u*3+.1))*smooth(43.2,43.45,b)*(1-smooth(43.8,44.3,b));});
    const fl=k*(1+.07*noise(t*7,8));Object.assign(S,{bg:'#141029',key:[-3,14,7],keyK:.95,keyC:'#8f9fff',amb:.80,ambC:'#7c84c8',ground:'#3a2a5c',fire:[CX-.05,y+.45+.25*k,CZ+.55],fireK:.08+1.75*fl,fireC:'#ff8a3a',half:.10,lens:.035,shadow:13,vig:1.05,flash:0});}};}};
