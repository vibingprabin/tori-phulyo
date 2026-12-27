// the night camp where nothing grows: paper flowers, the letter, the stone god, the ending
import {THREE,rng,clamp,lerp,smooth,fbm,vn} from './k.js';
import {cubeMat,col,meshVox} from '/voxkit/src/vox.js';import {figure,chain} from '/voxkit/src/act.js';
import * as L from './lib.js';import {G as GL,shots,hit,quint,posing,night,ss,win,frontal} from './common.js';
const V=L.V,T0=88.95;   // from T0 the film is back in the first picture
const H=(x,z)=>{const d=Math.hypot(x,z),far=smooth(70,190,d),r=1-Math.abs(fbm(x*.012,z*.012,4,5));return(d<7?0:smooth(7,14,d)*(.5*fbm(x*.09,z*.09,3,2)))+far*far*(r*r*58+8*fbm(x*.04,z*.04,3,8));};
let W=null;
function build(){const g=new THREE.Group(),r=rng(41);
  g.add(L.ground((x,z)=>H(x,z)-.03,{pal:['#0d1430','#111a3a','#151f45','#19244e','#1d2a57'],near:26,far:420,c:.22,snow:34}));
  const moon=L.theMoon(30,1.05);g.add(moon);
  {const P=[];for(let k=0;k<900&&P.length<170;k++){const a=r()*6.28,d=34+r()*70,x=Math.sin(a)*d,z=Math.cos(a)*d;if(Math.abs(x)<9&&z<0&&d<75)continue;P.push([x,H(x,z)-.3,z,.5+r()*.8]);}g.add(L.pines(P));}
  for(const[k,x,z,ry,s]of[['arch',-6.6,-11,.5,1],['arch',10,-19,-.6,1.3],['wall',7,-9,-.4,1],['wall',-11,-5,.9,1],['stone',4.6,-6,.3,1],['stone',-3.9,-15,1.2,1.4],['stone',13,-34,.2,2.6],['wall',-14,-24,.3,1.6]]){const m=L.ruin(k,x*3+z);m.position.set(x,H(x,z)-.1,z);m.rotation.y=ry;m.scale.setScalar(s);g.add(m);}
  const banners=[[3.2,-4.2,.2],[-3.4,-7,-.3],[6,-15,.1]].map(([x,z,y],i)=>{const b=L.banner();b.position.set(x,0,z);b.rotation.set(0,y,(i-1)*.09);g.add(b);return b;});
  // paper flowers he has planted, one for every night
  const paper=(()=>{const c=[];for(let y=0;y<9;y++)c.push([0,y,0,col('#8d86a6')]);c.push([1,4,0,col('#b9b0c8')]);c.push([0,10,0,col('#ffd99a'),3.0]);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){c.push([a,10,b,col('#f4e4c4'),2.22]);c.push([a*2,11,b*2,col('#fff2d8'),2.3]);c.push([a*2,12,b*2,col('#f4e4c4'),2.25]);}for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){c.push([a,10,b,col('#e8d6b6'),2.2]);c.push([a,11,b,col('#fff2d8'),2.27]);}
    const geo=meshVox(c,.02,{seed:9}),N=130,m=new THREE.InstancedMesh(geo,L.glowMat({power:.9}),N),list=[];for(let k=0;list.length<N;k++){const a=r()*6.28,d=.85+Math.pow(r(),1.5)*13,x=Math.sin(a)*d,z=Math.cos(a)*d;if(Math.hypot(x,z-.5)<.95||(Math.abs(x)<.55&&z>0&&z<5&&r()<.8))continue;list.push([x,H(x,z)-.02,z,.7+r()*.75,r()*6.28,(r()-.5)*.3]);}m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;
    m.set=(t,front=-1)=>{list.forEach((p,i)=>{const d=Math.hypot(p[0],p[2]),k=1-smooth(d-.6,d+.4,front),s=p[3]*k;L.put(m,i,p[0],p[1],p[2],s,s,s,p[5]+.05*Math.sin(t*1.6+i),p[4],.05*Math.cos(t*1.3+i*2));});m.instanceMatrix.needsUpdate=true;};g.add(m);return m;})();
  // living flowers, waiting under the ground until his song
  const fm=L.flowerMat(),field=L.field(fm,{path:[[0,0],[0,-8],[0,4]],bands:[[0,.75,7,.27],[1,7,22,.40,1.1],[2,22,80,1.15,1.4]],big:[[-2.2,3.4,26,1.1,2.6],[2.6,2.6,26,1.1,2.4],[-3.5,-1,18,1,2.2],[3.8,-2,18,1,2.2],[-6,12,60,3,5],[7,13,60,3,5],[1,14,40,3,5]],height:H,mask:(x,z)=>Math.hypot(x,z)<.8?0:1,bounds:[-70,70,-90,16],seed:14});g.add(field);
  // his helmet, set down beside him
  const helmet=(()=>{const c=[];for(let x=-7;x<=7;x++)for(let y=0;y<10;y++)for(let z=-7;z<=7;z++){const q=(x/6.6)**2+(y/9)**2+(z/6.8)**2;if(q>1.1||q<.66||(z>3&&y<6&&Math.abs(x)<4))continue;c.push([x,y,z,col(y===0?'#c9a45c':['#8f9fca','#a9b8de','#7788b6'][(x*5+y*3+z+90)%3])]);}for(let y=9;y<14;y++)c.push([0,y,0,col('#4f8dff')]);const m=L.mesh(c,.024,L.plate());m.position.set(.92,0,.38);m.rotation.set(0,-.5,.12);g.add(m);return m;})();
  // the man
  const K=L.knight();g.add(K.group);const cp=L.cape(K,{len:1.22,wide:[.40,.78]});g.add(cp);
  const sw=L.sword();g.add(sw);const rb=L.ribbon(56,.9);g.add(rb);
  const flower=L.paperFlower({size:1.6});g.add(flower);
  const bloom=L.paperFlower({size:1.5,seed:12,tones:['#1c46e0','#3f86ff','#8fd0ff'],tip:.8,body:.35,power:1.2});g.add(bloom);
  // lamp, rock, letter, quill
  const box=(w,h,d,s,f,mat)=>{const c=[];for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<d;k++){const q=f(i,j,k);if(q)c.push([i-(w-1)/2,j,k-(d-1)/2,col(typeof q==='string'?q:q[0]),typeof q==='string'?undefined:q[1]]);}return L.mesh(c,s,mat||L.glowMat({power:1.4}),{seed:w+h});};
  const lamp=box(7,11,7,.03,(i,j,k)=>{const e=(i===0||i===6)&&(k===0||k===6);if(j===0||j===8)return['#3a2a22'];if(j>8)return Math.abs(i-3)+Math.abs(k-3)<(11-j)*1.6?['#4a362a']:0;if(e)return['#2a1e1a'];return Math.abs(i-3)<2&&Math.abs(k-3)<2&&j>1&&j<6?['#ffb347',3.6]:0;});lamp.position.set(-.62,0,.42);g.add(lamp);
  const rock=box(16,7,13,.05,(i,j,k)=>Math.hypot((i-7.5)/8,(k-6)/6.5,(j-1)/7)<1&&['#2b3358','#343d66','#242b4c'][(i*7+j*3+k*5)%3]);g.add(rock);
  const sheet=box(19,1,25,.018,(i,j,k)=>i===0&&k%4===0?0:['#efe0bd'],L.glowMat({power:.3}));g.add(sheet);
  const ink=L.inst(150,cubeMat({roughness:.6}),'#1b2250');g.add(ink);{const q=rng(3);ink.strokes=[];let line=0,x=-7;for(let i=0;i<150;i++){ink.strokes.push([x,line]);x+=1;if(x>7){x=-7;line++;}else if(q()<.14)x+=1;}}
  const quill=box(3,24,1,.011,(i,j)=>j<6?(i===1&&['#8a7a5a']):Math.abs(i-1)<=(j<20?1:0)&&['#cfe0ff',j>9?2.3:undefined]);g.add(quill);
  // the stone god and, at the end, her: one set of cubes that can stand as either
  const sample=(F,scale,pos,yaw)=>{F.group.scale.setScalar(scale);F.group.position.set(...pos);F.group.rotation.y=yaw;F.group.updateMatrixWorld(true);const out=[],m=new THREE.Matrix4(),p=V(),q=new THREE.Quaternion(),s=V();F.group.traverse(o=>{if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld).decompose(p,q,s);const c=new THREE.Color();o.instanceColor&&o.getColorAt(i,c);out.push({p:p.clone(),q:q.clone(),s:s.clone(),c});}return;}if(!o.isMesh)return;for(let a=o;a;a=a.parent)if(!a.visible)return;const v=o.geometry.userData.vox;if(!v){const geo=o.geometry;geo.computeBoundingBox();const size=geo.boundingBox.getSize(V()),mid=geo.boundingBox.getCenter(V());if(size.length()>.4)return;o.matrixWorld.decompose(p,q,s);const mm=o.material,at=geo.getAttribute('color'),cc=at?new THREE.Color(at.getX(0),at.getY(0),at.getZ(0)):(mm.color||new THREE.Color(1,1,1)).clone();out.push({p:mid.applyMatrix4(o.matrixWorld),q:q.clone(),s:size.multiply(s),c:cc});return;}o.matrixWorld.decompose(p,q,s);const qq=q.clone(),ss0=s.x;v.c.forEach((c,i)=>{if(!v.open[i])return;const sz=v.size?V(...v.size):V(v.h,v.h,v.h);out.push({p:V(...c).applyMatrix4(o.matrixWorld),q:qq,s:sz.multiplyScalar(ss0*1.04),c:new THREE.Color(...v.k[i])});});});return out;};
  const god=figure({shirt:['#8a8da8','#787b98'],legs:['#70738f','#64677f'],hood:true,sleeve:2,trouser:2,skirt:['#80839e','#6e718c'],headK:1.1},'god');god.pose({hip:[0,.905,0],head:[.34,0,0],L:[.16,1.18,.34],R:[-.16,1.18,.34],dL:[0,.15,1],dR:[0,.15,1],nL:[0,1,0],nR:[0,1,0],cL:.25,cR:.25,face:{close:1}});
  const her=L.princess({name:'colossus'});her.pose({hip:[0,.905,0],head:[.22,0,0],L:[.24,1.10,.34],R:[-.24,1.10,.34],dL:[.1,0,1],dR:[-.1,0,1],nL:[0,1,0],nR:[0,1,0],cL:.2,cR:.2,face:{smile:.5,close:.28}});
  const GP=[-3.2,-2.2,-33],A=sample(god,13.5,GP,.1),B=sample(her,13.5,GP,.1);for(const c of B)if(c.p.y>GP[1]+17&&c.s.x>2.2*c.s.y&&c.c.r<.05&&c.c.b<.08){c.q.setFromEuler(new THREE.Euler(0,.1,-Math.sign(c.p.x-GP[0])*.05,'YXZ'));c.s.y*=.7;}for(const c of B)if(c.c.r>.2&&c.c.r>c.c.g*1.35&&c.c.r<c.c.g*2.7&&c.c.g>c.c.b)c.c.lerp(col('#d9a07a'),.88);const order=l=>l.map((c,i)=>i).sort((i,j)=>(l[i].p.y-l[j].p.y)||(l[i].p.x-l[j].p.x)),oa=order(A),ob=order(B),N=Math.max(A.length,B.length),R=[...Array(N)].map(()=>[r(),r(),r(),r()]);
  const colossus=L.inst(N,cubeMat({u:{gp:{value:0}},roughness:.9,body:`glow=col*gp*(.55+.9*step(.8,vR));`}),'#ffffff',{shadow:true});g.add(colossus);const gpU=colossus.material.userData.u.gp;
  {const q=new THREE.Quaternion(),p=V(),s=V(),m=new THREE.Matrix4(),c=new THREE.Color(),grey=col('#59607f');let last=-1;
    colossus.set=(t,k,fall=0,back=1)=>{const key=[t.toFixed(4),k,fall].join();if(key===last)return;last=key;const settled=k<=0||k>=1;gpU.value=k*.55;for(let n=0;n<N;n++){const a=A[oa[Math.floor(n*A.length/N)]],b=B[ob[Math.floor(n*B.length/N)]],h=R[n],u=quint(clamp((k*1.55-(n/N)*.4-h[0]*.15)));p.lerpVectors(a.p,b.p,u);const w=Math.sin(u*Math.PI);p.x+=w*Math.cos(h[1]*6.28+u*5)*(3+9*h[2]);p.z+=w*Math.sin(h[1]*6.28+u*5)*(3+7*h[2])+w*3;p.y+=w*(h[3]-.35)*7;q.slerpQuaternions(a.q,b.q,u);s.lerpVectors(a.s,b.s,u).multiplyScalar(1-.45*w);
        if(fall>0){const f=clamp(fall*1.6-(1-a.p.y/26)*.6);p.y=Math.max(.2,p.y-f*f*30);p.x+=f*(h[1]-.5)*9;p.z+=f*(h[2]-.5)*9;}m.compose(p,q,s);colossus.setMatrixAt(n,m);c.copy(a.c).lerp(grey,.55).lerp(b.c,u);colossus.setColorAt(n,c);}colossus.instanceMatrix.needsUpdate=true;colossus.instanceColor.needsUpdate=true;};colossus.set(0,0);}
  // words
  const word=(k,o)=>{const w=L.word(GL[k],o);g.add(w);return w;};
  const wPaper=word('paper',{size:.0040,power:.85,seed:3,edge:'#b9a070'}),wFlower=word('flower',{size:.0056,power:.9,seed:4,edge:'#b9a070'}),wLetter=word('letter',{size:.0092,power:1.0,seed:5,edge:'#b9a070'}),wGod=word('god',{size:.125,power:.55,depth:3,colour:'#b9c4ee',edge:'#4a5588',seed:6}),wPray=word('prayer',{size:.0050,colour:'#bfe2ff',edge:'#4f8dff',power:1.5,seed:7}),wPoet=word('poet',{size:.0075,power:1.0,seed:8,edge:'#b9a070'}),wSong=word('song',{size:.0085,colour:'#cfe8ff',edge:'#4f8dff',power:1.6,seed:9}),wYou=word('you',{size:.095,colour:'#ffc24a',edge:'#7a4a10',power:1.5,depth:2,seed:10}),wGod2=word('god2',{size:.056,colour:'#ffc24a',edge:'#7a4a10',power:1.5,seed:11});
  const fire=L.motes(260,{box:[18,5,20],colour:'#8fc8ff',size:.02,power:2.0,speed:.3,up:.10,seed:4}),drift=L.petals(520,{colour:['#fff2d8','#e8d8b8','#cfdcff'],size:.035,seed:19}),sparks=L.inst(240,L.glowMat({power:2.2}),'#9fd2ff',{glow:.9});g.add(fire,drift,sparks);
  const trail=L.inst(420,L.glowMat({power:2.0}),(i)=>i%5?'#9fd2ff':'#fff0d0',{glow:.9});g.add(trail);
  const budMat=L.flowerMat(),bud=L.field(budMat,{path:[[0,0]],bands:[[0,0,.01,1]],bounds:[0,0,0,0]});const one=new THREE.InstancedMesh(new THREE.BufferGeometry(),budMat,1);{const src=L.field(budMat,{path:[[0,0]],bands:[[0,0,3,.9,1]],bounds:[-1,1,-1,1],seed:5});one.geometry=src.children[0].geometry;}L.put(one,0,0,0,0,1,1,1);one.setColorAt(0,new THREE.Color(1,1,1));one.frustumCulled=false;g.add(one);
  return{g,moon,banners,paper,fm,field,K,cp,sw,rb,flower,lamp,rock,sheet,ink,quill,colossus,wPaper,wFlower,wLetter,wGod,wPray,wPoet,wSong,wYou,wGod2,fire,drift,sparks,trail,one,budMat,bloom};}
