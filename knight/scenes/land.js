// inside the letter: the land he promised her
import {THREE,rng,clamp,lerp,smooth,fbm,vn} from './k.js';
import {cubeMat,col} from '/voxkit/src/vox.js';
import * as L from './lib.js';import {G as GL,shots,hit,quint,posing,night,ss,frontal} from './common.js';
const V=L.V,HX=0,HZ=-30,TOP=4.5;
const H=(x,z)=>{const r=Math.hypot(x-HX,(z-HZ)*1.15),far=smooth(95,230,Math.hypot(x*1.1,z+20)),rd=1-Math.abs(fbm(x*.010+3,z*.010,4,9));
  const roll=smooth(5,16,r)*(1.3*fbm(x*.045,z*.045,3,12))*(Math.abs(x)<3&&z>-20?.35:1);const h=TOP*(1-smooth(3.2,17,r))+roll+smooth(30,90,Math.abs(x))*7*(.6+fbm(x*.03,z*.03,3,4))+far*far*(rd*rd*85+10*fbm(x*.03,z*.03,3,3));return Math.round(h*10)/10;};
let W=null;
function build(){const g=new THREE.Group(),r=rng(77);
  g.add(L.ground((x,z)=>H(x,z)-.06,{pal:['#0b1c4a','#0e2358','#112a66','#152f70','#1a3578'],near:30,far:460,c:.24,snow:44}));
  const moon=L.theMoon(46,1.7);g.add(moon);
  const fm=L.flowerMat(),field=L.field(fm,{path:[[0,13],[0,5],[0,-4],[0,-13],[0,-22],[0,-30],[-7,-16],[9,-30]],bands:[[0,0,6,.25],[1,6,23,.36,1.15],[2,23,75,.95,1.55],[2,75,165,2.5,3.8]],big:[[-2.6,8,30,1.3,2.8],[2.8,4,30,1.3,2.8],[-3.2,-2,30,1.5,3.2],[3.6,-8,30,1.5,3.4],[-4,-14,55,2.2,4.6],[2.5,-16,55,2.2,4.6],[7,-13,40,2,4.6],[-8,-20,30,2,4],[-3,-32,14,1.2,2.4],[3.4,-31,14,1.2,2.4]],height:H,mask:(x,z)=>Math.hypot(x-HX,z-HZ)<.65?.0:Math.hypot(x-13,z+39)<4?0:1,bounds:[-150,150,-190,30],seed:5});g.add(field);
  {const P=[];for(let k=0;k<2000&&P.length<200;k++){const x=(r()-.5)*300,z=-30-r()*170;if(Math.abs(x)<30+Math.max(0,z+90)*.4)continue;P.push([x,H(x,z)-.5,z,1+r()*2.2]);}g.add(L.pines(P));}
  // falls of light on the mountains
  const falls=[].map(([x,z],n)=>{const top=H(x,z-14),base=H(x,z+22),N=520,m=L.inst(N,L.glowMat({power:1.1}),(i,q)=>q<.3?'#e8f4ff':'#7fb8ff',{glow:.7}),h=[...Array(N)].map(()=>[r(),r(),r()]);m.set=t=>{h.forEach((q,i)=>{const u=(q[0]+t*.22*(1+q[1]*.3))%1,zz=z-14+36*u;L.put(m,i,x+(q[2]-.5)*(5+u*10),Math.max(base,H(x,zz))+.6,zz,1.5,3.0+q[1]*2,1.5);});m.instanceMatrix.needsUpdate=true;};g.add(m);return m;});
  // the house he promised: it builds itself, then its walls turn blue
  const house=(()=>{const C=[],s=.22,R=rng(19);const add=(x,y,z,type,glow=0)=>C.push([x,y,z,type,glow,R()]);
    for(let y=0;y<34;y++)for(let a=0;a<70;a++){const an=a/70*6.283,x=Math.round(Math.cos(an)*9.5),z=Math.round(Math.sin(an)*9.5);const win=(y>8&&y<15||y>22&&y<28)&&[8,9,10,24,25,26].includes(a),door=y<9&&a>=15&&a<=20;add(x,y,z,win||door?'glow':y%11===10?'trim':'wall',win?1.3:door?1.0:.09);}
    for(let j=0;j<20;j++){const rr=12-j*.6;for(let a=0;a<80;a++){const an=a/80*6.283;add(Math.round(Math.cos(an)*rr),34+j,Math.round(Math.sin(an)*rr),'roof');}}for(let j=54;j<62;j++)add(0,j,0,'trim');
    for(let x=-30;x<=-9;x++)for(let y=0;y<15;y++)for(const z of[-7,7]){const win=y>4&&y<11&&((x>-26&&x<-21)||(x>-17&&x<-12));add(x,y,z,win?'glow':y===14?'trim':'wall',win?1.2:.09);}for(let y=0;y<15;y++)for(let z=-6;z<7;z++)add(-30,y,z,'wall',.09);
    for(let j=0;j<10;j++)for(let x=-32;x<=-8;x++)for(const sd of[-1,1])add(x,15+j,sd*(9-j),'roof');
    for(let a=0;a<80;a++){const an=a/80*6.283;for(let y=33;y<(a%10<5?38:35);y++)add(Math.round(Math.cos(an)*12.5),y,Math.round(Math.sin(an)*12.5),'trim');}
    for(let y=0;y<30;y++)for(let a=0;a<40;a++){const an=a/40*6.283,x=-31+Math.round(Math.cos(an)*5),z=Math.round(Math.sin(an)*5),win=y>17&&y<23&&[9,10,11].includes(a);C.unshift([x,y,z,win?'glow':'wall',win?1.2:.09,R()]);}for(let j=0;j<16;j++)for(let a=0;a<44;a++){const an=a/44*6.283,rr=6.6-j*.42;add(-31+Math.round(Math.cos(an)*rr),30+j,Math.round(Math.sin(an)*rr),'roof');}for(let j=46;j<52;j++)add(-31,j,0,'trim');
    for(let k=0;k<420;k++){const a=R()*6.283,y=Math.floor(R()**1.8*30),an=a+y*.09;C.unshift([Math.round(Math.cos(an)*10.4),y,Math.round(Math.sin(an)*10.4),'bloom',.45+.4*R(),R()]);}for(let k=0;k<200;k++)C.unshift([-30+Math.floor(R()*22),Math.floor(R()**2*9),8,'bloom',.45+.4*R(),R()]);
    const seen=new Set(),D=C.filter(c=>{const k=c[0]+','+c[1]+','+c[2];return !seen.has(k)&&seen.add(k);}),m=L.inst(D.length,L.glowMat({power:1.7}),'#ffffff',{glow:0});m.castShadow=m.receiveShadow=true;
    // only the windows glow
    const A=m.geometry.getAttribute('rnd');D.forEach((c,i)=>A.setX(i,c[4]?2+c[4]:c[5]));A.needsUpdate=true;
    const bx=13,bz=-39,by=H(bx,bz)-.2,IV=col('#d8d0c4'),BL=col('#2456d8'),BL2=col('#1c46b8'),RF=col('#101c52'),TR=col('#c9d8ff'),WN=col('#ffc46a'),c=new THREE.Color();let last='';
    m.set=(t,k,blue)=>{const key=k.toFixed(4)+blue.toFixed(4);if(key===last)return;last=key;D.forEach((d,i)=>{const delay=d[1]/80+d[5]*.18,u=clamp((k*1.5-delay)*2.2),e=quint(u),sw=(1-e);const x=bx+d[0]*s+Math.cos(d[5]*6.28+u*6)*sw*3,z=bz+d[2]*s+Math.sin(d[5]*6.28+u*6)*sw*3,y=by+lerp(-.2,d[1]*s+.11,e)+Math.sin(u*Math.PI)*1.2*d[5];const z0=u>0?s*.98:0;L.put(m,i,x,y,z,z0,z0,z0,sw*d[5]*5,sw*3,0);
        const bl=clamp((blue*1.4-d[1]/62)*5);if(d[3]==='wall')c.copy(IV).lerp(d[5]<.3?BL2:BL,bl);else if(d[3]==='roof')c.copy(RF);else if(d[3]==='trim')c.copy(TR);else if(d[3]==='bloom')c.copy(d[5]<.5?col('#4fb4ff'):col('#bfe4ff'));else c.copy(WN);c.multiplyScalar(.86+.28*d[5]);m.setColorAt(i,c);});m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;};g.add(m);return m;})();
  // him, her
  const K=L.knight(),P=L.princess();g.add(K.group,P.group);const cp=L.cape(K,{len:1.22,wide:[.40,.80]}),veil=L.cape(P,{len:1.45,wide:[.26,.85],colour:['#b9ccff','#cddcff','#a6bdf5'],edge:'#f2f7ff',nu:13,nv:24});g.add(cp,veil);
  const sw=L.sword();g.add(sw);const rb=L.ribbon(56,.9),rb2=L.ribbon(40,.55,{size:.03});g.add(rb,rb2);
  const special=L.paperFlower({size:1.3,seed:9});g.add(special);const hers=L.paperFlower({size:1.4,seed:4,tones:['#1c46e0','#3f86ff','#8fd0ff'],tip:.8,body:.4,power:1.4});g.add(hers);
  const air=L.motes(520,{box:[30,12,40],size:.035,colour:'#bfe4ff',power:2.0,speed:.3,up:.18,seed:6}),dust=L.motes(160,{box:[6,3.5,6],size:.016,colour:'#ffffff',power:1.8,speed:.2,up:.1,seed:9}),
    pt=L.petals(900,{seed:8}),pt2=L.petals(420,{seed:21,size:.11}),bd=L.birds(36),bd2=L.birds(30,{seed:15});g.add(air,dust,pt,pt2,bd,bd2);
  // her, as cubes, for the moment she turns back into paper
  const sample=F=>{F.group.updateMatrixWorld(true);const out=[],m=new THREE.Matrix4(),p=V(),q=new THREE.Quaternion(),s=V();F.group.traverse(o=>{for(let a=o;a;a=a.parent)if(!a.visible)return;if(o.isInstancedMesh){o.geometry.computeBoundingBox();const gs=o.geometry.boundingBox.getSize(V());for(let i=0;i<o.count;i+=1){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld).decompose(p,q,s);const c=new THREE.Color();o.instanceColor?o.getColorAt(i,c):c.copy(o.material.color||c);s.multiply(gs);if(Math.max(s.x,s.y,s.z)>.16)continue;out.push({p:p.clone(),q:q.clone(),s:s.clone(),c});}return;}const v=o.isMesh&&o.geometry.userData.vox;if(!v)return;o.matrixWorld.decompose(p,q,s);const qq=q.clone(),sc=s.x;v.c.forEach((c,i)=>{if(!v.open[i])return;const z=v.size?V(...v.size):V(v.h,v.h,v.h);out.push({p:V(...c).applyMatrix4(o.matrixWorld),q:qq,s:z.multiplyScalar(sc),c:new THREE.Color(...v.k[i])});});});return out;};
  return{g,moon,fm,field,falls,house,K,P,cp,veil,sw,rb,rb2,special,hers,air,dust,pt,pt2,bd,bd2,sample};}
