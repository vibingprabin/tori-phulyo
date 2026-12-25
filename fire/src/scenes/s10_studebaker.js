// 24.75-26.35 The flash bulb is a headlamp. The bullet-nosed car races at the lens, brakes on 26, bows, and its own exhaust flame flies past it.
import {THREE,C,paper,rect,disc,group,text,flame,sparks,unlit,mat,ease,out,smooth,slam,ring,pulse,lerp,clamp,rng,noise,PER} from '../kit.js';
import {simulate,at} from '../rig.js';
const HIT=26,V=30,A0=25.55,H=[4.72,1.72,1.45];
const road=b=>{const x=b-24.75;if(b<A0)return V*x;const u=Math.min(1,(b-A0)/(HIT-A0));return V*(A0-24.75)+V*(HIT-A0)*(u-u*u*.5);};
const RIG={f:3.2,d:.68,bank:.012,kick:.7,carry:0,hand:1.3},CAM=b=>{const a=ease(24.72,25.35,b,2.2),w=ease(25.98,26.36,b,2.2),br=smooth(25.7,26,b);return{p:[lerp(H[0]+3.1,12.2-.9*br,a),lerp(H[1],.95,a),lerp(H[2],5.9,a)],t:[lerp(lerp(H[0],1.0+1.7*br,a),19,w),lerp(lerp(H[1],2.7,a),2.4,w),lerp(lerp(H[2],.5,a),-9,w)],roll:.10*a*(1-w),fov:lerp(40,67,a)};};
export default{in:24.75,out:26.35,rig:RIG,cam:CAM,
 build(){const me={in:24.75,out:26.35,cam:CAM,rig:RIG};simulate([me]);const v3=(x,y,z)=>new THREE.Vector3(x,y,z),onScreen=(b,nx,ny,D)=>{const c=at(me,b),p=v3(c[0],c[1],c[2]),f=v3(c[3],c[4],c[5]).sub(p).normalize(),R=v3().crossVectors(f,v3(0,1,0)).normalize(),U=v3().crossVectors(R,f),h=D*Math.tan(c[7]*Math.PI/360);return{v:p.addScaledVector(f,D).addScaledVector(R,nx*h*.5625).addScaledVector(U,ny*h),yaw:Math.atan2(-f.x,-f.z)};},g=new THREE.Group(),r=rng(50),own=m=>{m.userData.own=[];return m;},T='#2b8c88',T2='#1f6f73',CH='#efe6d2',DK='#1c2426';
  // land
  const flat=(w,h,c,x,y,z)=>{const m=rect(w,h,c,{x,y,z,depth:.02});m.rotation.x=-Math.PI/2;g.add(m);return m;};flat(260,160,'#d9b06a',0,-.08,-60);flat(260,15,'#4a4343',0,-.03,1.2);flat(260,.35,CH,0,0,-5.6);
  const loop=(o,L,x0,k=1,c=0)=>({o,L,x0,k,c}),mv=[];for(let i=0;i<16;i++){mv.push(loop(flat(3,.32,C.gold,0,.0,4.2),112,i*7));}
  for(let i=0;i<5;i++){const h=9+r()*10,w=12+r()*9,c=['#c98573','#b56f66','#d59a84'][i%3],m=group([paper(`M${-w*50} 0L${-w*40} ${-h*62}L${-w*30} ${-h*66}L${-w*27} ${-h*100}H${w*22}L${w*27} ${-h*70}L${w*38} ${-h*64}L${w*50} 0Z`,c,{depth:.4}),paper(`M${-w*42} ${-h*40}L${w*42} ${-h*44}L${w*44} ${-h*32}L${-w*44} ${-h*26}Z`,'#e6b79c',{z:.45,depth:.1})],{z:-46-(i%2)*8,y:-.2});g.add(m);mv.push(loop(m,140,i*28,.12));}
  const pole=()=>group([rect(.34,15,'#5c4032',{y:7.5}),rect(3.6,.3,'#5c4032',{y:13.6,z:.1}),rect(2.6,.26,'#5c4032',{y:12.6,z:.1})]);for(let i=0;i<7;i++){const p=pole();p.position.z=-9;p.rotation.y=.9;g.add(p);mv.push(loop(p,98,i*14));}
  for(const y of[12.8,13.8])g.add(rect(200,.06,'#5c4032',{y,z:-9}));
  // the town where these cars were built
  const sign=group([rect(.4,9,'#5c4032',{x:-3.6,y:4.5}),rect(.4,9,'#5c4032',{x:3.6,y:4.5}),rect(9.4,3.6,C.cream,{y:9.4,z:.1,depth:.2}),rect(9.0,3.2,'#24505a',{y:9.4,z:.34,depth:.04}),text('SOUTH BEND',{h:1.35,color:C.cream,y:9.4,z:.45,glow:.15})],{z:-10});sign.rotation.y=.72;g.add(sign);
  for(let i=0;i<9;i++){const m=paper('M-60 0C-60 -40 -30 -60 -10 -44C0 -80 40 -70 40 -40C70 -40 70 0 60 0Z','#8a8a4a',{z:-7.2-(i%3),s:.012+.008*(i%3)});g.add(m);mv.push(loop(m,90,i*10+3));}
  // car: x forward, ground at y = 0
  const car=new THREE.Group(),body=new THREE.Group();body.position.y=.8;car.add(body);g.add(car);const B=(d,c,z0,z1,o={})=>{const m=paper(d,c,{depth:z1-z0,z:z0,y:-.8,seg:14,...o});body.add(m);return m;};
  B('M-480 -62C-506 -130 -470 -186 -360 -200L190 -216V-50H-470Z',T,-1.9,1.9);                                       // tail and doors
  for(const k of[-1,1])B('M150 -216C300 -232 440 -226 464 -178C478 -150 474 -100 462 -56H150Z',T,k*1.45-.47,k*1.45+.47); // front wings
  B('M150 -218C260 -262 400 -258 462 -226L470 -90H150Z',T2,-.84,.84);B('M150 -120H452V-52H150Z',T2,-1.2,1.2);
  B('M-400 -196C-330 -220 -290 -338 -170 -350H30C100 -346 140 -270 178 -206Z',T2,-1.42,1.42);B('M-290 -322C-250 -352 -210 -362 -160 -364H20C60 -362 84 -346 100 -322Z',T,-1.5,1.5);
  const side=(d,c,z,o={})=>paper(d,c,{y:-.8,z,depth:.03,...o});
  for(const k of[-1,1]){const z=k>0?1.46:-1.5;body.add(side('M-60 -218H128C100 -290 70 -322 26 -324H-60Z','#f7ecc9',z),side('M-78 -218H-190V-320C-160 -326 -110 -326 -78 -326Z','#f7ecc9',z),side('M-204 -218H-270V-290L-204 -316Z','#f7ecc9',z),side('M-284 -218H-352C-330 -240 -310 -262 -284 -282Z','#f7ecc9',z));const z2=k>0?1.93:-1.96;body.add(side('M-470 -128L456 -150V-138L-470 -114Z',CH,z2),side('M-64 -214H-60V-70H-64ZM-196 -210H-192V-70H-196Z',T2,z2),side('M-90 -172H-116V-164H-90Z',CH,z2+.02));for(const x of[-2.85,2.95])body.add(paper('M-96 40C-96 -100 96 -100 96 40Z',DK,{x,y:-.22,z:z2+.01,depth:.02}));}
  // driver with a hat
  body.add(paper('M-34 60C-40 10 -20 -4 0 -4C-30 -20 -28 -62 4 -62C34 -62 34 -20 14 -4C34 0 44 20 44 60ZM-46 -50H52V-60C40 -62 36 -92 4 -90C-28 -92 -30 -62 -46 -60Z','#3a2a2a',{x:.35,y:1.95,z:1.50,depth:.02}));
  // face of the car, looking to +x
  const F=new THREE.Group();F.rotation.y=Math.PI/2;F.position.set(4.66,-.8,0);body.add(F);const lathe=(pts,c)=>{const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),36),mat(c));m.rotation.x=Math.PI/2;m.castShadow=m.receiveShadow=true;const q=new THREE.Group();q.add(m);return q;};
  const nose=group([lathe([[.80,-.2],[.90,0],[.90,.16],[.78,.22],[.70,.10]],CH),disc(.72,DK,{z:.05}),lathe([[.56,0],[.55,.22],[.48,.55],[.34,.86],[.18,1.04],[0,1.10]],CH),lathe([[.565,.16],[.575,.20],[.565,.26]],C.red)],{y:1.72,z:.02});F.add(nose);
  const lampM=new THREE.MeshStandardMaterial({color:'#ffe9b0',emissive:'#ffdc90',emissiveIntensity:.8,roughness:.9});for(const k of[-1,1]){F.add(group([disc(.50,CH,{depth:.12}),own(disc(.42,lampM,{z:.14,depth:.03}))],{x:k*1.45,y:1.72,z:.02}));F.add(rect(.92,.52,DK,{x:k*1.12,y:.92,z:.06}));for(let i=0;i<3;i++)F.add(rect(.88,.07,CH,{x:k*1.12,y:.76+i*.17,z:.13,depth:.05}));}
  F.add(rect(4.2,.30,CH,{y:.50,z:.30,depth:.16,r:.12}),rect(1.35,.56,C.gold,{y:.52,z:.5,depth:.04}),text('5·09·49',{h:.32,color:C.ink,y:.52,z:.58}));
  const ws=new THREE.Group();ws.rotation.y=Math.PI/2;ws.position.set(1.20,1.98,0);const wg=group([rect(2.62,1.32,CH,{depth:.03}),rect(1.2,1.16,'#f7ecc9',{x:-.64,z:.05,depth:.02}),rect(1.2,1.16,'#f7ecc9',{x:.64,z:.05,depth:.02})]);wg.rotation.x=-.70;ws.add(wg);body.add(ws);
  // wheels
  const wheels=[];for(const x of[-2.85,2.95])for(const k of[-1,1]){const w=group([disc(.80,'#171313',{depth:.36}),disc(.60,C.white,{z:.38,depth:.02}),disc(.40,CH,{z:.42,depth:.03}),paper('M-5 -38H5V38H-5ZM-38 -5H38V5H-38Z',T2,{z:.47,depth:.02}),disc(.13,C.red,{z:.5,depth:.03})],{x,y:.8,z:k>0?1.62:-1.98});car.add(w);wheels.push(w);}
  car.add(paper('M-60 -9H10V9H-60Z','#8d877b',{x:-4.1,y:.6,z:2.0,depth:.18}));
  const lf=flame(5),ef=flame(11),dust=[...Array(16)].map((_,i)=>{const m=disc(.5+.15*(i%4),['#efd9a8','#e3c48a','#f6e7c4'][i%3],{depth:.03});g.add(m);return m;}),lines=[...Array(12)].map((_,i)=>{const m=rect(5+3*(i%3),.05+.03*(i%2),'#fbf0d2',{y:1.0+i*.75,z:-3.2-(i%4),depth:.01});m.castShadow=false;g.add(m);return m;}),sp=sparks({at:25.72,n:60,v:20,up:3,size:.05,dir:Math.PI-.25,spread:.7,color:'#fff0c0'});g.add(lf,ef,sp);
  return{group:g,update(b,S){const s=road(b),t=b*PER,c=ease(24.72,25.35,b,2.2),run=1-smooth(A0,HIT,b),br=smooth(A0,A0+.2,b)*(b<HIT?1:0);
    for(const m of mv){const x=((m.x0-s*m.k)%m.L+m.L)%m.L;m.o.position.x=x-m.L*.62;}sign.position.x=26-(s-road(24.75))*1.35;
    const dive=.045*smooth(A0,HIT-.05,b)*(b<HIT?1:0)+(b>=HIT?.045*Math.exp(-(b-HIT)*5)*Math.cos((b-HIT)*13):0);body.rotation.z=.035*c*run-dive;body.position.y=.8+.05*noise(t*16)*run-.10*smooth(A0,HIT,b)+.10*ring(b,HIT,{f:2.4,d:3});car.position.x=.35*slam(b,HIT,.4)-.25*ring(b,HIT,{f:1.6,d:3});for(const w of wheels)w.rotation.z=-Math.min(s,road(25.75))/.8;
    lf.set(b,{x:H[0]+.42+car.position.x,y:H[1]-.24+.05*noise(t*16)*run*c,z:H[2],s:lerp(.42,.001,smooth(24.98,25.2,b)),k:1});lf.rotation.y=lerp(Math.PI/2,.95,c);
    const e=smooth(25.82,26.12,b),w=onScreen(b,lerp(-1.1,.22,ease(25.85,26.3,b,1.8)),lerp(-.1,.25,smooth(25.9,26.3,b)),lerp(9,8,e)),q=v3(-4.7+car.position.x,.9,2.1).lerp(w.v,e).toArray();ef.set(b,{x:q[0],y:q[1],z:q[2],s:lerp(lerp(.3,2.4,smooth(24.85,25.15,b)),1.5,e),k:1.3+.25*noise(t*14)});ef.rotation.y=lerp(1.0,w.yaw,e);ef.rotation.z=lerp(.72+.14*noise(t*9),1.4,e);
    dust.forEach((m,i)=>{const u=((b*2.2+i/16)%1),v=clamp((b-A0)/.4);const f=i%2;m.position.set((f?2.4:-3.5)-u*(4*run+1.2)+car.position.x,.3+u*(.8+.7*v)*(1+.3*(i%3)),2.0+.12*(i%4)*u+.03*i);m.scale.setScalar(Math.max(1e-3,Math.sin(Math.PI*u)*(.34+.22*v)*c));m.rotation.y=.9;});
    lines.forEach((m,i)=>{m.position.x=20-((s*1.7+i*13.7)%50);m.scale.x=Math.max(1e-3,run);});sp.set(b,{x:3.2,y:.15,z:2.0});
    Object.assign(S,{bg:'#f6d58c',key:[9,13,10],keyK:2.5,keyC:'#fff0cf',amb:1.0,ambC:'#dfe9ee',ground:'#b98a5a',fire:[lerp(H[0]+1.4,q[0],smooth(25,25.2,b)),q[1]+.5,q[2]+1.0],fireK:.9,shadow:13,lens:.045,fog:[40,120],flash:.33*(1-smooth(24.75,24.95,b)),flashC:'#fff0c8'});}};}};
