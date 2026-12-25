// 46.8-48.9 Winter. We look down on him like everybody who walks past; on 48 he looks up and we are at the height of his eyes.
import {THREE,C,paper,rect,disc,group,text,flame,sparks,embers,ease,out,smooth,ring,pulse,lerp,clamp,rng,noise,music,unlit,circD,PER} from '../kit.js';
import {limbD} from '../people.js';
const HIT=48,SK='#a8714a',SK2='#945f3c',SK3='#ba8259',OL='#6a6f4a',OL2='#585c3e',OL3='#7d8359',GR='#b9b3a6',GR2='#d6d1c5',GR3='#8f897d';
export default{in:46.8,out:48.9,rig:{f:2.3,d:.68,hand:.8,kick:.7,carry:.3},
 cam:b=>{const d=ease(46.95,47.95,b,2.4),up=Math.pow(clamp((b-48.72)/.18),2);return{p:[lerp(2.4,.15,d),lerp(9.5,1.0,d)+up*2,lerp(19.5,18.4,d)-.5*smooth(48,48.7,b)],t:[lerp(.1,0,d),lerp(-.9,.4,d)+up*4,lerp(1,0,d)],roll:.07*(1-d)};},
 build(){const g=new THREE.Group(),r=rng(19);
  // street: cold blue planes, a torn banner from a parade long ago
  g.add(rect(90,60,'#3b5680',{z:-24}));for(let i=0;i<7;i++){const h=9+r()*9,w=5+r()*2,x=-18+i*6;g.add(rect(w,h,i%2?'#2c4468':'#34507a',{x,y:-9+h/2+4,z:-19+i%2}));}
  for(const[x,y]of[[-11.5,3],[-11.5,.2],[8,5],[10,2.2],[-6,8],[6,9.5]])g.add(rect(1.1,1.7,'#e8d6a0',{x,y,z:-17.8,glow:.25}));
  const ban=group([paper('M-560 -95L440 -110L420 -60L462 -20L430 30L450 88L-560 100Z','#c9bfa8',{depth:.03}),text('WELCOME HOME',{h:1.15,color:'#3a4d6b',z:.1,x:-.7,spacing:4})],{x:-.1,y:9.6,z:-9,rot:.05});g.add(ban);
  const lamp=group([rect(.35,24,'#141d2b'),paper('M-90 0C-80 -60 80 -60 90 0Z','#141d2b',{y:12,z:.05}),disc(.5,'#f3e4b4',{y:11.9,z:-.05,glow:1.1})],{x:6.6,y:-3,z:-13});g.add(lamp);
  // the man
  const man=new THREE.Group(),coat=new THREE.Group(),head=new THREE.Group();man.add(coat,head);g.add(man);
  coat.add(paper('M-520 1700C-540 260 -400 130 -190 70L190 70C400 130 540 260 520 1700Z',OL,{z:-.7,depth:.15}),
   paper('M-150 40H150L120 420H-120Z','#5d5a57',{z:-.5}),paper('M-150 60C-60 120 60 120 150 60L160 130C60 190 -60 190 -160 130Z','#73706b',{z:-.42}),
   paper('M-200 40L-110 60C-120 190 -70 330 -10 460L-20 1700H-330C-360 600 -330 200 -300 90Z',OL2,{z:-.34,depth:.1}),paper('M200 40L110 60C120 190 70 330 10 460L20 1700H330C360 600 330 200 300 90Z',OL2,{z:-.30,depth:.1}),
   paper('M-215 -30L-120 60L-80 290L-250 190L-330 90Z',OL3,{z:-.16,depth:.08}),paper('M215 -30L120 60L80 290L250 190L330 90Z',OL3,{z:-.12,depth:.08}));
  coat.add(rect(1.75,.40,'#2a2c1d',{x:2.3,y:-2.42,z:-.04}),text('U.S. ARMY',{h:.27,color:GR2,x:2.3,y:-2.42,z:.05}));
  // medal: the ribbon is the Vietnam Service ribbon (yellow, green edges, three red stripes)
  const medal=group([rect(.86,.95,'#dcb93f',{y:-.45}),rect(.12,.95,'#2f6a45',{x:-.37,y:-.45,z:.05,depth:.04}),rect(.12,.95,'#2f6a45',{x:.37,y:-.45,z:.05,depth:.04}),...[-1,0,1].map(i=>rect(.07,.95,'#b3271c',{x:i*.14,y:-.45,z:.05,depth:.04})),disc(.47,'#a87a35',{y:-1.32,z:.03,depth:.08}),disc(.36,'#d3a556',{y:-1.32,z:.13,depth:.03})],{x:1.6,y:-2.68,z:.12,s:.85});coat.add(medal);
  // head, origin between the eyes; the layers are far apart in z so that tilting the head really moves the features
  head.position.set(0,2.75,.2);const H=new THREE.Group();H.position.y=1.2;const pivot=new THREE.Group();pivot.position.y=-1.2;pivot.add(H);head.add(pivot);const add=(...m)=>H.add(...m);
  add(paper('M-190 -20C-246 -40 -250 70 -188 84Z',SK2,{z:-.2}),paper('M190 -20C246 -40 250 70 188 84Z',SK2,{z:-.2}),paper('M0 -215C150 -215 208 -110 203 10C198 130 130 250 0 270C-130 250 -198 130 -203 10C-208 -110 -150 -215 0 -215Z',SK,{z:0,depth:.12}));
  const beard=group([paper('M-212 -6C-226 130 -206 250 -150 318L-138 298L-112 356L-92 330L-58 392L-34 360L0 412L34 360L58 392L92 330L112 356L138 298L150 318C206 250 226 130 212 -6C196 74 160 118 112 108C60 78 -60 78 -112 108C-160 118 -196 74 -212 -6Z',GR3,{z:.18,depth:.06}),paper('M-196 60C-190 200 -140 270 -104 300L-86 276L-50 336L-26 306L0 352L26 306L50 336L86 276L104 300C140 270 190 200 196 60C170 124 130 136 100 126C50 104 -50 104 -100 126C-130 136 -170 124 -196 60Z',GR,{z:.28,depth:.05})]);add(beard);
  for(let i=0;i<9;i++){const x=(i-4)*30;add(paper(`M${x-5} ${176+4*Math.abs(i-4)}C${x-2+(i-4)*3} 215 ${x+(i-4)*3} 245 ${x+(i-4)*4} ${290-7*Math.abs(i-4)}C${x+7+(i-4)*3} 240 ${x+7} 205 ${x+5} ${176+4*Math.abs(i-4)}Z`,i%2?GR2:GR3,{z:.37,depth:.015,bevel:false}));}
  const mouth=group([paper('M-46 0C-18 -10 18 -10 46 0C26 28 -26 28 -46 0Z','#3c1712',{z:0,depth:.02}),paper('M-38 12C-16 6 16 6 38 12C22 36 -22 36 -38 12Z','#8c4a3a',{z:.04,depth:.03})],{y:-1.36,z:.40});
  add(mouth,paper('M0 84C-36 62 -112 78 -148 146C-104 130 -56 144 0 130C56 144 104 130 148 146C112 78 36 62 0 84Z',GR2,{z:.48,depth:.05}));
  add(paper('M-58 34C-92 52 -118 80 -124 118C-134 76 -104 42 -62 20Z',SK2,{z:.30,depth:.02}),paper('M58 34C92 52 118 80 124 118C134 76 104 42 62 20Z',SK2,{z:.30,depth:.02}));
  add(paper('M-24 -62C-24 -4 -62 26 -56 60C-46 86 -20 74 0 84C20 74 46 86 56 60C62 26 24 -4 24 -62C10 -72 -10 -72 -24 -62Z',SK3,{z:.24,depth:.05}),paper('M-40 66C-32 56 -20 60 -16 72C-24 78 -36 76 -40 66ZM40 66C32 56 20 60 16 72C24 78 36 76 40 66Z','#4a2415',{z:.31,depth:.01,bevel:false}));
  for(const y of[-128,-106])add(paper(`M-92 ${y+8}C-40 ${y-8} 40 ${y-8} 92 ${y+8}C40 ${y} -40 ${y} -92 ${y+8}Z`,SK2,{z:.15,depth:.02}));
  H.traverse(o=>{if(o!==H)o.castShadow=false;});
  const eyes=[-1,1].map(k=>{const e=group([],{x:k*.90,y:.22,z:.2});e.add(paper('M-68 0C-56 -48 56 -48 68 0C56 50 -56 50 -68 0Z',SK2,{z:-.04,depth:.03}),paper('M-52 4C-30 -30 30 -30 52 4C30 30 -30 30 -52 4Z','#f3ead8',{depth:.02,bevel:false}));
   const pu=group([disc(.25,'#3b2013',{depth:.01,bevel:false}),disc(.15,'#0d0706',{z:.02,depth:.01,bevel:false})],{z:.03});const fl=paper('M0 4C-4 2 -4 -2 0 -7C4 -2 4 2 0 4Z',unlit('#ff8a22',1.1),{z:.045,depth:.005,bevel:false,x:.09,y:-.11});fl.userData.own=[];fl.castShadow=false;const w=disc(.06,unlit('#fff6e0',1.4),{z:.05,x:-.07,y:.09,depth:.005,bevel:false});w.userData.own=[];pu.add(fl,w);e.add(pu);
   const lid=paper('M-62 0C-44 -46 44 -46 62 0L60 10C36 -14 -36 -14 -60 10Z',SK,{z:.10,depth:.03}),lid2=paper('M-60 -34H60L56 14C30 24 -30 24 -56 14Z',SK,{z:.09,depth:.01,bevel:false}),line=paper('M-60 10C-36 -15 36 -15 60 10L58 15C34 -9 -34 -9 -58 15Z','#2a130c',{z:.14,depth:.01,bevel:false}),low=paper('M-58 6C-34 34 34 34 58 6L64 14C44 52 -44 52 -64 14Z',SK,{z:.10,depth:.02}),bag=paper('M-50 40C-26 62 26 62 50 40C28 72 -28 72 -50 40Z',SK2,{z:.09,depth:.03});e.add(lid,line,lid2,low,bag);
   for(const j of[-1,0,1])e.add(paper('M0 -2L34 0L0 3Z',SK2,{x:k*.70,y:.02,z:.0,rot:(k>0?0:Math.PI)+k*j*.35,depth:.03}));
   const br=paper('M-66 6C-50 -30 26 -40 68 6C40 -10 -10 -12 -62 26Z',GR,{x:k*.92,y:.80,z:.34,depth:.06});br.scale.x=k;e.traverse(o=>{o.castShadow=false;});add(e,br);return{e,pu,lid,lid2,line,br,k};});
  add(paper('M-222 -100C-244 -290 -120 -352 0 -352C120 -352 244 -290 222 -100Z','#37453f',{z:.14,depth:.22}),paper('M-236 -84C-244 -150 -238 -176 -222 -188C-110 -226 110 -226 222 -188C238 -176 244 -150 236 -84C124 -138 -124 -138 -236 -84Z','#465750',{z:.44,depth:.14}));
  for(let i=-6;i<=6;i++)add(paper(`M${i*34-3} ${-126+i*i*.95}L${i*35-3} ${-206+i*i*.6}H${i*35+4}L${i*34+4} ${-126+i*i*.95}Z`,'#33413b',{z:.60,depth:.02,bevel:false}));
  add(paper('M-150 -300C-130 -352 -60 -372 0 -366C70 -376 130 -350 152 -300C110 -326 80 -300 40 -322C0 -300 -40 -326 -80 -304C-110 -322 -130 -300 -150 -300Z','#e9eef2',{z:.40,depth:.12}));
  coat.add(paper('M-470 190C-430 110 -330 80 -250 70C-300 110 -330 100 -360 140C-400 130 -430 170 -470 190Z','#e9eef2',{z:-.5,depth:.1}),paper('M470 190C430 110 330 80 250 70C300 110 330 100 360 140C400 130 430 170 470 190Z','#e9eef2',{z:-.5,depth:.1}));
  // hands in cut-off gloves
  const mkHand=k=>{const h=group([paper(limbD(74,58,330),OL,{z:-.1,rot:k*.62,depth:.14}),paper('M-54 40C-62 -30 -50 -78 0 -84C50 -78 62 -30 54 40Z','#2f2b2d',{z:.02,depth:.12})]);const fs=[-1.5,-.5,.5,1.5].map((q,i)=>{const f=group([paper(limbD(15,12,92-8*Math.abs(q)),SK3,{rot:Math.PI,depth:.10}),paper(limbD(17,16,30),'#2f2b2d',{rot:Math.PI,z:.03,depth:.12})],{x:q*.27,y:.70-.05*q*q,z:.05+i*.01,rot:-q*.10});h.add(f);return f;});h.add(paper(limbD(17,13,80),SK3,{rot:Math.PI+k*-.95,x:-k*.42,y:.0,z:.16,depth:.1}));h.userData.fs=fs;h.position.set(k*2.2,-4.75,3);g.add(h);return h;};const hs=[mkHand(-1),mkHand(1)];
  // the barrel
  const bar=group([paper('M-235 0C-235 -34 235 -34 235 0L228 620H-228Z','#4a3a35',{depth:.3}),paper('M-246 -4C-246 -46 246 -46 246 -4C246 38 -246 38 -246 -4Z','#6b4c3c',{z:.33}),paper('M-215 -6C-215 -36 215 -36 215 -6C215 22 -215 22 -215 -6Z',unlit('#ff7a1c',1.7),{z:.40,depth:.02}),paper('M-232 170C-120 200 120 200 232 170V196C120 226 -120 226 -232 196Z','#6b4c3c',{z:.33}),...[-1.3,0,1.3].map(x=>disc(.17,unlit('#ff8a22',2),{x,y:-1.05+.08*Math.abs(x),z:.34,depth:.02}))],{y:-5.5,z:2.2});bar.traverse(o=>{if(o.material?.isMeshBasicMaterial)o.userData.own=[];});g.add(bar);
  const fl=flame(19),em=embers(46,{w:7,h:18,d:4,size:.06,rise:3}),sp=sparks({at:48.5,n:46,v:12,up:20,g:2,size:.035,life:2,spread:2.6,dir:1.57});g.add(fl,em,sp);
  // passers-by: only coats and legs
  const passer=(cs,cp,cb)=>{const p=group([paper('M-150 -520C-60 -560 80 -560 150 -520L215 40H-205Z',cs,{z:.1,depth:.1})]),L=[0,1].map(i=>{const l=group([paper(limbD(74,46,560),cp),paper('M-46 540H50V575L120 596C130 626 110 630 90 630H-50Z',cb,{z:.02})],{z:-.1*i});p.add(l);return l;});p.userData.L=L;g.add(p);return p;};
  const PS=[[passer('#8a94a6','#4a5468','#1a1d26'),46.86,1,42,7.0],[passer('#c39a62','#5a4a42','#241c1a'),47.28,-1,44,7.8],[passer('#5d7394','#38445c','#1a1d26'),47.60,1,54,6.6]];
  const n=170,sn=new THREE.InstancedMesh(new THREE.CircleGeometry(1,7),unlit('#dfe9f2',.8),n),O=new THREE.Object3D(),Q=[...Array(n)].map(()=>[r(),r(),r(),r()]);sn.userData.own=[];g.add(sn);
  return{group:g,update(b,S){const t=b*PER,ey=ease(47.52,47.78,b,2),hd=ease(47.62,48,b,2.2),nod=ring(b,48,{f:1.6,d:3.2}),br=Math.sin(t*3.2);
    man.position.y=.05*br;man.position.x=.03*noise(t*9);man.rotation.z=.02*(1-hd);head.position.y=2.75+.03*br-.55*(1-hd);pivot.rotation.x=lerp(.36,-.03,hd)-.07*nod;head.rotation.z=lerp(.10,-.025,hd)+.012*noise(t*2,3);
    const bl=Math.max(0,1-Math.abs(b-47.60)/.09),op=lerp(.42,1,ey)*(1-bl);eyes.forEach(({pu,lid,lid2,line,br:q,k})=>{pu.position.x=lerp(-.02*k,0,ey);pu.position.y=lerp(-.13,.01,ey)+.004*noise(t*8,k);const dy=-.30*(1-op);lid.position.y=dy;line.position.y=dy;lid2.position.y=.20+dy*.95;q.rotation.z=k*lerp(-.02,-.20,hd);q.position.y=.80+.09*hd;});
    mouth.scale.set(.9,.5+.06*br+.2*pulse(b,48.05,3),1);
    const wind=PS.reduce((a,[,at,d])=>a+d*Math.exp(-Math.pow((b-at-.28)/.16,2)),0);hs.forEach((h,i)=>{const k=i?1:-1;h.position.set(k*(i?2.3:1.95)-k*.10*Math.sin(t*5+i),(i?-4.95:-4.75)+.08*Math.sin(t*4+i*2)+.15*hd,3);h.rotation.z=k*(.16+.05*Math.sin(t*5+i));h.userData.fs.forEach((f,j)=>{f.rotation.z=-(j-1.5)*(.11+.05*Math.sin(t*6+i))+.07*Math.sin(t*8+j*.9+i);f.scale.y=1-.10*(.5+.5*Math.sin(t*8-j*.8+i*2));});});
    const k=1+.18*noise(t*8,4)+.3*pulse(b,48,2.5)+.7*smooth(48.6,48.88,b);fl.set(b,{x:0,y:-5.45,z:2.75,s:1.75,k:k*.95,lean:.75*wind+.12*noise(t*3)});em.set(b,.9);em.position.set(0,2,2);sp.set(b,{x:0,y:-4,z:3});
    medal.rotation.z=.10*Math.sin(t*4)+.35*nod+.12*wind;ban.rotation.z=.05+.02*Math.sin(t*3)+.03*wind;
    PS.forEach(([p,at,d,v,z],i)=>{const u=(b-at)*v-13;p.visible=Math.abs(u)<17;p.position.set(d*u,1.7+.25*Math.abs(Math.sin(u*.55)),z);p.scale.set(d,1,1);p.userData.L.forEach((l,j)=>{l.rotation.z=.62*Math.sin(u*.55+j*Math.PI);});});
    for(let i=0;i<n;i++){const q=Q[i],z=-14+q[2]*(17),y=14-((q[1]*28+t*(5+4*q[3]))%28);O.position.set((q[0]-.5)*26+1.2*noise(t*.8+i,2)+wind*.6*q[3],y,z);O.scale.setScalar(.05+.07*q[3]);O.updateMatrix();sn.setMatrixAt(i,O.matrix);}sn.instanceMatrix.needsUpdate=true;
    Object.assign(S,{bg:'#3b5680',key:[-9,8,12],keyK:1.5,keyC:'#b4cdf0',amb:1.0,ambC:'#a9bfe0',ground:'#6a5040',fire:[.2,-2.2,5.4],fireK:.85+.25*k+.1*noise(t*10,7),fireC:'#ffa860',lens:.13,focus:18,shadow:13,vig:1.1});}};}};