const world=()=>W||(W=build());
const KN={hip:[0,.56,0],lean:.04,bend:.08,fL:[.14,0,.34],fR:[-.13,.07,-.44],kL:[.15,.2,1],kR:[-.1,-.6,1],tR:1.0};
function base(w,S,t){night(S,{near:t>61?1.3:.7,top:'#030a3a',hor:'#2a5ccc',skyK:1.0,low:'#0a1a52',halo:.3,cl:.45,sun:[-.25,.6,-.75],sunC:'#a8c8ff',sunK:2.4,amb:.34,fog:.0034,fogC:'#19348a',glow:.7,thr:.85,aurora:.8,ray:.55,shadow:9,shadowAt:[0,TOP+.8,HZ]});
  w.moon.set({p:[0,58,-330],face:[.3,.05,1],power:1.2,eye:[0,6,-10]});S.raySrc=[0,58,-330];w.falls.forEach(f=>f.set(t));const u=w.fm.userData.u;u.uT.value=t;u.uCx.value=0;u.uCz.value=14;u.uR.value=1e4;u.uRing.value=-99;u.uPow.value=1.55;u.uPale.value=0;u.uW.value=5;
  w.air.set(t,[0,0,-18],1);w.house.set(t,0,0);w.house.visible=false;w.sw.visible=false;w.rb.visible=w.rb2.visible=false;w.special.visible=false;w.hers.visible=false;w.dust.visible=false;w.pt.visible=w.pt2.visible=false;w.bd.visible=w.bd2.visible=false;w.P.group.visible=true;w.K.group.visible=true;w.veil.visible=true;w.cp.visible=true;}
