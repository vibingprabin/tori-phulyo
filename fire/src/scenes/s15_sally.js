// 38.65-40.65 The arrow of the wheel is a space shuttle. Engines light on 39, boosters on 40, and a girl in the striped shirt sees somebody like her go up.
import {THREE,C,PER,paper,rect,disc,group,text,flame,sparks,ease,out,inn,smooth,ring,pulse,lerp,clamp,rng,noise,spring,circD} from '../kit.js';
import {person} from '../people.js';
const HIT=40,rise=b=>{const u=Math.max(0,b-HIT+.03)/.68;return 6.2*Math.pow(u,1.45);},PAD=-4.4;
export default{in:38.65,out:40.65,rig:{f:2.3,d:.62,bank:.012,hand:.8,kick:1.2,carry:.2},
 cam:b=>{const d=ease(38.75,39.55,b,2),r=rise(b);return{p:[lerp(0,.5,d),lerp(-.6,-3.8,d)+r*.30,lerp(17,23.5,d)-.6*inn(39.5,HIT,b)],t:[lerp(0,.05,d),lerp(-.6,-1.0,d)+r*.50,0],roll:.05*d*(1-smooth(HIT,40.4,b))};},
 build(){const g=new THREE.Group(),r=rng(83),W='#f7f3ea',K='#17161c';
  // the sky is still the wheel: 24 parts
  const sky=new THREE.Group(),two=['#c2187a','#4a1390'].map(c=>new THREE.Color(c)),cm=[];sky.position.set(0,.6,-24);const cols=['#1448c4','#1f8fe0','#1448c4','#19b3c9'];for(let i=0;i<24;i++){const a=i/24*6.2832,e=a+6.2832/24+.004,R=6500;sky.add(paper(`M0 0L${Math.cos(a)*R} ${Math.sin(a)*R}L${Math.cos(e)*R} ${Math.sin(e)*R}Z`,cols[i%4],{depth:.05,bevel:false,z:(i%2)*.06}));}g.add(sky);sky.children.forEach((m,i)=>{m.material=m.material.clone();m.userData.own=[];cm.push(m.material.color.clone());});
  g.add(rect(80,14,'#0d2a5c',{y:PAD-9.4,z:-9}),rect(60,14,'#123a78',{y:PAD-8.7,z:-3}),paper('M-3000 40C-600 10 -200 -20 200 0C500 14 900 -10 3000 30V1600H-3000Z','#0a1f49',{y:PAD-1.75,z:1.9}));
  // stack: tank (dull rust, never fire orange), two boosters, orbiter
  const sh=new THREE.Group();sh.add(paper('M0 -620C70 -560 100 -470 100 -400V300C100 350 -100 350 -100 300V-400C-100 -470 -70 -560 0 -620Z','#7d3b2a',{z:-.7,depth:.2}));for(const y of[-330,-60,200])sh.add(rect(2.0,.07,'#5d2a20',{y:-y/100,z:-.46,depth:.02}));
  for(const k of[-1,1])sh.add(paper('M0 -440C24 -410 46 -370 46 -330V420L62 470H-62L-46 420V-330C-46 -370 -24 -410 0 -440Z',W,{x:k*1.5,z:-.55,depth:.2}),rect(.92,.16,K,{x:k*1.5,y:2.6,z:-.30,depth:.03}),rect(.92,.16,K,{x:k*1.5,y:-3.1,z:-.30,depth:.03}));
  for(const k of[-1,1]){sh.add(paper(`M0 -150L${k*62} 40L${k*230} 262V318L0 330Z`,K,{z:-.12,depth:.08}),paper(`M0 -130L${k*54} 48L${k*206} 262V292L0 304Z`,W,{z:.0,depth:.08}));}
  sh.add(text('USA',{h:.42,color:K,x:-1.3,y:-2.62,z:.11}),paper('M0 -372C46 -366 70 -300 74 -230V330H-74V-230C-70 -300 -46 -366 0 -372Z',W,{z:.12,depth:.22}),paper('M0 -376C30 -372 48 -340 56 -306C30 -322 -30 -322 -56 -306C-48 -340 -30 -372 0 -376Z',K,{z:.37,depth:.05}),paper('M-46 -262L-30 -286L-4 -290V-258ZM46 -262L30 -286L4 -290V-258Z',K,{z:.37,depth:.04}),
   rect(1.04,3.5,'#dcd6cb',{y:.25,z:.36,depth:.03}),rect(.05,3.5,'#8d8a92',{y:.25,z:.41,depth:.02}),...[-1,0,1].map(i=>rect(1.04,.05,'#8d8a92',{y:.25+i*.9,z:.41,depth:.02})),...[-1,1].map(k=>paper('M0 -70C26 -60 34 -10 32 70H-32C-34 -10 -26 -60 0 -70Z','#cfc8bd',{x:k*.46,y:-2.75,z:.37,depth:.12})),paper('M0 -120L12 0V160H-12V0Z',K,{y:-1.9,z:.52,depth:.12}));
  for(const x of[-.5,0,.5])sh.add(paper('M-14 0H14L26 46H-26Z',K,{x,y:-3.3-(x?.12:0),z:x?.05:.3,depth:.12}));
  g.add(sh);const main=[-.5,0,.5].map((x,i)=>{const f=flame(20+i);f.rotation.z=Math.PI;g.add(f);return[f,x];}),boost=[-1.5,1.5].map((x,i)=>{const f=flame(30+i);f.rotation.z=Math.PI;g.add(f);return[f,x];}),big=flame(41);big.rotation.z=Math.PI;g.add(big);
  // launch tower. STS-7 left at 7:33 in the morning, 18 June 1983
  const T=new THREE.Group();T.position.set(4.0,PAD,-1.2);const tw=[];for(let i=0;i<8;i++)tw.push(`M-80 ${-i*130}L80 ${-(i+1)*130}V${-(i+1)*130+26}L-80 ${-i*130+26}Z`);T.add(...tw.map(d=>paper(d,'#b3123f')),paper('M-96 0H-66V-1060H-96ZM66 0H96V-1060H66Z','#d61a50',{z:.08}));const arm=group([rect(2.0,.3,'#d61a50',{x:-1.0})],{x:-.8,y:7.4,z:.1});T.add(arm);
  T.add(group([rect(2.5,1.9,K,{depth:.12}),text('STS-7',{h:.62,color:W,z:.16,y:.42,glow:.3}),text('7:33',{h:.58,color:'#ffe04a',z:.16,y:-.42,glow:.9})],{x:-.35,y:3.3,z:.3}));g.add(T);
  g.add(rect(5.4,.9,'#0b1730',{y:PAD-.75,z:-.6,depth:1}));
  // smoke: scalloped paper clouds that shoot out sideways
  const puff=(n,R)=>{let s='';for(let i=0;i<n;i++){const a=i/n*6.2832;s+=circD(R*(.42+.13*((i*7)%3)),Math.cos(a)*R*.62,Math.sin(a)*R*.5);}return s;},cl=[...Array(18)].map((_,i)=>{const k=i%2?1:-1,q=(i>>1)/8,m=new THREE.Group();const R=110+50*r();for(let j=0;j<6;j++){const a=j/6*6.2832+r();m.add(disc(R/100*(.5+.2*r()),['#ffffff','#ffd9e6','#f4c3dd'][i%3],{x:Math.cos(a)*R*.0062,y:Math.sin(a)*R*.0048,z:j*.05}));}m.userData={k,q,z:i%3===0?1.0+i*.02:-2.2+i*.12,s:.8+.5*r(),y:r()};g.add(m);return m;});
  // the girl. Her shirt is the family shirt
  const girl=person({skin:'#c98d63',hair:'#20120f',hairStyle:'bob',shirt:C.cream,stripes:C.red,sleeve:C.cream,child:1}),tails=[-1,1].map(k=>{const t=group([paper('M-10 -6C-40 20 -44 90 -8 128C22 100 32 30 10 -6Z','#20120f',{depth:.08}),disc(.14,'#ff2d87',{z:.1})],{x:k*.84,y:.30,z:-.05});girl.face.add(t);return t;});g.add(girl);
  const sp=sparks({at:HIT,n:110,v:15,up:2,size:.12,dir:Math.PI*1.5,spread:4.2});g.add(sp);
  return{group:g,update(b,S){const y=rise(b),t=b*PER,lit=smooth(38.8,39.05,b),go=out(HIT-.03,HIT+.25,b),sh1=(b<HIT?.05*lit*smooth(39,HIT,b):.05);
    const X=sh1*noise(t*38,1),Y=y+sh1*noise(t*41,2)-.10*pulse(b,39,4)*(b>39);sh.position.set(X,Y,0);sh.rotation.z=.012*noise(t*9,3)*go;
    for(const[f,x]of main){f.set(b,{x:x+X,y:Y-3.7,z:x?.08:.34,s:1.25+.75*go,k:1-.35*smooth(38.7,38.9,b)*(1-lit)+.3*pulse(b,39,3)});}for(const[f,x]of boost)f.set(b,{x:x+X,y:Y-4.5,z:-.4,s:.01+4.0*go,k:clamp((Y+1.5)/6,.15,1.15)*go+.01});big.set(b,{x:X,y:Y-3.9,z:-.9,s:.01+6.4*go,k:clamp((Y+1.9)/9,.12,1.2)*go+.01});
    sky.rotation.z=-.05*(1-out(38.6,39.3,b));sky.scale.setScalar(1+.05*go);{const q=smooth(38.7,39.05,b);sky.children.forEach((m,i)=>m.material.color.copy(two[i%2]).lerp(cm[i],q));}arm.scale.x=1-.8*ease(38.85,39.4,b,2);arm.rotation.z=0;
    cl.forEach((m,i)=>{const u=m.userData,a=out(38.95+u.q*.5,40.1,b)*.34+.9*out(HIT-.02,HIT+.75,b,2.5),s=u.s*(.02+1.15*a);m.scale.set(s,s,1);m.visible=a>.02;m.position.set(u.k*(.7+a*(1.1+u.q*4.6)),PAD-1.0+a*(.3+1.7*u.y*(.3+u.q)),u.z);m.rotation.z=u.k*-.5*a+.1*noise(t*2,i);});
    const gz=smooth(38.9,39.3,b),wind=go*(1+.3*noise(t*12,4));girl.set({x:-2.05,y:-10.15+.24*y+.18*spring(b,HIT,{f:1.4,d:.3})-.25*(1-out(38.8,39.4,b)),z:2.6,s:1.5,lean:.04+.05*go,head:-.10*gz+.13*go,headX:.45*gz,headY:.9*gz,look:[.75*gz,.95*gz],wide:1+.18*go,brow:.6*gz+.8*go,mouth:b<39.1?'smile':b<HIT?'oh':'open',open:1+.35*go,arms:[[-.25,.1],[.25,-.1]]});
    tails.forEach((m,i)=>{const k=i?1:-1;m.rotation.z=k*.25+(-1.25*wind)*(i?.55:1)+.1*noise(t*8,i);});
    sp.set(b,{y:Y-5,z:.3});Object.assign(S,{bg:'#1448c4',key:[-6,10,14],keyK:lerp(2.3,1.5,go),keyC:'#fff4e0',amb:1.15,ambC:'#b9d2ff',ground:'#5a2a66',fire:[X,Math.max(Y-5.6,PAD-.6),3.0],fireK:.25+.6*lit+2.1*go,shadow:14,lens:.07,half:.16,flash:.3*pulse(b,HIT,7),flashC:'#fff0c8'});}};}};