const world=()=>W||(W=build());
// ---- poses (in the man's own frame)
const KNEEL={eL:[1,-.55,-.2],eR:[-1,-.55,-.2],hip:[0,.56,0],lean:.04,bend:.08,fL:[.14,0,.36],fR:[-.13,.07,-.46],kL:[.15,.2,1],kR:[-.1,-.6,1],tR:1.0};
const SITP={eL:[1,-.45,-.15],eR:[-1,-.45,-.15],hip:[0,.44,-.02],lean:-.02,bend:.14,fL:[.20,0,.50],fR:[-.20,0,.46],kL:[.3,.8,.7],kR:[-.3,.8,.7]};
const HOLD={...KNEEL,head:[.34,0,0],L:[.075,.925,.43],R:[-.075,.925,.43],dL:[-.55,.35,.75],dR:[.55,.35,.75],nL:[-.8,.5,0],nR:[.8,.5,0],cL:.55,cR:.55,face:{smile:.25,sad:.1,close:.15}};
const open=s=>({face:s});
const FL=V(0,1.02,.46);  // where the paper flower is held
function first(w,S,t,tt){ // the first picture, also used to close the loop
  const k=w.K;k.group.visible=true;k.pose({...HOLD,o:[0,0,0],head:[.34-.10*ss(1.7,2.4,t),0,0],face:{smile:.2+.4*ss(1.62,2.4,t),close:.2-.2*ss(1.7,2.3,t)}});w.flower.position.set(FL.x,FL.y,FL.z);w.flower.rotation.set(.34,0,0);w.flower.scale.setScalar(1);w.flower.set(.42+.58*hit(t,1.85,{go:.45,wind:.2,over:.12}),tt);}
