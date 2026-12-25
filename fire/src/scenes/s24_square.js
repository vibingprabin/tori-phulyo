// 56.4-60.7 EVERYTHING STOPS. The red that flooded the picture in 1949 is now the bleached ground. A column of paper tanks, one man with two bags.
// He walks in, he stands, the first tank stops ON 58. His long shadow climbs the steel: that is the only big thing about him.
import {THREE,C,paper,disc,group,flame,ease,out,smooth,ring,pulse,lerp,clamp,mat,noise,PER,starD,rng} from '../kit.js';
import {limbD} from '../people.js';
const STOP=58,TS=1.62,YAW=-.36;                       // tank size, heading of the column
const box=(w,h,d,c,x=0,y=0,z=0)=>{const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(w,d),u.getY(i)*Math.max(h,1));const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m;};
// distance still to go of tank i: heavy, brakes late, dead on its beat (each one a little after the one before)
const go=(b,i)=>{const at=STOP+i*.16,x=at-b;return x<=0?0:x>1.1?3.4*(x-1.1)+2.05:2.05*Math.pow(x/1.1,1.7);};
export default{in:56.4,out:60.7,rig:{f:1.5,d:.85,hand:.28,kick:.25,carry:.12,bank:.006},
 cam:b=>{const u=out(56.4,57.9,b,3);return{p:[lerp(-6,-3.2,u),lerp(37,23,u),lerp(32,30.5,u)],t:[lerp(2.5,-.2,u),0,lerp(-11,-6.0,u)],roll:0,fov:40};},
 build(){const g=new THREE.Group(),r=rng(4),OL='#565c45',OD='#3f4434',OK='#2a2d25';
  const flat=(d,c,y,o={})=>{const m=paper(d,c,{depth:.05,...o});m.rotation.x=-Math.PI/2;m.rotation.z=o.yaw||0;m.position.set(o.x||0,y,o.z||0);return m;};
  // ground = the drained red sheet; its torn edge shows the pale stone under it
  let e='M-6000 -14000';for(let i=0;i<=60;i++)e+=`L${1050+r()*90+Math.sin(i*.7)*70} ${-14000+i*300}`;g.add(flat('M-20000 -16000H20000V6000H-20000Z','#cbb8a0',-.12),flat(e+'L-6000 4000Z','#c08a7a',-.05));
  const lane=new THREE.Group();lane.rotation.y=YAW;g.add(lane);for(const x of[-6.4,6.0])for(let i=0;i<13;i++)lane.add(flat('M-16 -190H16V190H-16Z','#eadbc4',.02,{x,z:12-i*8.2}));
  // street lamps of the avenue, long shadows
  for(let i=0;i<5;i++){const l=group([paper('M-9 0L-5 -900H5L9 0Z','#6e5c50'),paper('M-90 0H90V-8H-90Z','#6e5c50',{y:8.4}),disc(.42,C.cream,{x:-.95,y:8.15,z:.05}),disc(.42,C.cream,{x:.95,y:8.15,z:.05}),disc(.5,C.cream,{y:9.2,z:.05})]);l.position.set(11.4+i*4.6,0,2-i*13);g.add(l);}
  // tanks
  const tread=new THREE.InstancedMesh(new THREE.BoxGeometry(.86,.09,.2),mat('#1f211c'),4*2*26),O=new THREE.Object3D(),M4=new THREE.Matrix4();tread.castShadow=tread.receiveShadow=true;
  const T=[0,1,2,3].map(i=>{const t=new THREE.Group(),b=new THREE.Group();t.add(b);const side=(d,c,x,w)=>{const m=paper(d,c,{depth:w});m.rotation.y=-Math.PI/2;m.position.x=x+w/2;return m;};
   for(const k of[-1,1]){t.add(side('M-290 0C-350 0 -372 -62 -330 -92L-290 -112H290C350 -108 372 -40 320 0Z',OK,k*1.55,.78));for(let q=0;q<5;q++){const w=disc(.38,OD,{depth:.05});w.rotation.y=Math.PI/2;w.position.set(k*1.55+(k>0?.42:-.5),.44,-2.3+q*1.12);t.add(w);}}
   b.add(side('M-330 -62L-352 -104L-262 -168H300L330 -120V-62Z',OL,0,2.3),box(4.1,.09,6.3,OL,0,1.34,-.1),box(3.9,.3,.12,OD,0,1.02,3.28));const tur=new THREE.Group();tur.position.set(0,1.70,-.35);tur.rotation.y=.42;
   const lay=(d,c,y,h)=>{const m=paper(d,c,{depth:h});m.rotation.x=-Math.PI/2;m.position.y=y;return m;};tur.add(lay('M-90 140C-150 90 -150 -60 -96 -130C-50 -166 50 -166 96 -130C150 -60 150 90 90 140C40 166 -40 166 -90 140Z',OL,0,.52),lay('M-66 100C-108 60 -108 -50 -70 -92C-36 -118 36 -118 70 -92C108 -50 108 60 66 100C30 118 -30 118 -66 100Z','#626950',.53,.24),lay('M-34 0A34 34 0 1 1 34 0A34 34 0 1 1 -34 0Z',OD,.79,.12));tur.children[2].position.x=-.45;
   const gun=new THREE.Group();gun.position.set(0,.36,1.35);gun.rotation.x=-.42;const c1=new THREE.Mesh(new THREE.CylinderGeometry(.11,.14,4.3,12),mat(OL)),c2=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.7,12),mat(OD));for(const m of[c1,c2]){m.rotation.x=Math.PI/2;m.castShadow=m.receiveShadow=true;}c1.position.z=2.1;c2.position.z=2.6;gun.add(c1,c2);tur.add(gun);
   const st=lay(starD(38),'#a8483a',.78,.03);st.position.x=.42;tur.add(st);b.add(tur);b.position.y=0;for(const k of[-1,1])b.add(disc(.17,C.cream,{x:k*1.35,y:1.16,z:3.36}));t.scale.setScalar(TS);lane.add(t);return{t,b};});lane.add(tread);
  // the man: seen from behind, white shirt, dark trousers, a bag in each hand
  const man=new THREE.Group(),W='#fffaf0',K='#1d1a1c',leg=k=>{const u=group([paper(limbD(22,17,205),K),paper('M-18 0H18V24H-20Z',K,{y:-2.0})],{x:k*.24,z:-.05});return u;},l0=leg(-1),l1=leg(1),up=new THREE.Group();up.add(paper('M-58 -178C-34 -196 34 -196 58 -178L56 12C30 20 -30 20 -56 12Z',W,{depth:.1}),paper('M-15 -186H15V-214H-15Z','#c79a74',{z:-.02}),paper('M0 -300C34 -300 46 -276 44 -250C42 -222 24 -204 0 -204C-24 -204 -42 -222 -44 -250C-46 -276 -34 -300 0 -300Z',K,{z:.03,depth:.12}));
  const tail=paper('M-56 -6H56L64 34C30 22 -28 40 -60 26Z',W,{z:.03});up.add(tail);
  const arm=(k,c)=>{const a=group([paper(limbD(17,13,80),W),paper(limbD(12,10,70),'#c79a74',{y:-.78,z:-.02})],{x:k*.56,y:1.66,z:.14}),bag=group([paper('M-6 0C-16 30 -34 44 -36 66L-44 150C-20 164 24 164 46 150L36 66C34 44 16 30 6 0Z',c,{depth:.12})],{y:-1.55,z:.03});a.add(bag);up.add(a);return{a,bag};},a0=arm(-1,W),a1=arm(1,'#dccbb0');man.add(l0,l1,up);man.scale.setScalar(.56);g.add(man);
  // far away something still burns; thin smoke leans with the wind
  const fl=flame(5),smoke=[...Array(12)].map((_,i)=>{const m=disc(1,'#a08a7e',{depth:.03});m.castShadow=false;g.add(m);return m;});g.add(fl);
  const dust=[...Array(12)].map((_,i)=>{const m=disc(1,'#c79f8c',{depth:.03});m.rotation.x=-.6;g.add(m);return m;}),scrap=[0,1,2,3,4].map(i=>{const m=paper('M-40 -26L34 -32L42 22L-30 30Z',[C.cream,'#d9c3a6','#a8483a'][i%3],{depth:.01});g.add(m);return m;});
  return{group:g,update(b,S){const t=b*PER,rk=ring(b,STOP,{f:.85,d:1.15});let n=0;
    T.forEach((q,i)=>{const d=go(b,i),z=-1.4-i*14.6-d;q.t.position.set(0,0,z);const brake=clamp((b-(STOP+i*.16)+1)/1)*(b<STOP+i*.16)*.035;q.b.rotation.x=brake+.075*ring(b,STOP+i*.16,{f:.85,d:1.3})+(d>0)*.006*Math.sin(t*50+i);q.b.position.y=(d>0)*.02*Math.sin(t*60+i*2);
     for(const k of[-1,1])for(let j=0;j<26;j++){const L=6.0,R=.58,P=2*L+6.283*R;let s=((j/26*P-d/TS)%P+P)%P,y,zz,a;if(s<L){y=0;zz=-L/2+L-s;a=0;zz=L/2-s;}else if(s<L+3.1416*R){const p=(s-L)/R;zz=-L/2-Math.sin(p)*R;y=R-Math.cos(p)*R;a=p;}else if(s<2*L+3.1416*R){zz=-L/2+(s-L-3.1416*R);y=2*R;a=0;}else{const p=(s-2*L-3.1416*R)/R;zz=L/2+Math.sin(p)*R;y=R+Math.cos(p)*R;a=p;}O.position.set(k*1.55*TS,(y+.02)*TS,z+(zz)*TS*1.06);O.rotation.set(a,0,0);O.scale.setScalar(TS);O.updateMatrix();tread.setMatrixAt(n++,O.matrix);}});tread.instanceMatrix.needsUpdate=true;
    // he walks in with four steps and stands before the steel arrives
    const w=clamp((b-55.7)/1.5),x=lerp(-9.5,0,1-Math.pow(1-w,1.35)),st=(w<1)*Math.sin((b-55.7)*7.4)*Math.min(1,(1-w)*3),wind=.5+.5*noise(t*1.7,3);man.position.set(-3.1+x,1.18+.05*Math.abs(st),8.3);man.rotation.set(-.30,-.1*(1-w),-.05*(1-w)*2);
    l0.rotation.z=.42*st-.04;l1.rotation.z=-.42*st+.04;up.rotation.z=-.03*rk+.012*noise(t*1.1,8);tail.rotation.z=.05*noise(t*4,2);tail.scale.set(1+.10*wind,1+.35*wind*Math.abs(noise(t*5,4)),1);
    const wave=ease(59.0,59.45,b,2)*(1-ease(59.95,60.4,b,2));a0.a.rotation.z=-.10-.35*st+.04*noise(t*1.4,5);a1.a.rotation.z=.10-.35*st+wave*(.95+.22*Math.sin((b-59)*9));for(const[a,s]of[[a0,1],[a1,2]])a.bag.rotation.z=-a.a.rotation.z+.10*noise(t*2.2,s)+.16*wind*.6+.25*ring(b,57.2,{f:.9,d:1.1});
    fl.set(b,{x:-7.4,y:0,z:-24,s:1.7,lean:-.5,k:1});smoke.forEach((m,i)=>{const u=((i/12+t*.13)%1+1)%1;m.position.set(-7.4+u*u*8,2.6+u*8,-24.5-i*.12);m.scale.setScalar(.35+1.5*u);m.rotation.z=i;});
    dust.forEach((m,i)=>{const k=clamp((b-STOP+.15)/1.5),s=i%2?1:-1;m.position.set(-1.6+s*(2.6+i*.12+k*1.6),.25+k*(.5+.1*(i%4)),4.7+(i%3)*.3-i*.45);m.scale.setScalar(Math.max(1e-3,2.6*k*(1-k)*(.5+.1*(i%5))));});
    scrap.forEach((m,i)=>{const u=((t*.16*(1+.2*i)+i*.23)%1+1)%1;m.position.set(-12+u*26,.3+.8*Math.abs(Math.sin(u*14+i)),10-i*7+2*Math.sin(u*5));m.rotation.set(u*30+i,u*9,u*17);});
    Object.assign(S,{bg:'#cbb8a0',fog:[58,175],key:[-3,6.4,13],keyK:2.7,keyC:'#fff0dc',keyAt:[0,0,-6],amb:.95,ambC:'#cdd3dc',ground:'#9a6a5c',fire:[-7.4,2.5,-21],fireK:1.1,fireShadow:false,shadow:26,lens:.10,half:.26,vig:1.15});}};}};