const stand=(x,z)=>H(x,z);
// she on the hill, waiting, turned to him
const herAt=(w,t,face={smile:.5})=>{const y=stand(HX,HZ);w.P.pose({o:[HX,y,HZ],yaw:0,hip:[0,.905,0],head:[-.05+.04*Math.sin(t*1.3),.12*Math.sin(t*.7),.08],L:[.07,1.06,.27],R:[-.07,1.06,.27],dL:[-.6,.5,.6],dR:[.6,.5,.6],nL:[-.8,.4,0],nR:[.8,.4,0],cL:.7,cR:.7,face},{flare:1.15,sway:[.10*Math.sin(t*2.1),-.10]});w.hers.visible=true;w.hers.position.set(HX,y+1.17,HZ+.33);w.hers.rotation.set(.4,t*.3,0);w.hers.set(1,t);w.veil.set(t,0,.62,[-.75,0,-.66]);};

// 4 — the drop: the land opens, the house rises, she is on the hill
const s4={in:22.96,out:40.0,cuts:[26.9,34.7,37.55,38.95],hits:[[22.96,.35],[25.6,.15],[28.3,.12],[30.96,.15]],rig:{hand:.15,f:1.8},
  cam:shots([[22.96,{p:[0,.55,16],t:[0,.75,6],fov:68}],[24.3,{p:[0,1.3,4],t:[0,2.4,-20],fov:64},'i'],[26.85,{p:[.3,11.5,1],t:[2,7,-60],fov:58},'w'],
    [26.9,{p:[-4,6.4,-17],t:[10,7.5,-39],fov:54}],[30.9,{p:[-.6,7.6,-21],t:[11.6,8.6,-39],fov:50},'g'],[34.65,{p:[2.4,8.4,-23],t:[10.8,9,-39],fov:48},'g'],
    [34.7,{p:[.05,TOP+.45,-24.4],t:[0,TOP+1.42,-30],fov:34}],[37.5,{p:[.05,TOP+.85,-26.3],t:[0,TOP+1.52,-30],fov:32},'g'],
    [37.55,{p:[-1.88,H(-2.5,-23)+1.45,-25.0],t:[-2.55,H(-2.5,-23)+1.50,-23],fov:30}],[38.9,{p:[-2.04,H(-2.5,-23)+1.50,-24.7],t:[-2.53,H(-2.5,-23)+1.55,-23],fov:28},'g'],
    [38.95,{p:[6.5,TOP+1.2,-23.5],t:[0,TOP-.1,-27.5],fov:46}],[40.0,{p:[5.2,TOP+1.6,-25],t:[0,TOP+.6,-29],fov:44}]]),
  build(){const w=world();return{group:w.g,figures:[w.K,w.P],track:t=>({}),update(t,S){base(w,S,t);const u=w.fm.userData.u,d=t-22.96;u.uR.value=2+d*13+d*d*22;u.uW.value=7;u.uRing.value=2+d*13+d*d*22-4;
    w.house.visible=t>26.8;w.house.set(t,ss(26.9,29.9,t),ss(30.9,33.6,t));S.shutter=lerp(.22,.55,ss(23.8,24.8,t));S.flash=1.1*(1-ss(22.96,23.3,t));S.fog=lerp(.0022,.0034,ss(23,25,t));S.flashC='#bfe0ff';
    w.pt.visible=true;w.pt.set(t,[0,.2,-16],{k:.55,rad:22,ht:12,spin:.25,rise:.07,burst:0});w.bd.visible=t>24&&t<34.6;w.bd.set(t,(q,h)=>{const s=(q-24)*.11;return[-26+s*48+3*Math.sin(q*.8),13+2*Math.sin(q*1.1+h[3]*3),-52+10*Math.sin(s*3)];},{spread:12,size:.16});
    herAt(w,t,{smile:.35+.6*ss(35.6,36.4,t),close:.1*ss(36,36.5,t)});
    // him: waiting below, then climbing to her
    const go=clamp((t-38.95)/1.6),z=lerp(-23,-27.6,go),ph=(z+23)*-4.4,mv=t>38.95?1:0,x=lerp(-2.5,-.45,quint(go));
    w.K.pose({o:[x,stand(x,z),z],yaw:Math.PI,hip:[0,.90-.02*mv,0],head:[-.24+.02*Math.sin(t),0,0],fL:[.11,Math.max(0,Math.sin(ph))*.14*mv,.02+Math.cos(ph)*.26*mv],fR:[-.11,Math.max(0,-Math.sin(ph))*.14*mv,.02-Math.cos(ph)*.26*mv],
      R:[-.26,.92+.2*mv,.14+.16*mv],L:[.28,.82+.14*mv,.08+.1*mv],face:{smile:.2+.55*ss(37.8,38.6,t),plea:.45*(1-ss(38.3,38.9,t)),wide:.5*ss(37.55,37.9,t)*(1-ss(38.4,38.9,t))}});w.cp.set(t,Math.PI,.45,[-.7,0,.7]);
    const early=1-ss(26.8,26.9,t);S.pts=[t<26.9?frontal(.8,TOP+2.6,-27.5,34*early,'#cfe0ff'):frontal(.4,TOP+1.5,-28.6,3*ss(34.4,34.8,t),'#ffd2a0'),t<26.9?frontal(-1.6,H(-2.5,-23)+2.3,-21.2,22*early,'#cfe0ff'):frontal(1.6,TOP+2.4,-26,20*ss(34.4,34.8,t),'#cfe0ff'),frontal(-1.6,H(-2.5,-23)+2.0,-24.6,2.6*ss(37.4,37.6,t)*(1-ss(38.8,39,t)),'#cfe0ff'),[13,H(13,-39)+1.4,-36.2,26*ss(29,30,t),'#ffb45a'],frontal(4,13,-28,170*ss(27,28,t)*(1-ss(34.6,34.7,t)),'#bcd0ff'),[0,TOP+5,HZ-4,30,'#6f9dff']];
    S.shadow=t<26.9?26:t<34.7?16:4;S.shadowAt=t<26.9?[0,1,-12]:t<34.7?[11,7,-38]:t<37.55?[0,TOP+1,HZ]:[-2.5,H(-2.5,-23)+1,-23.5];S.lens=t>34.7&&t<38.95?.010:.003;S.focus=t>34.7&&t<37.55?[HX,TOP+1.5,HZ]:t>=37.55&&t<38.95?[-2.5,H(-2.5,-23)+1.5,-23]:null;S.aurora=ss(23,26,t)*.9;}};}};