// ---- shared staging
function base(w,S,t){w.bloom.visible=false;w.flower.visible=true;w.K.group.visible=true;w.g.visible=true;night(S,{near:.3,sunK:4.4,skyK:1.5,amb:.55,top:'#04104a',hor:'#2c5cc8',low:'#101a48',sunC:'#a9c6ff'});S.sun=[-.45,.62,-.55];S.raySrc=[-46,78,-330];S.ray=.55;w.moon.set({p:[-46,78,-330],face:[.25,.1,1],power:1.15,eye:[0,2,4]});w.banners.forEach((b,i)=>b.set(t,i*2));
  for(const q of[w.wPaper,w.wFlower,w.wLetter,w.wGod,w.wPray,w.wPoet,w.wSong,w.wYou,w.wGod2])q.set(t,{form:0});w.sheet.visible=w.ink.visible=w.quill.visible=w.rock.visible=false;w.one.visible=false;w.sparks.visible=false;w.trail.visible=false;w.fm.userData.u.uT.value=t;w.fm.userData.u.uR.value=-10;w.field.visible=false;w.fire.set(t,[0,0,-4],.8);w.drift.set(t,[0,0,-3],{k:.18,rad:11,ht:5,spin:.12,rise:.03});w.colossus.set(t,0);
  S.pts=[[-.62,.3,.42,1.7,'#ffaa55']];}
