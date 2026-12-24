import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {buildValley} from './valley.js';
import {skyColor,U,matte,Layer} from './light.js';
import {rng,lerp,clamp,smooth,col,mix,vary,noise,wx,wy} from './util.js';
import {Cubes,heightfield} from './voxel.js';
import {DynCubes} from './dyn.js';
import {BoyRig,GirlRig} from './rig.js';
import {wordBoxes,drawWord} from './words.js';
import {plant} from './mustard.js';
import {bigFlower,bigLeaf,plait,stem} from './dprops.js';
import {heldPitch,headline} from './vline.js';
import {voiceCurve} from './voice.js';
import * as CH from './characters.js';
import {makeSeq,V0} from './seq1.js';
import {makeScenes} from './dscenes.js';
// ROUGH DRAFT page for every scene but seq1. Layers: F M N (valley, world camera), E (stage with its own camera), G, T (words pinned to the lens).
const q=new URLSearchParams(location.search),W=+q.get('w')||270,H=+q.get('h')||480,P22=1/Math.tan(25*Math.PI/180),AS=1080/1920;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(fs,u)=>new FullScreenQuad(new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}));
async function init(){await document.fonts.ready;const voice=await(await fetch('/song/voice_curve.json')).json();
  const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setPixelRatio(1);rd.setSize(W,H,false);document.body.append(rd.domElement);rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.BasicShadowMap;rd.autoClear=false;
  let lost=false;rd.domElement.addEventListener('webglcontextlost',()=>{lost=true;});const g=rd.getContext();
  const film={sway:matte(1,undefined,true)},{layers,stats,info}=buildValley(voice,34,null,film),[F,M,N,G]=layers;info.beeHome=[wx(392,18),wy(1062,18),-18];const Q=makeSeq(info);
  const E=new Layer({center:[0,1.5,0],radius:9,lens:.02,bias:.02}),T=new Layer({center:[0,0,-10],radius:6,lens:0,bias:.02}),soft=matte();
  for(const[L,k]of[[E,1.1],[T,1.5]]){const l=new THREE.DirectionalLight(0xffd9b0,k);l.position.set(.35,.35,1);L.scene.add(l);}
  // ---- static stages
  const sets={},add=(n,o,m=soft)=>{stats[n]=o.n;const e=o.mesh(m);e.visible=false;e.name=n;E.scene.add(e);(sets[n.split('.')[0]]??=[]).push(e);return e;},r=rng(501);
  const grass=['#6e8c34','#7a5232','#7f9a3c'].map(col);
  const field=(n,o,x0,x1,z0,z1,hf,ok,hh=1)=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,r()),z=lerp(z0,z1,r());if(ok(x,z))plant(o,x,hf(x,z),z,hh*(.8+r()*.5),r,{fl:.20,heads:4,per:3});}};
  {let o=new Cubes();const h=(x,z)=>.14*Math.round(noise(x*.5,z*.5,3)*.9)-.02+(z<-3?(-z-3)*.32:0);heightfield(o,{x0:-9,z0:-11,nx:128,nz:112,s:.14,h,minY:-1,color:(x,y,z)=>vary(grass[noise(x,z,4)>-.1?0:1],r,.15)});add('meadow.ground',o);
    o=new Cubes();field(330,o,-8.5,8.5,-10.5,-2.0,h,(x,z)=>Math.hypot(x,z+2.9)>3.3,1.35);add('meadow.back',o,film.sway);o=new Cubes();field(46,o,-4.5,4.5,-1.6,1.9,h,(x,z)=>Math.abs(x)>1.9,1.0);add('meadow.side',o,film.sway);
    o=new Cubes();const tr=rng(8);for(let y=0;y<60;y++)for(let a=0;a<22;a++){const R0=.72-.006*y+(y<4?.12*(4-y):0),t=a/22*6.283;o.push(Math.cos(t)*R0+.02*y*.4,y*.2,-2.9+Math.sin(t)*R0,.22,.21,.22,vary(col(['#4a2f22','#5d3d2a','#3a251d'][tr()*3|0]),tr,.15),undefined,undefined,.3);}const trunkO=o;o=new Cubes();for(let i=0;i<2600;i++){const a=tr()*6.28,d=1+tr()*5.5,y=5.6+tr()*2.6-.10*d*d*.35,s=.14+tr()*.2;o.push(Math.cos(a)*d,y,-2.9+Math.sin(a)*Math.min(d,4.5),s,s*.6,s*1.2,vary(col(['#6fa52e','#8fbf3a','#a8cf4a'][tr()*3|0]),tr,.14),new THREE.Quaternion().setFromEuler(new THREE.Euler(tr()*3,tr()*6,tr()*3)),undefined,.1,.02);}add('trunk.crown',o).castShadow=false;o=trunkO;add('trunk.a',o);}
  {// the stone ring round the tree, as in the wide shot (that one is .72 of this size)
    const o=new Cubes(),q=rng(12);for(let k=0;k<2;k++)for(let a=0;a<44;a++){const R=2.9-k*.76,g=a/44*6.283;o.push(Math.cos(g)*R,.24+k*.47,-2.9+Math.sin(g)*R,.52,.50,.52,vary(col('#a79a88'),q,.14),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-g),undefined,.4);}add('trunk.ring',o);}
  {// the flowers the bee dives through
    const o=new Cubes();for(let i=0;i<54;i++){const a=i*2.4,z=1.5+i*.52,d=z>2.5&&z<16?2.5+r()*1.9:1.9+r()*2.0,k=.5+r()*.45,x=Math.cos(a)*d,y=Math.sin(a)*d*1.25;bigFlower(o,CH.mul(CH.T(x,y,z),CH.R((r()-.5)*.8,(r()-.5)*.8,r()),CH.K(k)),1,0,1);stem(o,[x,y-.05,z-.1],[x+(r()-.5),y-5,z-.6],.06,'#6f8f2c',r);}
    for(let i=0;i<64;i++){const a=i*2.4+1,d=.2+2.9*Math.sqrt(i/64);bigLeaf(o,CH.mul(CH.T(Math.cos(a)*d,Math.sin(a)*d*1.35-.6,-1.0-r()*1.5),CH.R(-.2-r()*.5,(r()-.5)*.8,(r()-.5)*2.6),CH.K(1+r()*.5)),['#3d5a20','#4b6b26','#2f4a1c'][i%3],i);}for(let i=0;i<9;i++){const a=i*2.4+1,d=1.9+r()*.9;bigFlower(o,CH.mul(CH.T(Math.cos(a)*d*.8,Math.sin(a)*d*1.35,-.6-r()*.5),CH.R((r()-.5)*.7,(r()-.5)*.7,r()),CH.K(.6+r()*.4)),1,0,1);}add('corr.a',o);}
  // the ridge of the first long note: height = his pitch, nothing else
  let voiceH;const vc=voiceCurve(voice,14.06,17.92),VX=11,ridgeY=x=>vc((x+VX)/(2*VX))*4.2;
  {let o=new Cubes();const h=(x,z)=>ridgeY(clamp(x,-VX,VX))-Math.abs(z)*(z>0?.42:.6)+noise(x*.7,z*.7,9)*.12*Math.min(1,Math.abs(z));heightfield(o,{x0:-16,z0:-5,nx:178,nz:112,s:.18,h,minY:-9,color:(x,y,z)=>vary(Math.abs(z)<.5?col('#a9764a'):grass[noise(x,z,4)>-.2?0:2],r,.15)});add('voice.ground',o);voiceH=h;
    o=new Cubes();field(800,o,-15,15,.8,13,h,(x,z)=>noise(x*.6,z*.6,12)>-.35,.75);field(90,o,-15,15,-2.5,-.8,h,()=>true,.6);add('voice.plants',o,film.sway);}
  // ---- moving things
  const homes=[E.scene,N.scene,M.scene],boy=new BoyRig(homes,soft,V0),girl=new GirlRig(N.scene,soft,CH.unitFor(3.62),info.girl,-.58);let gw=1;const girlTo=i=>{if(i!==gw){gw=i;for(const m of girl.all)homes[i].add(m);}};
  const dynE=new DynCubes(E.scene,soft,36000),dynN=new DynCubes(N.scene,soft,3200),dynM=new DynCubes(M.scene,soft,12000),dynT=new DynCubes(T.scene,matte(0),16000),dynF=new DynCubes(F.scene,matte(.22),16000);
  // ---- words. T: px,py = centre, w = width in 1080x1920 pixels. F: the same, but standing at the skyline behind the valley
  const cache=new Map(),box=w=>{const k=w.t+w.w+(w.red||'')+(w.F||'');if(!cache.has(k)){const z=w.F?146:10,cells=Math.round(Math.min(64,w.cells||[...w.t].length*11+8));cache.set(k,wordBoxes(w.t,{cells,width:w.w/1080*2*Math.tan(25*Math.PI/180)*AS*z,depth:w.F?6:4,seed:41,em:w.F?.04:.06,...(w.red?{face:'#e0182a',shade:'#a80f1c'}:{})}));}return cache.get(k);};
  // words that stand in the world: placed once by what a chosen camera sees (px, py, width in pixels, distance), then they stay there
  const TEX={petal:(b,B)=>vary(Math.sin(b.x/B.s*.9+b.y/B.s*.5)>.75?col('#e8b63a'):b.c,()=>b.d,.06),leaf:(b,B)=>Math.abs(((b.x/B.s*.35+Math.abs(((b.y/B.s)%8)-4)*.5)%2)-1)<.16?mix(b.c,col('#fff3b0'),.6):b.c,hair:(b,B)=>mix(b.c,col('#5a0a14'),.55*Math.max(0,Math.sin(b.x/B.s*1.1+Math.sin(b.y/B.s*.8)*2.2))),snow:(b)=>b.c,cloth:(b,B)=>mix(b.c,col('#7d0a18'),.35*Math.max(0,Math.sin(b.y/B.s*1.6)))};
  const wc=new Map(),wbox=(w,f_)=>{const c=w.cam,k=w.t+w.f;if(!wc.has(k)){const wd=w.w/1080*2*Math.tan(25*Math.PI/180)*AS*w.dist/c.zoom,B=wordBoxes(w.t,{cells:Math.round(Math.min(72,[...w.t].length*11+10)),width:wd,depth:4,seed:41,em:w.em??.05,face:w.face||'#fffaf0',shade:w.shade||'#d9e4f2'}),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch,c.yaw,0,'YXZ')),X=(w.px/540-1)*AS/(P22*c.zoom)*w.dist,Y=((1-w.py/960)-.2083)/(P22*c.zoom)*w.dist;if(w.tex)for(const b of B.boxes)b.c=TEX[w.tex](b,B);
    wc.set(k,{B,q,p:new THREE.Vector3(X,Y,-w.dist).applyQuaternion(q).add(new THREE.Vector3(...c.pos)),hl:headline(B)});}const e=wc.get(k);if(w.ride){const c=w.ride(f_),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch,c.yaw,0,'YXZ'));e.q=q;e.p=new THREE.Vector3((w.px/540-1)*AS/(P22*c.zoom)*w.dist,((1-w.py/960)-.2083)/(P22*c.zoom)*w.dist,-w.dist).applyQuaternion(q).add(new THREE.Vector3(...c.pos));}return e;};
  const drawW=(L,w,f)=>{const b=clamp((f-(w.f-4))/4),out=clamp((w.to-f)/(w.outN||7));if(b<=0||out<=0)return null;const e=wbox(w,f),B=e.B,sw=w.sway?.(f)||0,q=sw?e.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),sw)):e.q,s=B.s,ex=w.exit||'fall';
    drawWord(L,B,o=>({p:new THREE.Vector3(o.x,o.y-B.height/2+(w.wave?w.wave(f,o.x/B.width)*B.height:0),o.z+(w.push?.(f,o,B)||0)).applyQuaternion(q).add(e.p),q}),Math.min(b,out),o=>out<1?(ex==='blow'?[(3+9*o.d)*s*2,(o.e*6)*s*2,(o.d-.3)*12*s]:ex==='burst'?[(o.x*1.5),(o.y-B.height/2)*1.6,6*s]:[(o.e-.5)*4*s,-(6+12*o.d)*s,2*s]):[(o.e-.5)*3*s,-(4+6*o.d)*s,-2*s]);return e;};
  const VL=(a,b)=>heldPitch(voice,a,b);
  const S=makeScenes({drawW,VL,wbox,headline,info,Q,ridgeY,VX,vc,V0,tips:info.tips,tree:info.tree});
  let cur=null;const girlHome=girl.pose({headYaw:-.27})[5].slice(); // before anything moves her: every render chunk must start from the same place
  function setTime(f){const t=f/30,s=S(f);cur=s;U.wind.value.set(t,s.wind??.03);for(const[n,l]of Object.entries(sets))for(const m of l)m.visible=(s.sets||[]).includes(n);
    if(E.r!==(s.radius||6)){E.r=s.radius||6;for(const l of[E.sun,E.sky]){const c=l.shadow.camera;c.left=c.bottom=-E.r;c.right=c.top=E.r;c.far=E.r*6;c.updateProjectionMatrix();}}E.c.set(...(s.center||[0,1.5,0]));for(const l of[E.sun,E.sky])l.shadow.normalBias=s.nb??.02;
    const lists={E:new Cubes(),N:new Cubes(),M:new Cubes(),T:new Cubes(),F:new Cubes()};
    girl.show(!!s.girl);if(s.girl){girlTo(s.girl.at);girl.v=s.girl.v||CH.unitFor(3.62);girl.p=s.girl.p;girl.yaw=s.girl.yaw;s.home=girlHome;s.hang=window.girlHang=girl.pose(s.girl.P);s.headM=girl.head.matrix.clone();const L=lists[['E','N','M'][s.girl.at]],k=girl.v/CH.unitFor(3.62);if(s.girl.at===0){if(!s.girl.noBraid)plait(L,s.hang,.27*k,{fib:5,steps:34});}else CH.braid(L,s.hang,22,.20*k,rng(77));}
    for(const m of boy.all)m.visible=!!s.boy;if(s.boy){boy.to(s.boy.at);boy.v=s.boy.v||V0;const grip=typeof s.boy.grip==='function'?s.boy.grip(s):s.boy.grip,A=s.boy.P.arms[1];if(grip){// his own simple hand: the wrist stops HL short of the stem, in the line of the forearm
      const G=new THREE.Vector3(...grip),w=A.w,HL=.17,x=()=>{const a=boy.arms[1];return a.end.clone().sub(a.elbow).normalize();},q=G.clone();A.w=1;A.ik=q.toArray();boy.pose(s.boy.P);for(let i=0;i<22;i++){q.lerp(G.clone().addScaledVector(x(),-HL),.45);A.ik=q.toArray();boy.pose(s.boy.P);}s.miss=boy.arms[1].end.clone().addScaledVector(x(),HL).distanceTo(G);A.w=w;s.grip=grip;}boy.pose(s.boy.P);}
    {const c=!s.soloShadow;for(const m of[...girl.all,...boy.all,...(sets.trunk||[])])m.castShadow=c&&!/crown/.test(m.name);}
    s.draw?.(lists,s,f);if(s.center)E.c.set(...s.center);window.lastLists=lists;
    for(const w of s.words||[]){const b=clamp((f-(w.f-4))/4);if(b<=0||f>w.to)continue;const B=box(w),z=w.F?146:10,out=clamp((w.to-f)/5),x=wx(w.px,z),y=wy(w.py,z)-B.height/2,ql=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),(w.yaw||0));
      drawWord(lists[w.F?'F':'T'],B,b=>({p:new THREE.Vector3(b.x,b.y,b.z).applyQuaternion(ql).add(new THREE.Vector3(x,y,-z)),q:ql}),Math.min(b,out),w.F?(b=>[(b.e-.5)*9,-5-b.d*7,2]):null);}
    dynE.load(lists.E);dynN.load(lists.N);dynM.load(lists.M);dynT.load(lists.T);dynF.load(lists.F);
    F.scene.rotation.z=s.nod||0;F.scene.updateMatrixWorld();info.front.visible=info.ridgeBack.visible=true;}
  // ---- renderer (same light, lens and grading as film.js)
  const mk=(w,h,type,d=false)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),one=mk(W,H,THREE.HalfFloatType,true),acc=mk(W,H,THREE.FloatType);
  const cam=new THREE.PerspectiveCamera(50,AS,.35,420);cam.rotation.order='YXZ';const X=new THREE.Vector3(),Y=new THREE.Vector3();
  const sky=pass(skyColor()+`uniform vec4 k;uniform mat3 rot;void main(){vec2 n=v*2.-1.;n=(n+k.zw)/k.xy;gl_FragColor=vec4(skyc(normalize(rot*vec3(n.x,n.y,-1.))),1.);}`,{warm:U.warm,cool:U.cool,k:{value:new THREE.Vector4()},rot:{value:new THREE.Matrix3()}});
  const addp=pass('uniform sampler2D m;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(m,v).rgb,vec3(24.))*w,1.);}',{m:{value:one.texture},w:{value:1}});Object.assign(addp.material,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
  const down=pass('uniform sampler2D m;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){float g=exp(-float(i*i+j*j)*.16);vec3 s=texture2D(m,v+vec2(i,j)*p).rgb;if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-4);s=min(s,vec3(9.));}c+=s*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{m:{value:null},p:{value:new THREE.Vector2()},th:{value:0}});
  const mips=[];{let w=W,h=H;for(let i=0;i<Math.round(Math.log2(W/270))+4;i++){w=Math.max(4,w>>1);h=Math.max(4,h>>1);mips.push(mk(w,h,THREE.HalfFloatType));}}
  const u={m:{value:acc.texture},sd:{value:0},dk:{value:1}};mips.forEach((m,i)=>u['b'+i]={value:m.texture});
  const fin=pass(`uniform sampler2D m;uniform float sd;${mips.map((_,i)=>`uniform sampler2D b${i};`).join('')}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(m,v).rgb;vec3 b=vec3(0.);${mips.map((_,i)=>`b+=texture2D(b${i},v).rgb*${(i<2?.10:.16).toFixed(2)};`).join('')}c+=b*vec3(1.05,.9,.72);
 float s=exp(-length((v-vec2(-.05,.66))*vec2(1.,1.5))*3.);c+=vec3(1.,.56,.24)*s*.07;c*=.78;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.06);vec3 o=film(c);o=mix(o,film(vec3(l)),smoothstep(.75,1.,l)*.15);
 float L=dot(o,vec3(.3,.59,.11));o+=mix(vec3(-.004,.006,.022),vec3(.022,.006,-.022),smoothstep(0.,.7,L))*(1.-L);vec2 q=(v-.5)*vec2(.95,.9);o*=1.-.62*pow(dot(q,q)*1.6,1.35);
 o=mix(o*12.92,1.055*pow(max(o,1e-4),vec3(1./2.4))-.055,step(.0031308,o));o+=(h1(gl_FragCoord.xy+sd)-.5)*.010;gl_FragColor=vec4(o,1.);}`,u);
  const perms=new Map(),strat=(d,i,n)=>{const id=d+'/'+n;let p=perms.get(id);if(!p){const r=rng(1000+d*17+n);p=[...Array(n).keys()];for(let k=n-1;k>0;k--){const j=r()*(k+1)|0;[p[k],p[j]]=[p[j],p[k]];}perms.set(id,p);}return(p[i]+.5)/n;},tri=x=>x<.5?Math.sqrt(2*x)-1:1-Math.sqrt(2-2*x);
  const TC={pos:[0,0,0],yaw:0,pitch:0,roll:0,zoom:1,focus:10,lens:0};
  async function draw(f,n){const t0=performance.now();addp.material.uniforms.w.value=1/n;rd.setClearColor(0,1);rd.setRenderTarget(acc);rd.clear();
    for(let i=0;i<n;i++){const ft=f+(strat(0,i,n)-.5)*.6;setTime(ft);const s=cur,jx=tri(strat(1,i,n))*1.54/W,jy=tri(strat(2,i,n))*1.54/H,ra=Math.sqrt((i+.5)/n),an=i*2.39996,dx=ra*Math.cos(an),dy=ra*Math.sin(an);
      const use=(c,a,near)=>{cam.near=near;cam.rotation.set(c.pitch,c.yaw,c.roll||0);cam.position.set(...c.pos);cam.updateMatrixWorld();X.setFromMatrixColumn(cam.matrixWorld,0);Y.setFromMatrixColumn(cam.matrixWorld,1);cam.updateProjectionMatrix();const ez=P22*c.zoom,ex=ez/AS,e=cam.projectionMatrix.elements;cam.position.set(c.pos[0]+(X.x*dx+Y.x*dy)*a,c.pos[1]+(X.y*dx+Y.y*dy)*a,c.pos[2]+(X.z*dx+Y.z*dy)*a);cam.updateMatrixWorld();e[0]=ex;e[5]=ez;e[8]=jx-dx*a/c.focus*ex;e[9]=-.2083+jy-dy*a/c.focus*ez;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();return[ex,ez];};
      const wc=s.cam,ez=P22*wc.zoom;use(wc,0,.35);sky.material.uniforms.k.value.set(ez/AS,ez,jx,jy-.2083);sky.material.uniforms.rot.value.setFromMatrix4(cam.matrixWorld);rd.setRenderTarget(one);rd.setClearColor(0,1);rd.clear();sky.render(rd);let li=0;
      for(const[k,L]of[['F',F],['M',M],['N',N],['E',E],['G',G],['T',T]]){li++;if(!s.on.includes(k))continue;rd.setRenderTarget(one);rd.clearDepth();const sk=Math.floor(strat(10+li,i,n)*n);let a=0;const seq=[...Array(9)].map((_,j)=>strat(20+j,i,n)).concat([(sk+.5)/n,(sk*.6180339887)%1,strat(29,i,n),strat(30,i,n),strat(31,i,n)]);L.sample(()=>seq[a++]);
        const c=k==='E'?s.ecam:k==='T'?TC:wc;use(c,k==='E'?(c.lens??.02):k==='T'?(s.tl??.30):L.lens*(k==='G'?1:(c.lens??1)),k==='E'?(s.near??.04):.35);rd.render(L.scene,cam);}
      rd.setRenderTarget(acc);addp.render(rd);if(i%4===3){g.finish();await new Promise(f=>setTimeout(f,0));if(lost)throw new Error('context lost');}}
    let src=acc,w=W,h=H;mips.forEach((m,i)=>{down.material.uniforms.m.value=src.texture;down.material.uniforms.p.value.set(1/w,1/h);down.material.uniforms.th.value=i?0:1.25;rd.setRenderTarget(m);down.render(rd);src=m;w=m.width;h=m.height;});
    globalThis.gc?.();u.sd.value=f%97;rd.setRenderTarget(null);fin.render(rd);g.finish();return{png:rd.domElement.toDataURL('image/png'),ms:Math.round(performance.now()-t0),err:g.getError()};}
  // holes: sky that can be seen where ground should be. shut = sky enclosed by terrain (peaks with hazy feet left out); low = sky below the horizon with everything drawn
  {const d8=mk(W,H,THREE.UnsignedByteType,true),dt=new THREE.DataTexture(new Float32Array([-999]),1,1,THREE.RedFormat,THREE.FloatType);dt.needsUpdate=true;
   const shot=(s,TR)=>{const hid=[];if(TR)for(const L of[F,M,N,G,E,T])L.scene.traverse(m=>{if(m.isInstancedMesh&&m.visible&&!TR.test(m.name)){m.visible=false;hid.push(m);}});U.topT.value=dt;U.diag.value=1;rd.setRenderTarget(d8);rd.setClearColor(0xff00ff,1);rd.clear();const wc=s.cam;let vm=null;
     for(const[k,L]of[['F',F],['M',M],['N',N],['E',E],['G',G],['T',T]]){if(!s.on.includes(k))continue;const c=k==='E'?s.ecam:k==='T'?TC:wc;cam.near=k==='E'?(s.near??.04):.35;cam.rotation.set(c.pitch,c.yaw,c.roll||0);cam.position.set(...c.pos);cam.updateMatrixWorld();cam.updateProjectionMatrix();const ez=P22*c.zoom,e=cam.projectionMatrix.elements;e[0]=ez/AS;e[5]=ez;e[8]=0;e[9]=-.2083;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();rd.clearDepth();rd.render(L.scene,cam);if(k!=='T'&&(k!=='E'))vm=cam.matrixWorld.clone();}
     U.diag.value=0;for(const m of hid)m.visible=true;const a=new Uint8Array(W*H*4);rd.readRenderTargetPixels(d8,0,0,W,H,a);const mg=i=>a[i*4]>200&&a[i*4+1]<60&&a[i*4+2]>200,on=new Uint8Array(W*H),q=[],add=i=>{if(!on[i]&&mg(i)){on[i]=1;q.push(i);}};for(let x=0;x<W;x++)add((H-1)*W+x);while(q.length){const i=q.pop(),x=i%W;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X1=x+dx,Y1=(i/W|0)+dy;if(X1>=0&&X1<W&&Y1>=0&&Y1<H)add(Y1*W+X1);}}
     const shut=[];let low=0;const c=s.cam,ez=P22*c.zoom,V3=new THREE.Vector3();for(let i=0;i<W*H;i++)if(mg(i)){if(!on[i])shut.push(i);V3.set(((i%W+.5)/W*2-1)*AS/ez,(((i/W|0)+.5)/H*2-1-.2083)/ez,-1).transformDirection(vm);if(V3.y<-.02)low++;}return{shut,low};};
   window.holes=f=>{setTime(f);const s=cur,a=shot(s,/ridge|foothills|Sides|peaks|mid$|Ground|Back|\.ground/),b=shot(s,/ridge|midSides|mid$|Ground|Back|\.ground/),B=new Set(b.shut),all=shot(s,null);return{shut:a.shut.filter(i=>B.has(i)).length,low:all.low,lowTerrain:a.low};};}
  window.renderFrame=draw;window.info=info;window.boyRig=boy;window.girlRig=girl;window.scenes=S;window.dyns={E:dynE,N:dynN,M:dynM,T:dynT,F:dynF};window.CHb=CH.bee;window.setTime=setTime;window.lastS=()=>cur;window.voiceH=voiceH;setTime(0);const total=Object.values(stats).filter(v=>typeof v==='number').reduce((a,v)=>a+v,0);return{total,tree:info.tree,tips:info.tips.length,boy:info.boy,girl:info.girl};}
window.result=init().catch(e=>({error:String(e.stack||e)}));window.ready=true;