// the two of them turning, hands held
function dance(w,t,th,lift,near){const y=stand(HX,HZ)+lift,c=V(HX,y,HZ),rot=(x,z)=>[c.x+x*Math.cos(th)+z*Math.sin(th),c.z-x*Math.sin(th)+z*Math.cos(th)],r=lerp(.66,.52,near);
  const a=rot(-r,0),b=rot(r,0),hy=y+1.10+.05*Math.sin(t*2.36),h1=rot(.01,-.17),h2=rot(.01,.17),step=s=>Math.max(0,Math.sin(t*4.72+s))*.07;
  const P1=[h1[0],hy,h1[1]],P2=[h2[0],hy,h2[1]];
  w.K.pose({o:[a[0],y,a[1]],yaw:th+Math.PI/2,hip:[0,.89,0],lean:.06,head:[.06,0,.06],fL:[.12,step(0),.06],fR:[-.12,step(Math.PI),-.04],dL:[-.2,.1,1],dR:[.2,.1,1],nL:[-1,0,0],nR:[1,0,0],cL:.8,cR:.8,face:{smile:.85,close:.05}},{pins:{L:{p:P1},R:{p:P2}}});
  w.P.pose({o:[b[0],y,b[1]],yaw:th-Math.PI/2,hip:[0,.89,0],lean:.02,head:[-.08,0,-.1],fL:[.11,step(Math.PI),.04],fR:[-.11,step(0),-.05],dL:[-.2,.1,1],dR:[.2,.1,1],nL:[-1,0,0],nR:[1,0,0],cL:.8,cR:.8,face:{smile:1,close:.12}},{pins:{L:{p:P2},R:{p:P1}},flare:1.5,sway:[-.10,-.12]});
  return{y,th};}