const planted=(w,x,y,z,t,o={})=>{w.sw.position.set(x,y-.12,z);w.sw.rotation.set(o.rx||0,o.ry||0,o.rz||0);w.rb.set(t,[x,y-.12+w.sw.guard-.02,z+.03],{dir:o.dir||[1,.1,-.15],wind:o.wind??.9,k:o.k??1});};
const write=(w,t,a,b,x,y,z)=>{const n=Math.floor(clamp((t-a)/(b-a))*w.ink.strokes.length);w.ink.strokes.forEach(([i,l],q)=>{const s=q<n&&q%11!==10?1:0;L.put(w.ink,q,x+i*.0185,y+.012,z-.17+l*.031,.016*s,.004*s,(.008+.009*((q*7)%3))*s);});w.ink.instanceMatrix.needsUpdate=true;};

// 1 — a paper flower (0 .. 6.85)
const s1={in:0,out:6.85,cuts:[],hits:[[1.85,.12]],rig:{hand:.12,f:2.2},
  cam:shots([[0,{p:[.30,1.86,1.80],t:[0,1.17,.34],fov:32}],[2.5,{p:[.18,1.78,1.60],t:[0,1.16,.38],fov:32}],[4.5,{p:[1.5,1.7,4.1],t:[.05,.95,-.4],fov:44},'w'],[6.85,{p:[.3,3.4,7.6],t:[-.9,6.0,-12],fov:58}]]),
  build(){const w=world();return{group:w.g,figures:[w.K],track:t=>({}),update(t,S){base(w,S,t);first(w,S,t,t);const K=w.K;
    if(t>2.9){const d=quint((t-2.95)/1.0),up=quint((t-4.2)/1.1);K.pose({...HOLD,head:[.34+.12*d-.62*up,.0-.25*up,0],lean:.04+.26*d*(1-up),L:[lerp(.075,.24,up),lerp(lerp(.925,.50,d),.72,up),lerp(lerp(.43,.52,d),.24,up)],R:[lerp(-.075,-.24,up),lerp(lerp(.925,.50,d),.72,up),lerp(lerp(.43,.52,d),.24,up)],face:{smile:.6-.3*up,plea:.3*up}});
      const f=quint((t-3.05)/.95);w.flower.position.set(.02*f,lerp(FL.y,.34,f),lerp(FL.z,.66,f));w.flower.rotation.x=.34-.34*f;}
    planted(w,.66,0,.06,t,{dir:[1,.15,-.35],wind:.7});w.cp.set(t,0,.22+.2*ss(4,6,t),[-.55,0,-1]);w.paper.set(t,-1);
    w.wPaper.position.set(.0,.93,.64);w.wPaper.scale.setScalar(.86);w.wPaper.set(t,{form:ss(.1,.75,t),burst:ss(1.45,2.05,t),wave:.004});w.wFlower.position.set(.0,.92,.64);w.wFlower.scale.setScalar(.86);w.wFlower.set(t,{form:ss(1.5,2.0,t),burst:ss(3.0,4.3,t),to:(i,h)=>[(h[0]-.5)*9,.1,-1-h[1]*7-0],wave:.004});
    S.lens=lerp(.006,.012,ss(2.5,3.5,t))*(1-ss(3.5,4.5,t))+.004;S.focus=t<3.2?[FL.x,FL.y,FL.z]:null;S.pts=[[-.62,.3,.42,.8,'#ffaa55'],frontal(.9,1.6,1.6,.7*(1-ss(3,4,t))),[-.05,1.02,.58,.07*(1-ss(3,3.6,t)),'#ffd9a0']];S.ex=1-.12*(1-ss(2.6,3.6,t));{const k=ss(2.8,4.2,t);S.pts.push([-.75,1.5,1.3,3.2*k,'#ffc080'],[1.0,1.9,-1.1,4.5*k,'#9fd0ff']);}S.shadow=lerp(2.2,11,ss(2.8,4.4,t));S.shadowAt=[0,.6,lerp(.3,-2,ss(2.8,4.4,t))];S.fog=.0052;}};}};

