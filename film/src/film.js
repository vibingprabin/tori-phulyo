import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {buildValley} from './valley.js';
import {buildSlope,TOP,C,R} from './slope.js';
import {skyColor,U,matte} from './light.js';
import {rng,lerp,clamp,smooth,col,mix,vary,wx,wy,hash,FPX} from './util.js';
import {Cubes} from './voxel.js';
import {DynCubes} from './dyn.js';
import {BoyRig,GirlRig} from './rig.js';
import {wordBoxes,drawWord,flat,onArc} from './words.js';
import * as CH from './characters.js';
import {makeSeq,CUE,V0,run} from './seq1.js';
import {makeClip} from './clip.js';
// Film page: window.renderFrame(frame,samples) -> PNG data url. Everything is a function of the frame number.
const q=new URLSearchParams(location.search),W=+q.get('w')||270,H=+q.get('h')||480,T0=31.76,T1=35.73;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fs,u)=>new FullScreenQuad(new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}));
const P22=1/Math.tan(25*Math.PI/180),AS=1080/1920;
async function init(){await document.fonts.ready;const voice=await(await fetch('/song/voice_curve.json')).json();
  const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setPixelRatio(1);rd.setSize(W,H,false);document.body.append(rd.domElement);rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.BasicShadowMap;rd.autoClear=false;
  let lost=false;rd.domElement.addEventListener('webglcontextlost',()=>{lost=true;});const g=rd.getContext();
  const film={sway:matte(1,undefined,true)},{layers,stats,info}=buildValley(voice,34,null,film),[F,M,N,G]=layers,sl=buildSlope(info.H),S=sl.layer;Object.assign(stats,sl.stats);
  info.beeHome=[wx(392,18),wy(1062,18),-18];const Q=makeSeq(info);window.layers=layers;window.S=S;
  // ---- moving things
  const scenes=[S.scene,N.scene],soft=matte(),boy=new BoyRig(scenes,soft,V0),vg=CH.unitFor(3.62),girl=new GirlRig(N.scene,soft,vg,info.girl,-.58);
  const cloth=new DynCubes(N.scene,soft,420),beeS=new DynCubes(S.scene,soft,520),beeN=new DynCubes(N.scene,soft,520),petS=new DynCubes(S.scene,soft,1700),petN=new DynCubes(N.scene,soft,1700),wS=new DynCubes(S.scene,matte(.3),16000),wM=new DynCubes(M.scene,matte(.25),5000),wF=new DynCubes(F.scene,matte(.22),7000);
  petS.mesh.receiveShadow=petN.mesh.receiveShadow=false;
  // ---- words
  // the first word stands on the INNER verge: he runs behind it, so no letter is ever covered
  const WR=3.35,WW=6.5,WA=-2.52,w1=wordBoxes('घुम्तीदेखि',{cells:120,width:WW,depth:5,seed:41,em:.07}),w2=wordBoxes('फेदीमा',{cells:72,width:11.5,depth:6,seed:42,em:.035}),w3=wordBoxes('झरेर',{cells:60,width:2.9,depth:8,seed:43,em:.12,shade:'#f3e6d0'}),wa=wordBoxes('आ',{cells:60,width:wx(932,145)*.92,depth:11,seed:44});stats.words=[w1,w2,w3,wa].map(w=>[w.boxes.length,+w.height.toFixed(2),w.parts.join('|')]);
  const p1=onArc([C[0],TOP-.03,C[2]],WR,WA,WA+WW/WR,WW),PX=-9.3,p2=flat(PX,Math.max(...[-5,-3,0,3,5].map(d=>info.H(PX+d,-47)))+.05,-46.6,0),pa=flat(wx(519,145),wy(816,145),-146,-.30);
  const Eu=new THREE.Euler(),Qt=new THREE.Quaternion();
  const p3=f=>{const L=w3.parts.map((_,k)=>{const l=Q.letter(k,f,w3.cx[k],w3.height),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(l.rx,l.ry,l.rz,'YXZ')),h=w3.height/2,wd=w3.wid[k]/2,dp=w3.s*3.5,e=new THREE.Matrix4().makeRotationFromQuaternion(q).elements,ext=Math.abs(e[1])*wd+Math.abs(e[5])*h+Math.abs(e[9])*dp;return{c:new THREE.Vector3(l.p[0],l.p[1]+ext,l.p[2]),q,h};});
    return b=>{const l=L[b.k];return{p:new THREE.Vector3(b.x-w3.cx[b.k],b.y-l.h,b.z).applyQuaternion(l.q).add(l.c),q:l.q};};};
  const bw=(cue,f)=>clamp((f-(cue-4))/4);let wState='';
  function words(f){const D2=window.DRAFT2,b1w=D2?(f>704&&f<803?1:0):bw(763,f),lit=D2?Math.round(12*smooth(758,764,f)*(1-.7*smooth(764,790,f)))/12:-1;if(D2)w1.em=.015+.22*lit;const key=[b1w+lit*10,bw(820,f)-smooth(872,884,f)*2,bw(853,f)<1?bw(853,f):f<869.6?1:f<935?f:'end',bw(953,f)].join();if(key===wState)return;const old=wState.split(',');wState=key;
    const b1=b1w,b3=bw(853,f);if(old[0]!==key.split(',')[0]||old[2]!==key.split(',')[2]){const c=new Cubes();if(b1>0)drawWord(c,w1,p1,b1);if(b3>0&&f<1000)drawWord(c,w3,p3(f),b3);wS.load(c);}
    const c=new Cubes(),b2=bw(820,f)*(1-smooth(872,884,f));if(b2>0)drawWord(c,w2,p2,b2);wM.load(c);
    const a=new Cubes(),ba=bw(953,f);if(ba>0)drawWord(a,wa,pa,ba,b=>[(b.e-.5)*9,-5-b.d*7,2+4*b.d]);wF.load(a);}
  // ---- light on the voice ridge: at the height he sings, the moment he sings it
  const glow=new DynCubes(F.scene,soft,900),dots=[];{const r=rng(61);for(let px=-20;px<1100;px+=2.6)dots.push([px,r(),.12+r()*.2,r()*.3,r()*.5]);}
  function ridge(f){const c=new Cubes(),t=f/30,uT=(t-T0)/(T1-T0);if(uT>0){const px=lerp(info.U0,info.U1,Math.min(uT,1)),fade=1-smooth(T1-.1,T1+.4,t);for(const[x,k0,s,dy,dz]of dots){if(x>px)break;const k=clamp(1-(px-x)/520)*fade;if(k0>.25+.6*k)continue;const X=wx(x,149.2);c.push(X,info.crest(X*info.RZ/149.2)+.05+dy,-148.2+dz,s,s,s,col('#ffe0b4'),undefined,undefined,0,.05+1.7*k*k*k);}
      const z=140,k=z/info.RZ,gx=wx(px,z),gy=info.crest(wx(px,info.RZ))*k+.35;info.glint=[gx,gy,-z];const L=clamp((voice.db[Math.round(t*100)]+20)/18,.35,1);for(const[a,b,s]of[[0,0,.62],[1,0,.34],[-1,0,.34],[0,1,.34],[0,-1,.34],[2,0,.18],[-2,0,.18],[0,2,.18],[0,-2,.18]])c.push(gx+a*.62,gy+b*.62,-z,s,s,s,col('#ffe2ae'),undefined,undefined,0,6*fade*L);}
    glow.load(c);}
  // ---- petals: drifting air, the fall's rising stream, bursts, and the twenty of the locked picture
  const pc=['#ffcb18','#ffd62f','#f9bd0c'].map(col),soilC=['#7a5232','#8a5c38','#8b7a6a'].map(col),rr=rng(91),air=[],spray=[];
  for(let i=0;i<140;i++){const f=858+rr()*36,a=Q.anchor(f),cm=Q.camera(f).pos,u=rr()*.85+.1;air.push({f,p:[0,1,2].map(k=>lerp(cm[k],a[k],u)+(rr()-.5)*(k===1?5:4.5)),a:rr()*6.28,s:.055+rr()*.045,c:pc[rr()*3|0],k:rr()});}
  const drift=[];for(let i=0;i<70;i++){drift.push({p:[C[0]+(rr()-.5)*14,TOP+.8+rr()*4.5,C[2]-1+(rr()-.5)*13],a:rr()*6.28,s:.05+rr()*.035,c:pc[rr()*3|0],k:rr()});}
  for(const[bi,b]of Q.bursts.entries())for(let i=0;i<b.n+b.soil;i++){const an=rr()*6.28,sp=(.5+rr())*b.s,so=i>=b.n;spray.push({b,so,vx:Math.cos(an)*sp*(so?1.6:2.3),vz:Math.sin(an)*sp*(so?1.4:1.8)-(b.p?.9:0),vy:(so?1.6+rr()*2:2.2+rr()*3.4)*b.s,s:so?.05+rr()*.09:.055+rr()*.04,a:rr()*6.28,c:so?soilC[rr()*3|0]:pc[rr()*3|0],k:rr(),j:[(rr()-.5)*.7,rr()*.3,(rr()-.5)*.5],life:so?26:b.f===CUE.land?12+rr()*12:b.f>930?6+rr()*6:70+rr()*50});}
  const dust=col('#c9a884');
  function petals(f){const cS=new Cubes(),cN=new Cubes(),t=f/30,push=(o,x,y,z,s,a,c,flat=.3)=>{Eu.set(a*1.3,a,a*.7);Qt.setFromEuler(Eu);o.push(x,y,z,s,s*flat,s*.8,c,Qt,undefined,0,.08);};
    if(f<935)for(const p of drift){const u=t+p.k*9,x=p.p[0]+((u*.5+p.k*14)%14)-7,s=p.s*(1-smooth(5,7,Math.abs(x-C[0])));if(s<.004)continue;push(cS,x,p.p[1]+.25*Math.sin(u*1.3+p.a),p.p[2]-.2*u%3,s,p.a+u*2.2,p.c);}
    for(const p of air){const u=(f-p.f)/30,s=p.s*smooth(-1.0,-.6,u)*(1-smooth(.7,1.5,u));if(s<.004)continue;const x=p.p[0]+.3*Math.sin(u*2+p.a),z=p.p[2]+.3*Math.cos(u*1.6+p.a),y=p.p[1]+u*1.4;push(x>.29*z-.2?cN:cS,x,y,z,s,p.a+u*(4+4*p.k),p.c);}
    for(const p of spray){const u=(f-p.b.f)/30;if(u<=0||f-p.b.f>p.life)continue;const o=p.b.p||(()=>{const e=run(p.b.f+6*p.k);return[e.x,TOP+.08,e.z];})(),k=p.so?.6:2.6,d=(1-Math.exp(-k*u))/k,gr=p.so?9:.42*(1-Math.exp(-3*u)),flo=o[1]-.10;let y=o[1]+p.j[1]+p.vy*d-(p.so?gr*u*u/2*1.4:gr*u*1.6);const down=y<flo&&!(p.so&&p.b.f<CUE.land);if(down)y=flo+.02;const s=p.s*(1-smooth(p.life-Math.min(12,p.life*.6),p.life,f-p.b.f)),x=o[0]+p.j[0]+p.vx*d+(p.so?0:.15*Math.sin(u*3+p.a)),z=o[2]+p.j[2]+p.vz*d;push(x>.29*z-.2||p.b.f>=CUE.land?cN:cS,x,y,z,s,p.a+(down?0:u*7),p.c,p.so?.9:.3);}
    // skid dust: small pale cubes along the braking line
    for(let i=0;i<60;i++){const f0=805+hash(i,1,9)*12,u=(f-f0)/30;if(u<=0||u>.75)continue;const e=run(f0),a=hash(i,2,9)*6.28,s=(.05+.10*hash(i,3,9))*(1-u/.75);push(cS,e.x+Math.sin(e.h)*.4+Math.cos(a)*u*1.1,TOP+.05+u*(1.2-u)*(.5+hash(i,4,9)),e.z+Math.cos(e.h)*.4+Math.sin(a)*u*1.1,s,a+u*3,dust,.9);}
    // running dust: one puff per footfall
    for(let j=0;j<5;j++){const f0=757+9.5*j,e=run(f0+2);for(let i=0;i<9;i++){const u=(f-f0)/30;if(u<=0||u>.45)continue;const a=hash(i,j,19)*6.28,s=.075*(1-u/.45);push(cS,e.x+Math.cos(a)*u*.8,TOP+.05+u*.6*hash(i,j,20),e.z+Math.sin(a)*u*.8,s,a,dust,.9);}}
    if(f>940){const w=smooth(940,975,f);info.floaters.forEach((p,i)=>{const u=t-34,k=hash(i,7,3);cN.push(p.p[0]+u*(.10+.14*k),p.p[1]-u*(.10+.1*k)+.05*Math.sin(u*1.7+i),p.p[2]+u*.05,.08*w,.025*w,.065*w,p.c,new THREE.Quaternion().setFromEuler(new THREE.Euler(u*(.5+k),u*.8,u*.3)).multiply(new THREE.Quaternion(...p.q)),undefined,0,.08);});}
    petS.load(cS);petN.load(cN);}
  // ---- portrait light: a soft bounce from the camera side while his face carries the story; gone before the locked picture
  const kicks=scenes.map(sc=>{const l=new THREE.DirectionalLight(0xffd9b0,0);sc.add(l,l.target);return l;});
  function kick(f){const c=Q.camera(f).pos,a=Q.anchor(f);for(const l of kicks){l.intensity=Q.kick(f);l.position.set(c[0]-a[0],c[1]-a[1]+1.5,c[2]-a[2]);l.target.position.set(0,0,0);l.target.updateMatrixWorld();}}
  // ---- contact: the real body against the real ground, once at start-up
  const clip=makeClip([S.scene,N.scene]);{const at=(f,lim)=>{boy.pose(Q.boy(f));return clip.body(boy,false,lim);};
    Q.hits.forEach((h,i)=>{for(let k=0;k<3;k++)Q.setContact(i,-at(h.f+1e-6,h.g+.2).gap);});for(let k=0;k<3;k++)Q.setSit(Q.hips(930)[1]-at(930).gap);
    const f0=850,f1=990,n=f1-f0+2,up=new Float64Array(n),fwd=new Float64Array(n);for(let it=0;it<4;it++){Q.setFix({f0,f1,up,fwd});const du=[],dz=[];for(let i=0;i<n-1;i++){const e=at(f0+i);du.push(e.up);dz.push(e.back);}
      for(const[t,d]of[[up,du],[fwd,dz]]){const want=d.map((v,i)=>v>.012&&i<n-22?t[i]+v+.012:0);for(let i=0;i<n-1;i++){let m=t[i];for(let j=-3;j<=3;j++)if(want[i+j]>0)m=Math.max(m,want[i+j]*(1-smooth(0,4,Math.abs(j))));t[i]=m;}}}
    const LX=k=>f=>{const pl=p3(f),q=[];for(const b of w3.boxes)if(b.k===k){const o=pl(b);q.push(o.p.x,o.p.y,o.p.z);}return clip.points(q);};
    [0,1,2].forEach(k=>{const F0=869,up=new Float64Array(75);for(let it=0;it<3;it++){Q.LETFIX[k]={f0:F0,up};const w=[];for(let i=0;i<74;i++)w.push(LX(k)(F0+i).up);for(let i=0;i<74;i++){let m=up[i];for(let j=-3;j<=3;j++)if(w[i+j]>.004)m=Math.max(m,(up[i]+w[i+j]+.01)*(1-smooth(0,4,Math.abs(j))));up[i]=m;}}});window.letterClip=(k,f)=>LX(k)(f);}
  // ---- place everything for one moment
  function setTime(f){const t=f/30;U.wind.value.set(t,Q.wind(f));boy.to(f<915.5?0:1);boy.pose(Q.boy(f));const on=f>=949;girl.show(on);cloth.mesh.visible=on;
    if(on){const hang=girl.pose(Q.girl(f)),c=new Cubes(),r=rng(77),ph=t*2.2,e=hang[5],e0=girl.home||(girl.home=(()=>{const h=girl.pose({headYaw:-.27});girl.pose(Q.girl(f));return h[5];})()),w=(i,a)=>Math.sin(ph+i*1.5)*a;CH.braid(c,hang,22,.20,r);
      const d=(i,p)=>[p[0],p[1]+w(i,.05)*.7,p[2]+w(i+.7,.04)];
      CH.ribbon(c,[e,d(.3,[e0[0]-.5,e0[1]-.02,e0[2]+.4]),d(1.6,[e0[0]-1.15,e0[1]+.42,e0[2]+.9]),[e0[0]-1.9,e0[1]+.30+w(1,.05),e0[2]+1.5],d(4,[e0[0]-2.6,e0[1]-.08,e0[2]+2.1]),d(5.2,[e0[0]-3.3,e0[1]+.02,e0[2]+2.7]),d(6.5,[e0[0]-3.9,e0[1]+.42,e0[2]+3.3])],110,.17,r);
      CH.ribbon(c,[e,d(.2,[e0[0]-.4,e0[1]-.22,e0[2]+.3]),d(1.4,[e0[0]-1.0,e0[1]-.12,e0[2]+.7]),d(2.7,[e0[0]-1.6,e0[1]-.36,e0[2]+1.1]),d(4,[e0[0]-2.2,e0[1]-.62,e0[2]+1.5])],70,.13,r,'#c20f20');cloth.load(c);}
    const b=Q.bee(f),bc=new Cubes();CH.bee(bc,{p:b.p,yaw:b.yaw,pitch:b.pitch,s:.0245,r:rng(78),glint:b.glint,flap:b.flap});(f<900?beeS:beeN).load(bc);(f<900?beeN:beeS).load(new Cubes());
    words(f);ridge(f);petals(f);kick(f);G.on=f>996;info.front.visible=info.ridgeBack.visible=f<982;for(const m of S.wing)m.visible=f>913.5&&f<966.5;}
  // ---- renderer
  const mk=(w,h,type,d=false)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),one=mk(W,H,THREE.HalfFloatType,true),acc=mk(W,H,THREE.FloatType);
  const cam=new THREE.PerspectiveCamera(50,AS,.35,420);cam.rotation.order='YXZ';const X=new THREE.Vector3(),Y=new THREE.Vector3();
  const sky=pass(skyColor()+`uniform vec4 k;uniform mat3 rot;void main(){vec2 n=v*2.-1.;n=(n+k.zw)/k.xy;gl_FragColor=vec4(skyc(normalize(rot*vec3(n.x,n.y,-1.))),1.);}`,{warm:U.warm,cool:U.cool,k:{value:new THREE.Vector4()},rot:{value:new THREE.Matrix3()}});
  const add=pass('uniform sampler2D m;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(m,v).rgb,vec3(24.))*w,1.);}',{m:{value:one.texture},w:{value:1}});Object.assign(add.material,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
  const down=pass('uniform sampler2D m;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){float g=exp(-float(i*i+j*j)*.16);vec3 s=texture2D(m,v+vec2(i,j)*p).rgb;if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-4);s=min(s,vec3(9.));}c+=s*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{m:{value:null},p:{value:new THREE.Vector2()},th:{value:0}});
  const mips=[];{let w=W,h=H;const lv=Math.round(Math.log2(W/270))+4;for(let i=0;i<lv;i++){w=Math.max(4,w>>1);h=Math.max(4,h>>1);mips.push(mk(w,h,THREE.HalfFloatType));}}
  const u={m:{value:acc.texture},ex:{value:1},sd:{value:0}};mips.forEach((m,i)=>u['b'+i]={value:m.texture});
  const fin=pass(`uniform sampler2D m;uniform float ex;uniform float sd;${mips.map((_,i)=>`uniform sampler2D b${i};`).join('')}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(m,v).rgb;vec3 b=vec3(0.);${mips.map((_,i)=>`b+=texture2D(b${i},v).rgb*${(i<2?.10:.16).toFixed(2)};`).join('')}c+=b*vec3(1.05,.9,.72);
 float s=exp(-length((v-vec2(-.05,.66))*vec2(1.,1.5))*3.);c+=vec3(1.,.56,.24)*s*.07;
 c*=ex*.78;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.06);
 vec3 o=film(c);o=mix(o,film(vec3(l)),smoothstep(.75,1.,l)*.15);
 float L=dot(o,vec3(.3,.59,.11));o+=mix(vec3(-.004,.006,.022),vec3(.022,.006,-.022),smoothstep(0.,.7,L))*(1.-L);
 vec2 q=(v-.5)*vec2(.95,.9);o*=1.-.62*pow(dot(q,q)*1.6,1.35);
 o=mix(o*12.92,1.055*pow(max(o,1e-4),vec3(1./2.4))-.055,step(.0031308,o));o+=(h1(gl_FragCoord.xy+sd)-.5)*.010;gl_FragColor=vec4(o,1.);}`,u);
  // the same evenly spread sub-frame pattern for every frame: lens, light, time and edges never flicker
  const perms=new Map(),strat=(d,i,n)=>{const id=d+'/'+n;let p=perms.get(id);if(!p){const r=rng(1000+d*17+n);p=[...Array(n).keys()];for(let k=n-1;k>0;k--){const j=r()*(k+1)|0;[p[k],p[j]]=[p[j],p[k]];}perms.set(id,p);}return(p[i]+.5)/n;};
  const tri=x=>x<.5?Math.sqrt(2*x)-1:1-Math.sqrt(2-2*x);
  async function draw(f,n){const t0=performance.now();add.material.uniforms.w.value=1/n;rd.setClearColor(0,1);rd.setRenderTarget(acc);rd.clear();
    for(let i=0;i<n;i++){const ft=f+(strat(0,i,n)-.5)*Q.shutter(f);setTime(ft);const c=Q.camera(ft);cam.rotation.set(c.pitch,c.yaw,c.roll);cam.position.set(...c.pos);cam.updateMatrixWorld();X.setFromMatrixColumn(cam.matrixWorld,0);Y.setFromMatrixColumn(cam.matrixWorld,1);
      const jx=tri(strat(1,i,n))*1.54/W,jy=tri(strat(2,i,n))*1.54/H,ra=Math.sqrt((i+.5)/n),an=i*2.39996,dx=ra*Math.cos(an),dy=ra*Math.sin(an),ez=P22*c.zoom,ex=ez/AS;
      sky.material.uniforms.k.value.set(ex,ez,jx,jy-.2083);sky.material.uniforms.rot.value.setFromMatrix4(cam.matrixWorld);
      rd.setRenderTarget(one);rd.setClearColor(0,1);rd.clear();sky.render(rd);let li=0;
      for(const[L,keep]of[[F],[M],[S],[N,1],[G]]){li++;if(L===G&&!G.on||L===S&&ft>1019)continue;rd.setRenderTarget(one);if(!(keep&&ft<=1019))rd.clearDepth();
        // light directions: evenly spread over the sky, different order in each slab
        const sk=Math.floor(strat(10+(li===4?3:li),i,n)*n);let k=0;const seq=[strat(20,i,n),strat(21,i,n),strat(22,i,n),strat(23,i,n),strat(24,i,n),strat(25,i,n),strat(26,i,n),strat(27,i,n),strat(28,i,n),(sk+.5)/n,(sk*.6180339887)%1,strat(29,i,n),strat(30,i,n),strat(31,i,n)];L.sample(()=>seq[k++]);
        const a=L.lens*(L===G?1:c.lens),zf=c.focus;cam.position.set(c.pos[0]+(X.x*dx+Y.x*dy)*a,c.pos[1]+(X.y*dx+Y.y*dy)*a,c.pos[2]+(X.z*dx+Y.z*dy)*a);cam.updateMatrixWorld();const e=cam.projectionMatrix.elements;e[0]=ex;e[5]=ez;e[8]=jx-dx*a/zf*ex;e[9]=-.2083+jy-dy*a/zf*ez;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();rd.render(L.scene,cam);}
      rd.setRenderTarget(acc);add.render(rd);if(i%4===3){g.finish();await new Promise(f=>setTimeout(f,0));if(lost)throw new Error('context lost');}}
    let src=acc,w=W,h=H;mips.forEach((m,i)=>{down.material.uniforms.m.value=src.texture;down.material.uniforms.p.value.set(1/w,1/h);down.material.uniforms.th.value=i?0:1.25;rd.setRenderTarget(m);down.render(rd);src=m;w=m.width;h=m.height;});
    globalThis.gc?.();u.sd.value=f%97;rd.setRenderTarget(null);fin.render(rd);g.finish();const png=rd.domElement.toDataURL('image/png');return{png,ms:Math.round(performance.now()-t0),err:g.getError()};}
  // ---- diagnostic picture: bare terrain, sky magenta, any face that lies inside the ground cyan. Returns counts and (png=true) the picture.
  const dt=new THREE.DataTexture(new Float32Array(400*800),400,800,THREE.RedFormat,THREE.FloatType);for(let j=0;j<800;j++)for(let i=0;i<400;i++)dt.image.data[j*400+i]=clip.top(-20+(i+.5)*.05,-30+(j+.5)*.05);dt.needsUpdate=true;U.topT.value=dt;const d8=mk(W,H,THREE.UnsignedByteType,true);
  // hazy=false leaves out the snow peaks and foothills, whose feet fade completely into sky by design; holes() counts a pixel only if it is shut in both views
  window.holes=f=>{const a=diag(f,false,true),b=diag(f,false,false),B=new Set(b.set);const s=a.set.filter(i=>B.has(i));return{cyan:Math.max(a.cyan,b.cyan),shut:s.length,at:s.slice(0,5).map(i=>[i%W,H-1-(i/W|0)]),hole:b.hole,low:a.low};};
  window.diag=(f,png=false,hazy=true)=>{const set=[];const at=[];setTime(f);const c=Q.camera(f),hid=[],TR=hazy?/ridge|foothills|Sides|peaks|mid$|Ground|slopeFar|Back/:/ridge|midSides|mid$|Ground|slopeFar|Back/;for(const L of layers.concat(S))L.scene.traverse(m=>{if(m.isInstancedMesh&&m.visible&&!TR.test(m.name)){m.visible=false;hid.push(m);}});
    U.diag.value=1;cam.rotation.set(c.pitch,c.yaw,c.roll);cam.position.set(...c.pos);cam.updateMatrixWorld();const ez=P22*c.zoom,e=cam.projectionMatrix.elements;e[0]=ez/AS;e[5]=ez;e[8]=0;e[9]=-.2083;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    rd.setRenderTarget(d8);rd.setClearColor(0xff00ff,1);rd.clear();for(const L of[F,M,S,N]){if(L===S&&f>1019)continue;if(L!==N)rd.clearDepth();rd.render(L.scene,cam);}U.diag.value=0;for(const m of hid)m.visible=true;
    const a=new Uint8Array(W*H*4);rd.readRenderTargetPixels(d8,0,0,W,H,a);const E=cam.matrixWorld.elements;let cyan=0,hole=0,low=0;
    // a real hole has ground above it at the SAME compass direction; the edge of a cliff in a tilted view does not
    const above=(vx,vy,vz)=>{const h=Math.hypot(vx,vz),t0=vy/h;for(let k=1;k<=50;k++){const t=t0+k*.012,q=[vx/h,t,vz/h],a1=E[0]*q[0]+E[1]*q[1]+E[2]*q[2],b1=E[4]*q[0]+E[5]*q[1]+E[6]*q[2],c1=-(E[8]*q[0]+E[9]*q[1]+E[10]*q[2]);if(c1<=0)return false;const X1=Math.floor((a1/c1*ez/AS+1)/2*W),Y1=Math.floor((b1/c1*ez+.2083+1)/2*H);if(X1<0||X1>=W||Y1>=H||Y1<0)return false;const i=(Y1*W+X1)*4;if(!(a[i]>200&&a[i+1]<60&&a[i+2]>200))return true;}return false;};for(let x=0;x<W;x++){let seen=0;for(let y=H-1;y>=0;y--){const i=(y*W+x)*4,mg=a[i]>200&&a[i+1]<60&&a[i+2]>200;if(a[i]<30&&a[i+1]>225&&a[i+2]>225)cyan++;if(!mg)seen++;else{const nx=((x+.5)/W*2-1)/(ez/AS),ny=((y+.5)/H*2-1-.2083)/ez,vx=E[0]*nx+E[4]*ny-E[8],vy=E[1]*nx+E[5]*ny-E[9],vz=E[2]*nx+E[6]*ny-E[10];if(vy/Math.hypot(vx,vy,vz)<-.02)low++;else if(seen>2&&above(vx,vy,vz)){hole++;if(at.length<6)at.push([x,H-1-y]);}}}}
    let shut=0;{const q=[],on=new Uint8Array(W*H),mg=i=>a[i*4]>200&&a[i*4+1]<60&&a[i*4+2]>200,add=i=>{if(!on[i]&&mg(i)){on[i]=1;q.push(i);}};for(let x=0;x<W;x++)add((H-1)*W+x);while(q.length){const i=q.pop(),x=i%W;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X1=x+dx,Y1=(i/W|0)+dy;if(X1>=0&&X1<W&&Y1>=0&&Y1<H)add(Y1*W+X1);}}for(let i=0;i<W*H;i++)if(mg(i)&&!on[i]){shut++;set.push(i);if(at.length<9)at.push(['shut',i%W,H-1-(i/W|0)]);}}
    let url=null;if(png){const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d'),d=x.createImageData(W,H);for(let y=0;y<H;y++)d.data.set(a.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);x.putImageData(d,0,0);url=k.toDataURL();}return{cyan,hole,low,shut,set,at,url};};
  window.renderFrame=draw;window.w1=w1;window.p1=p1;window.setTime=setTime;window.probe=(f,pts)=>{const c=Q.camera(f);cam.rotation.set(c.pitch,c.yaw,c.roll);cam.position.set(...c.pos);cam.updateMatrixWorld();const ez=P22*c.zoom;return pts.map(p=>{const v=new THREE.Vector3(...p).applyMatrix4(cam.matrixWorld.clone().invert());return[540*(1+v.x/-v.z*ez/AS),960*(1-(v.y/-v.z*ez+.2083)),-v.z].map(x=>+x.toFixed(1));});};window.seq=Q;window.boyRig=boy;window.p3=p3;window.w3=w3;window.clip=clip;window.info=info;
  setTime(1020);globalThis.gc?.();const total=Object.entries(stats).filter(([k,v])=>typeof v==='number'&&!['tips','textH'].includes(k)).reduce((a,[,v])=>a+v,0);return{stats,total};}
window.result=init().catch(e=>({error:String(e.stack||e)}));window.ready=true;