const TH=t=>{const u=Math.max(0,t-40.0);return u*u/(u+1.6)*.55;};
// 5 — everything answers
const BARS=[41.64,44.3,46.96,49.62];
const s5={in:40.0,out:50.74,cuts:[44.3,46.96],hits:[[41.64,.25],[44.3,.2],[46.96,.3],[49.62,.2]],rig:{hand:.12,f:1.6},
  // the camera goes round with them, so that they are always side by side and never one behind the other
  cam:t=>{const th=TH(t),C=(az,d,y,ty,fov,tz=0)=>({p:[HX+Math.sin(th+az)*d,TOP+y,HZ+Math.cos(th+az)*d],t:[HX,TOP+ty,HZ+tz],fov}),u=(a,b)=>ss(a,b,t);
    if(t<44.3){const k=u(40,44.3);return C(.25*k,lerp(3.3,4.0,k),lerp(1.3,2.3,k),1.12,lerp(40,50,k));}
    if(t<46.96){const k=u(44.3,46.96);return C(.2,lerp(3.2,4.6,k),lerp(9.0,13.5,k),0,lerp(52,58,k));}
    const k=1-(1-clamp((t-46.96)/3.4))**3,far={p:[5,TOP+11,11],t:[0,TOP+10,-70],fov:58},near=C(.1,4.2,1.7,1.6,48);return{p:near.p.map((v,i)=>lerp(v,far.p[i],k)),t:near.t.map((v,i)=>lerp(v,far.t[i],k)),fov:lerp(48,58,k)};},
  build(){const w=world();return{group:w.g,figures:[w.K,w.P],track:t=>({}),update(t,S){base(w,S,t);const u=w.fm.userData.u;let ring=-99;for(const b of BARS)if(t>=b&&t<b+2.6)ring=(t-b)*24;u.uCz.value=HZ;u.uRing.value=ring;u.uR.value=1e4;
    let bar=0;for(const b of BARS)bar+=t>=b?Math.exp(-(t-b)*2.2):0;S.glow=.7+.25*bar;S.ex=1+.08*bar;
    const lift=0;const d=dance(w,t,TH(t),lift,ss(40,41.6,t));w.cp.set(t,d.th+Math.PI/2,.55,[-Math.sin(d.th+.7),0,-Math.cos(d.th+.7)]);w.veil.set(t,d.th-Math.PI/2,.8,[Math.sin(d.th+2.4),0,Math.cos(d.th+2.4)]);
    w.house.visible=true;w.house.set(t,1,1);const up=ss(41.6,45,t);
    w.pt.visible=true;w.pt.set(t,[HX,d.y-.1,HZ],{k:.25+.75*up,rad:lerp(2.4,7.5,up),ht:lerp(2,11,up),spin:1.1,rise:.16});w.pt2.visible=t>41.6;w.pt2.set(t,[HX,d.y-.5,HZ],{k:ss(41.6,43,t),rad:lerp(4,20,ss(41.6,48,t)),ht:18,spin:.45,rise:.11});
    w.bd.visible=t>43;w.bd.set(t,(q,h)=>{const a=q*1.15+h[0]*6,rr=6+9*h[1];return[HX+Math.cos(a)*rr,TOP+2+7*h[2]+Math.sin(q*2+h[3]*6),HZ+Math.sin(a)*rr];},{spread:2,size:.10});w.bd2.visible=t>46.9;w.bd2.set(t,(q,h)=>[-30+(q-46)*9+h[0]*40,18+14*h[1],-90+20*Math.sin(q+h[2]*6)],{spread:14,size:.35});
    w.dust.visible=true;w.dust.set(t,[0,d.y,HZ],1);
    S.pts=[frontal(2.2,TOP+2.6,-27.4,9,'#dbe8ff'),[0,TOP+3.5,HZ-2.5,26+20*bar,'#6f9dff'],[0,TOP+.25,HZ,4+8*bar,'#8fd0ff'],[13,H(13,-39)+1.4,-36.2,24,'#ffb45a']];S.shadow=t<46.96?6:22;S.lens=t<44.3?.009:.003;S.focus=t<44.3?[HX,TOP+1.3,HZ]:null;S.aurora=.9+.1*bar;S.flash=.25*(t>=46.96?Math.exp(-(t-46.96)*5):0)+.2*(t>=44.3?Math.exp(-(t-44.3)*6):0);S.flashC='#9fc8ff';}};}};