// 2 — the letter (6.85 .. 12.27)
const s2={in:6.85,out:12.27,cuts:[9.55,11.15],hits:[],rig:{hand:.14},
  cam:shots([[6.85,{p:[.6,1.55,2.05],t:[0,1.04,.3],fov:44}],[9.5,{p:[.20,1.65,2.75],t:[0,1.30,.1],fov:42}],[9.55,{p:[.55,1.25,1.95],t:[0,1.04,.08],fov:31}],[11.1,{p:[.36,1.20,1.66],t:[0,1.06,.08],fov:31}],[11.15,{p:[1.55,1.45,1.75],t:[.82,1.08,.0],fov:32}],[12.27,{p:[1.9,1.8,2.6],t:[.3,1.6,-2],fov:40}]]),
  build(){const w=world();return{group:w.g,figures:[w.K],track:t=>({}),update(t,S){base(w,S,t);const K=w.K,soft=ss(9.5,10.4,t),look=ss(11.2,11.9,t),scr=t<9.45?1:0,sc=Math.sin(t*13)*.035*scr;
    w.rock.visible=w.sheet.visible=w.ink.visible=w.quill.visible=true;w.rock.position.set(0,0,-.06);
    K.pose({...SITP,head:[.36-.30*soft,.0+.5*look,0],L:[.19,.62,.30],dL:[-.5,-.1,1],nL:[0,-1,0],cL:.2,R:[-.08+sc,.70,.36+.02*Math.sin(t*7)*scr],dR:[.3,-.55,.7],nR:[.7,0,.3],cR:1.0,face:{smile:.1+.55*soft,plea:.25*soft,close:.3*(1-soft)},eyes:[0,0]});
    w.sheet.position.set(0,.60,.38);w.sheet.rotation.set(.16,0,0);w.ink.position.set(0,.60,.38);w.ink.rotation.set(.16,0,0);w.ink.children;write(w,t,6.6,11.4,0,0,0);
    const hand=K.palm('R');w.quill.position.set(hand.x+.012,hand.y-.06,hand.z+.01);w.quill.rotation.set(-.55,0,-.35);
    w.flower.position.set(-.30,.565,.40);w.flower.rotation.set(1.1,0,.6);w.flower.set(1,t);
    planted(w,.82,0,.02,t,{dir:[1,.12,-.5],wind:.55+.45*ss(11,11.6,t),k:1+.25*ss(11,12,t)});w.cp.set(t,0,.16,[-.3,0,-1]);w.paper.set(t,-1);
    const up=quint((t-6.85)/1.3);w.wLetter.position.set(.02,lerp(.70,1.60,up),lerp(.42,.14,up)-1.2*ss(11.6,12.27,t));w.wLetter.set(t,{form:ss(6.8,7.5,t),burst:ss(11.55,12.5,t),to:(i,h)=>[-2+(h[0]-.5)*3,5+h[1]*3,-9],wave:.004});
    S.pts=[[-.62,.3,.42,2.1,'#ffaa55'],frontal(.6,1.5,1.4,.9),[0,.95,.55,.3,'#ffe4b8']];S.shadow=3.5;S.lens=.011;S.focus=t<9.5?[0,.9,.2]:t<11.15?[0,1.25,.2]:[.75,1.0,0];}};}};

// 3 — the god he does not believe in, and the prayer anyway (12.27 .. 22.96)
const s3={in:12.27,out:22.96,cuts:[17.15,20.25],hits:[[17.57,.3]],rig:{hand:.18},
  cam:shots([[12.27,{p:[.9,.62,5.2],t:[-1.3,6.6,-20],fov:54}],[16.0,{p:[.55,.5,4.3],t:[-1.6,7.6,-24],fov:56},'g'],[17.1,{p:[.45,.6,3.9],t:[-.9,4,-12],fov:52}],[17.15,{p:[.9,1.05,2.5],t:[.1,.95,0],fov:40}],[18.6,{p:[.55,1.45,2.15],t:[.02,1.50,.1],fov:38}],[20.2,{p:[.3,1.8,2.6],t:[0,1.62,0],fov:42}],
    [20.25,{p:[.55,1.25,2.05],t:[0,.6,1.15],fov:36}],[21.7,{p:[.20,1.02,1.62],t:[0,.66,1.15],fov:34},'g'],[22.55,{p:[.04,.99,1.36],t:[0,.70,1.14],fov:34},'g'],[22.96,{p:[.003,.762,1.156],t:[0,.70,1.14],fov:34},'g']]),
  build(){const w=world();return{group:w.g,figures:[w.K],track:t=>({}),update(t,S){base(w,S,t);const K=w.K;
    S.shadow=lerp(30,4,ss(17.0,17.2,t));S.shadowAt=t<17.15?[-1,3,-18]:[0,.8,.4];
    // he comes towards us past the god, and never looks up
    const go=clamp((t-12.6)/4.4),z=lerp(-7,0,go*go*(3-2*go)*.5+go*.5),ph=(z+7)*4.6,walk=1-ss(16.3,17.0,t);const lift=s=>Math.max(0,Math.sin(ph+s))*.13*walk,fw=s=>Math.cos(ph+s)*.27*walk;
    const stop=hit(t,17.57,{wind:.22,go:.16,over:.05}),bow=ss(18.0,18.6,t),cup=quint((t-18.3)/.55)*(1-ss(20.0,20.4,t));
    K.pose({o:[t<17.15?-.35*(1-go):0,0,t<17.15?z:0],hip:[0,.89-.015*walk+.02*Math.abs(Math.cos(ph))*walk,0],head:[.12+.26*bow-.30*cup,0,0],fL:[.11,lift(0),.02+fw(0)],fR:[-.11,lift(Math.PI),.02+fw(Math.PI)],
      eL:[1,-.5,-.3],eR:[-1,-.5,-.3],
      R:t<17.15?[-.46,.98,.26]:[lerp(-.46,-.48,stop),lerp(1.30,.90,stop)*(1-cup)+1.20*cup,lerp(.34,.30,stop)*(1-cup)+.36*cup],dR:[0,-.3,1],nR:[1,0,0],cR:t<17.15?1.25:lerp(1.25,.3,ss(17.8,18.3,t)),L:[lerp(.30,.11,cup),lerp(.80,1.20,cup),lerp(.06,.36,cup)],dL:[-.2*cup,-1+1.3*cup,.25+.5*cup],nL:[-1+.6*cup,cup*.8,0],face:{brow:.55*(1-ss(17.1,17.8,t)),close:bow*(1-ss(19.4,19.9,t)),plea:.6*bow,smile:.35*ss(19.6,20,t)},shrug:0});
    w.cp.set(t,0,.30+.25*walk,[.2,0,-1]);
    if(t<17.15){const hand=K.palm('R');w.sw.position.set(hand.x,hand.y-w.sw.guard+.10,hand.z+.02);w.sw.rotation.set(.12*Math.sin(ph),0,0);w.rb.set(t,[hand.x,hand.y+.08,hand.z],{dir:[.5,.05,-1],wind:.9});}
    else{const d=stop;planted(w,lerp(-.36,-.55,d),lerp(.55,0,d),lerp(.3,.34,d),t,{dir:[1,.1,-.1],wind:.8,rz:.04*(1-d)});}
    w.paper.set(t,-1);
    w.wGod.position.set(-2.4,10.2,-21);w.wGod.set(t,{form:ss(12.9,13.7,t),burst:ss(15.95,17.0,t),wave:.04});w.colossus.set(t,0,0);
    const rise=ss(18.55,20.2,t);w.wPray.position.set(.03,1.88+rise*.12,.20);w.wPray.set(t,{form:ss(18.5,19.0,t),burst:ss(19.85,21.9,t),to:(i,h)=>[(h[0]-.5)*.14,.56+h[1]*.02,1.15+(h[2]-.5)*.2],wave:.006});
    // the letter waits on a stone before him; the prayer sinks into it and something blue comes up out of the paper
    w.rock.visible=w.sheet.visible=w.ink.visible=true;w.rock.position.set(0,0,1.15);w.sheet.position.set(0,.385,1.15);w.ink.position.set(0,.385,1.15);w.sheet.rotation.set(0,0,0);w.ink.rotation.set(0,0,0);write(w,20,6,11,0,0,0);
    w.bloom.visible=t>21.35;const rise2=quint((t-21.35)/.9);w.bloom.position.set(0,.39+.20*rise2,1.14);w.bloom.scale.setScalar(Math.max(.001,rise2));w.bloom.rotation.set(0,t*.5,0);w.bloom.set(ss(21.7,22.7,t),t);
    w.flower.position.set(-.21,.40,1.02);w.flower.rotation.set(1.35,0,.9);w.flower.set(1,t);
    w.sparks.visible=t>19.9&&t<22.4;{for(let i=0;i<240;i++){const a=i*2.39996,u=clamp((t-19.9-(i%37)/37*.9)/1.0),rr=(1-u)*(.3+(i%13)*.04),s=.008*Math.sin(Math.PI*u);L.put(w.sparks,i,Math.cos(a+t*3)*rr,lerp(1.5+(i%9)*.07,.41,u*u),1.15+Math.sin(a+t*3)*rr,s,s,s);}w.sparks.instanceMatrix.needsUpdate=true;}
    S.ex=t>20.25?.8:1;S.near=t>20.25?.04:.3;S.flash=1.6*ss(22.68,22.96,t);S.flashC='#bfe0ff';S.lens=t<17.15?.004:.010;S.focus=t>20.25?[0,.55,1.15]:null;S.pts=t<17.15?[[-.62,.3,.42,1.2,'#ffaa55'],frontal(2,6,-22,260,'#6f8ff0'),frontal(-9,22,-27,200,'#9fb8ff'),frontal(1.5,2.5,4,4)]:[[-.62,.3,.42,1.6,'#ffaa55'],frontal(.9,1.6,2.0,.8),[0,lerp(1.5,.6,ss(19.9,21,t)),lerp(.5,1.15,ss(19.9,21,t)),(t<19.9?.3:.9)*ss(18.6,19.2,t),'#8fc4ff']];}};}};