// 6 — the memory: among the flowers, and the ribbon tied on his sword
const s6={in:50.74,out:64.07,cuts:[54.6,57.6,59.8],hits:[],rig:{hand:.10,f:1.4},
  cam:shots([[50.74,{p:[.2,TOP+1.5,-26.6],t:[0,TOP+.85,-30],fov:40}],[54.55,{p:[-.15,TOP+1.2,-27.3],t:[0,TOP+.88,-30],fov:38},'g'],
    [54.6,{p:[.55,TOP+1.75,-27.6],t:[.05,TOP+.95,-29.72],fov:34}],[57.55,{p:[.12,TOP+1.55,-28.0],t:[.06,TOP+1.00,-29.72],fov:32},'g'],
    [57.6,{p:[.35,TOP+1.45,-27.3],t:[-.40,TOP+1.15,-30],fov:26}],[59.75,{p:[.28,TOP+1.42,-27.5],t:[-.42,TOP+1.17,-30],fov:24},'g'],
    [59.8,{p:[.1,TOP+1.3,-26.8],t:[0,TOP+1.0,-30],fov:40}],[64.07,{p:[.3,TOP+2.6,-24.8],t:[0,TOP+2.2,-30],fov:46},'g']]),
  build(){const w=world();const y=stand(HX,HZ);let shards=null,list=null;
    const posed=(t)=>{const give=quint((t-57.9)/.9),tie=ss(54.6,55.2,t)*(1-ss(57.2,57.6,t)),point=ss(50.9,51.5,t)*(1-ss(53.6,54.3,t)),wrap=Math.sin(t*7.5)*.035*tie;
      w.K.pose({...KN,o:[-.52,y,HZ],yaw:Math.PI/2,head:[.26-.20*ss(52.3,53,t)+.06*point,-.42,.05],R:[-.16,.82,.34],dR:[.2,-.4,1],nR:[1,0,0],cR:.6,L:[.12,.80+.16*give*(1-tie),.36+.06*give],dL:[-.3,0,1],nL:[0,1,0],cL:.3,face:{smile:.45+.4*ss(52,53,t),plea:.35*ss(57.6,58.4,t)+.6*ss(60.2,61,t),wide:.3*ss(60.4,61,t)}});
      w.P.pose({...KN,o:[.52,y,HZ],yaw:-Math.PI/2,head:[.20*point+.22*tie-.04,.42,-.12+.06*Math.sin(t*1.2)],R:[lerp(-.20,-.06,point),lerp(.82,.78,point),lerp(.24,.46,point)],dR:[.3,-.5*point,1],nR:[1,0,0],cR:.6,L:[.20,.84,.24],dL:[-.2,-.3,1],nL:[-1,0,0],face:{smile:.9,close:.25*ss(59,59.6,t)*(1-ss(60,60.4,t))}},{pins:tie>0?{R:{p:[.07+wrap,y+.98,HZ+.30],k:tie},L:{p:[.05-wrap,y+.90,HZ+.34],k:tie}}:null,flare:.8});};
    return{group:w.g,figures:[w.K,w.P],track:t=>({}),update(t,S){base(w,S,t);
    if(!shards){posed(61.4);w.veil.set(61.4,-Math.PI/2,.25,[1,0,0]);list=w.sample(w.P);const m=new THREE.Matrix4();for(let i=0;i<w.veil.count;i++){w.veil.getMatrixAt(i,m);const p=V(),q=new THREE.Quaternion(),s=V();m.premultiply(w.veil.matrixWorld).decompose(p,q,s);const c=new THREE.Color();w.veil.getColorAt(i,c);list.push({p,q,s,c});}shards=L.inst(list.length,cubeMat({roughness:.8}),(i)=>'#ffffff');list.forEach((c,i)=>shards.setColorAt(i,c.c));w.g.add(shards);shards.userData.khat=true;w.g.userData.shards=shards;}
    posed(t);const freeze=t<59.8?t:59.8+(t-59.8)*.18;w.cp.set(freeze,Math.PI/2,.12,[-1,0,-.3]);w.veil.set(freeze,-Math.PI/2,.28,[1,0,-.5]);
    w.sw.visible=true;w.sw.position.set(.06,y-.12,HZ+.28);w.sw.rotation.set(0,0,0);const tied=ss(55.4,56.9,t);w.rb.visible=tied>0;w.rb.set(freeze,[.06,y-.12+w.sw.guard-.02,HZ+.31],{dir:[.25,-.5,.85],wind:.55,k:Math.max(.02,tied)});w.rb2.visible=t>54.4&&tied<1;{const h=w.P.palm('R');w.rb2.set(freeze,[h.x,h.y,h.z],{dir:[-.4,-.7,-.2],wind:.4,k:1-tied*.9});}
    w.special.visible=true;const give=quint((t-57.9)/.9);const hp=w.K.palm('L');w.special.position.set(lerp(.0,hp.x,give),lerp(y+.52,hp.y+.11,give),lerp(HZ+.55,hp.z,give));w.special.scale.setScalar(1);w.special.rotation.set(.25,t*.2,0);w.special.set(ss(50.9,52.6,t),freeze);
    w.pt.visible=true;w.pt.set(freeze,[HX,y-.2,HZ],{k:.22,rad:5,ht:4.5,spin:.18,rise:.035});w.dust.visible=true;w.dust.set(freeze,[0,y-.5,HZ],.4);w.house.visible=true;w.house.set(t,1,1);w.air.set(freeze,[0,0,-22],1);
    // in the silence she goes back to being a letter
    const fold=clamp((t-61.4)/2.4);const sh=w.g.userData.shards;sh.visible=fold>0;w.P.group.visible=fold<=0;w.veil.visible=fold<=0;if(fold>0){const rr=rng(5);list.forEach((c,i)=>{const a=rr(),b=rr(),d=rr(),u=clamp(fold*1.8-(1-(c.p.y-y)/1.9)*.5-a*.3),e=u*u,paper=ss(0,.35,u);L.put(sh,i,c.p.x+e*(1.2*a-.2)+Math.sin(u*8+b*6)*.18*u,c.p.y+e*(1.4+2.6*b),c.p.z+e*(d-.5)*1.6,lerp(c.s.x,.05*(1-u*.6),paper),lerp(c.s.y,.008,paper),lerp(c.s.z,.04*(1-u*.6),paper),u*9*a,u*7*b,u*5*d);sh.setColorAt(i,new THREE.Color().copy(c.c).lerp(col('#fff0d0'),paper));});sh.instanceMatrix.needsUpdate=true;sh.instanceColor.needsUpdate=true;}
    const u=w.fm.userData.u;u.uPale.value=ss(61.2,63.9,t);u.uT.value=freeze;S.flash=1.7*ss(63.4,64.05,t);S.flashC='#ffedcc';
    S.pts=[frontal(.8,TOP+2.0,-28.2,3.0,'#ffe2c0'),[0,TOP+.45,HZ+.7,.7,'#8fd0ff'],frontal(-1.6,TOP+1.8,-29,2.2),[0,TOP+4,HZ-3,22,'#6f9dff']];S.shadow=3.5;S.shadowAt=[0,y+.7,HZ];S.lens=.012;S.focus=t<54.6?[0,y+.8,HZ]:t<57.6?[.06,y+.95,HZ-.35]:t<59.8?[-.45,y+1.2,HZ]:[0,y+1,HZ];S.aurora=.7;}};}};
export default [s4,s5,s6];