// 7 — back in the dead field: his words make it bloom (64.07 .. 76.25)
const s7={in:64.07,out:76.25,cuts:[68.2,70.85],hits:[[70.88,.2]],rig:{hand:.15},
  cam:shots([[64.07,{p:[.5,1.55,1.45],t:[0,.62,.42],fov:36}],[68.15,{p:[.3,1.45,2.2],t:[0,1.28,.1],fov:40},'g'],[68.2,{p:[.55,1.35,2.5],t:[0,1.28,0],fov:38}],[70.8,{p:[.38,1.22,1.8],t:[0,1.06,0],fov:36},'g'],[70.85,{p:[.6,1.5,3.4],t:[0,1.1,-1],fov:46}],[73.4,{p:[.4,4.2,7.6],t:[0,.6,-4],fov:50}],[76.25,{p:[2.2,2.2,7.2],t:[-1.4,4.6,-18],fov:54}]]),
  build(){const w=world();return{group:w.g,figures:[w.K],track:t=>({}),update(t,S){base(w,S,t);const K=w.K,up=quint((t-68.25)/.8),st=quint((t-70.9)/1.6),front=t<70.88?-10:(t-70.88)*(t-70.88)*1.25+(t-70.88)*2.2;
    w.rock.visible=w.sheet.visible=w.ink.visible=t<73;w.quill.visible=t<70.9;w.rock.position.set(0,0,-.06);
    K.pose({...SITP,hip:[0,lerp(.44,.90,st),-.02],fL:[lerp(.20,.12,st),0,lerp(.50,.06,st)],fR:[lerp(-.20,-.12,st),0,lerp(.46,-.02,st)],lean:-.02,bend:lerp(.14,0,st),head:[lerp(.40,.05,up)-.12*st,.15*st*Math.sin(t*.8),0],L:[lerp(.19,.34,st),lerp(.62,.90,st),lerp(.30,.20,st)],dL:[-.5+1*st,-.1-.4*st,1-.6*st],nL:[0,-1+.6*st,0],cL:.2,R:[lerp(-.08+Math.sin(t*13)*.03*(t<68?1:0),-.34,st),lerp(.70,.90,st),lerp(.36,.20,st)],dR:[.3-.8*st,-.55,.7-.3*st],nR:[.7,0,.3],cR:lerp(1,.3,st),face:{smile:.15+.5*up,plea:.3*(1-up),close:.3*(1-up),wide:.6*ss(71,71.8,t)}});
    w.sheet.position.set(0,.60,.38);w.sheet.rotation.set(.16,0,0);w.ink.position.set(0,.60,.38);w.ink.rotation.set(.16,0,0);write(w,t,62,69,0,0,0);const hand=K.palm('R');w.quill.position.set(hand.x+.012,hand.y-.06,hand.z+.01);w.quill.rotation.set(-.55,0,-.35);
    w.flower.position.set(-.30,.565,.40);w.flower.rotation.set(1.1,0,.6);w.flower.set(1,t);w.flower.visible=t<72;
    planted(w,.86,0,-.05,t,{dir:[1,.12,-.3],wind:.7+.3*st});w.cp.set(t,0,.18+.45*ss(70.9,72,t),[-.3,0,-1]);
    w.wPoet.scale.setScalar(.78);w.wPoet.position.set(.0,lerp(.70,1.56,quint((t-65.4)/1.1)),lerp(.38,-.05,quint((t-65.4)/1.1)));w.wPoet.set(t,{form:ss(65.35,66.1,t),burst:ss(69.8,70.9,t),to:(i,h)=>[(h[0]-.5)*.3,1.35+(h[1]-.5)*.25,0],wave:.004});
    w.wSong.position.set(.0,1.36,-.05);w.wSong.set(t,{form:ss(70.55,70.95,t),burst:ss(71.6,73.2,t),to:(i,h)=>{const a=h[0]*6.28;return[Math.cos(a)*(2+h[1]*5),.3+h[2]*1.5,Math.sin(a)*(2+h[1]*5)-1];},wave:.006});
    w.paper.set(t,front);w.field.visible=t>70.85;const u=w.fm.userData.u;u.uR.value=front;u.uW.value=2.6;u.uPow.value=1.7;u.uRing.value=front-.8;u.uCx.value=0;u.uCz.value=0;
    // the song goes out over the ground as two ribbons of light
    w.trail.visible=t>70.9;for(let i=0;i<420;i++){const arm=i%3,q=(i/420),age=q*1.6,tt=Math.max(0,t-70.9-age),d=tt*tt*1.2+tt*2.2,a=arm*2.094+tt*1.25+1,s=tt>0?.030*(1-q):0;L.put(w.trail,i,Math.cos(a)*d,.55+.5*Math.sin(tt*3+arm)+Math.max(0,1.3-tt*1.6),Math.sin(a)*d-.3,s,s,s,tt*3,a,0);}w.trail.instanceMatrix.needsUpdate=true;
    const b=ss(70.9,75,t);S.pts=[[-.62,.3,.42,lerp(1.0,1.8,up),'#ffaa55'],frontal(.6,1.6,1.5,1.0),[0,2.5,-3,9*b,'#5f9dff'],frontal(-.9,1.7,1.9,2.2,'#bcd0ff')];S.shadow=lerp(3,16,ss(70.8,73,t));S.shadowAt=[0,.6,lerp(0,-4,b)];S.lens=t<70.85?.010:.004;S.focus=t<68.2?[0,.9,.2]:null;S.aurora=.5*ss(72,76,t);S.fogC='#152a72';}};}};

// 8 — why believe in God? (76.25 .. end), and back to the first picture
const s8={in:76.25,out:92.7,cuts:[81.55,85.65,T0],hits:[[82.75,.2],[83.95,.3]],rig:{hand:.15},
  cam:shots([[76.25,{p:[2.0,.75,5.6],t:[-1.7,8.5,-22],fov:56}],[79.0,{p:[1.6,.7,5.2],t:[-2.4,12,-30],fov:56},'g'],[81.5,{p:[1.1,1.0,5.0],t:[-2.9,17,-33],fov:54}],[81.55,{p:[-2.0,13,-6],t:[-3.2,20,-33],fov:44}],[83.0,{p:[-2.6,17,-13],t:[-3.2,21.3,-33],fov:42},'g'],[85.6,{p:[-2.8,17.6,-14],t:[-3.2,21.4,-33],fov:42},'g'],
    [85.65,{p:[4.2,1.15,4.6],t:[-1.2,4.2,-12],fov:50}],[88.9,{p:[5.5,7,18],t:[-3.2,11,-30],fov:58},'g'],[T0,{p:[.30,1.86,1.80],t:[0,1.17,.34],fov:32}],[92.7,{p:[.30,1.86,1.80],t:[0,1.17,.34],fov:32}]]),
  build(){const w=world();return{group:w.g,figures:[w.K],track:t=>({}),update(t,S){base(w,S,t);const K=w.K;
    if(t>=T0){ // the circle closes: the same hands, the same paper flower
      first(w,S,0,0);planted(w,.66,0,.06,0,{dir:[1,.15,-.35],wind:.7});w.cp.set(0,0,.22,[-.55,0,-1]);w.paper.set(0,-1);w.colossus.visible=false;w.field.visible=false;w.drift.visible=false;S.lens=.01;S.focus=[FL.x,FL.y,FL.z];S.pts=[[-.62,.3,.42,.8,'#ffaa55'],frontal(.9,1.6,1.6,.7),[-.05,1.02,.58,.07,'#ffd9a0']];S.ex=.88;S.shadow=2.2;S.shadowAt=[0,.6,.3];S.flash=1.5*(1-ss(T0,T0+.9,t));S.flashC='#fff0d8';S.ray=.3;return;}
    w.colossus.visible=true;w.drift.visible=true;w.field.visible=true;w.paper.set(t,200);const u=w.fm.userData.u;u.uR.value=200;u.uW.value=2;u.uPow.value=1.5;u.uRing.value=-99;
    const k=ss(77.7,81.9,t);w.colossus.set(t,k);
    const kn=hit(t,82.75,{wind:.3,go:.35,over:.02,back:.05}),pl=hit(t,83.95,{wind:.25,go:.2,over:.04}),ky=clamp(kn,0,1);
    K.pose({yaw:Math.PI+.10,o:[0,0,0],hip:[0,lerp(.90,.56,ky),0],lean:.04,bend:.08*ky,fL:[lerp(.12,.14,ky),0,lerp(.06,.36,ky)],fR:[-.13,lerp(0,.07,ky),lerp(-.02,-.46,ky)],kL:[.15,.2,1],kR:[-.1,-.6*ky,1],tR:ky,head:[-.42+.62*ss(83.2,84,t)-.45*ss(85.0,85.8,t),0,0],
      eL:[1,-.5,-.3],eR:[-1,-.5,-.3],R:[lerp(-.46,-.04,pl),lerp(lerp(.95,.92,ky),.86,pl)+.45*Math.sin(clamp(pl)*Math.PI)*.5,lerp(.25,.50,pl)],dR:[.2*pl,-.3,1-.4*pl],nR:[1,0,0],cR:1.2,L:[lerp(.30,.06,pl),lerp(.80,.80,pl),lerp(.10,.48,pl)],dL:[-.4*pl,-.4,.7],nL:[-1,0,0],cL:lerp(.3,1.1,pl),face:{wide:.8*ss(79,81.6,t)*(1-ss(83,84,t)),smile:.6*ss(83,85,t),plea:.5}});
    w.cp.set(t,Math.PI+.10,.35+.2*Math.sin(t),[.35,0,1]);
    {const hand=K.palm('R'),d=clamp(pl),sx=lerp(hand.x,.02,d),sy=lerp(hand.y-w.sw.guard+.10,-.12,d),sz=lerp(hand.z,-.52,d);w.sw.position.set(sx,sy,sz);w.sw.rotation.set(0,0,0);w.rb.set(t,[sx,sy+w.sw.guard-.02,sz],{dir:[1,.2,.25],wind:1,k:1.2+.8*ss(84,86,t)});}
    w.flower.visible=false;
    // the two words feed her
    const HERE=(i,h)=>[-3.2+(h[0]-.5)*5,19.5+(h[1]-.5)*5,-31];w.wYou.position.set(-1.3,lerp(6.5,8.5,ss(80.4,81.6,t)),-18);w.wYou.set(t,{form:ss(80.5,81.6,t)*(t<81.55?1:0),wave:.05});
    w.wGod2.position.set(-3.2,14.85,-27);w.wGod2.set(t,{form:ss(82.5,83.2,t),burst:ss(84.6,86.2,t),to:HERE,wave:.04});
    w.moon.set({p:[-31,lerp(150,161,ss(81,82,t)),-330],face:[0,0,1],power:1.25,eye:[0,8,20]});S.raySrc=[-31,160,-330];S.ray=.35+.45*ss(80,82,t)-.4*ss(81.4,81.6,t)*(1-ss(85.5,85.7,t));S.halo=.3;
    w.drift.set(t,[-1.5,0,-12],{k:ss(79,83,t),rad:16,ht:22,spin:.3,rise:.05});w.fire.set(t,[0,0,-6],1.2);
    S.aurora=.55+.45*ss(79,83,t);S.fog=.0042;S.fogC='#17307e';S.shadow=30;S.shadowAt=[-2,6,-18];S.lens=.002;
    S.pts=[[-.62,.3,.42,1.2,'#ffaa55'],frontal(-3,22,-22,70*k+10,'#9fc0ff'),frontal(1.2,2.2,2.5,2.5),[-3.2,4,-24,60,'#5f8dff'],[-3.2,1.2,-27,40,'#9fd8ff']];}};}};
export default [s1,s2,s3,s7,s8];
