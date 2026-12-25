import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {setMusic,rng,BEATS,FPS,beatOf,secOf} from './kit.js';
import {loadMan} from './man.js';import {loadWorld,dome,skyAt,SKY} from './world.js';import {simulate,at} from './rig.js';import {LIST} from './list.js';
const q=new URLSearchParams(location.search),W=+q.get('w')||270,H=+q.get('h')||480,only=q.get('only')?.split(',');
const pass=(fs,u)=>new FullScreenQuad(new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}));
async function init(){setMusic(await(await fetch('/stone/audio/motion.json')).json());await Promise.all([loadMan(),loadWorld()]);
  const scenes=[];for(const id of LIST){if(only&&!only.includes(id))continue;const m=await import(`./scenes/${id}.js`);scenes.push({id,...m.default});}scenes.sort((a,b)=>a.in-b.in);simulate(scenes);
  const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setPixelRatio(1);rd.setSize(W,H,false);document.body.append(rd.domElement);rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFShadowMap;rd.autoClear=false;rd.toneMapping=THREE.NoToneMapping;rd.outputColorSpace=THREE.LinearSRGBColorSpace;const gl=rd.getContext();let lost=false;rd.domElement.addEventListener('webglcontextlost',()=>{lost=true;});
  // three lights: the sun (a small disc), the sky (one random direction per exposure), and one warm lamp
  const R=new THREE.Scene(),amb=new THREE.HemisphereLight(0xffffff,0x443c38,.1),sun=new THREE.DirectionalLight(0xffffff,3),sky=new THREE.DirectionalLight(0xffffff,1),lamp=new THREE.PointLight(0xffa24a,0,0,2);
  for(const l of[sun,sky]){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=1.5;l.shadow.bias=-.0004;l.shadow.normalBias=.02;R.add(l,l.target);}lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.004;lamp.shadow.normalBias=.02;lamp.shadow.camera.near=.05;lamp.shadow.camera.far=60;R.add(amb,lamp);R.fog=new THREE.FogExp2(0,0);const D=dome();D.userData.u.lk.value=0;R.add(D);
  const pm=new THREE.PMREMGenerator(rd),envS=new THREE.Scene(),envD=dome(50);envS.add(envD);let envRT=null,envKey='';
  const S={},cam=new THREE.PerspectiveCamera(40,W/H,.05,2000),mk=(w,h,type,d)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:!!d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),one=mk(W,H,THREE.HalfFloatType,true),acc=mk(W,H,THREE.FloatType);
  const add=pass('uniform sampler2D m;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(m,v).rgb,vec3(12.))*w,1.);}',{m:{value:one.texture},w:{value:1}});Object.assign(add.material,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
  const down=pass('uniform sampler2D m;uniform vec2 p;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){float g=exp(-float(i*i+j*j)*.16);c+=texture2D(m,v+vec2(i,j)*p).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{m:{value:null},p:{value:new THREE.Vector2()}});
  const mips=[];{let w=W,h=H;const n=Math.round(Math.log2(W/270))+4;for(let i=0;i<n;i++){w=Math.max(4,w>>1);h=Math.max(4,h>>1);mips.push(mk(w,h,THREE.HalfFloatType));}}
  const u={m:{value:acc.texture},sd:{value:0},px:{value:new THREE.Vector2(1/W,1/H)},sc:{value:W/1080},ex:{value:1},bruise:{value:0},gl:{value:.06},vig:{value:1},fade:{value:0}};mips.forEach((m,i)=>u['b'+i]={value:m.texture});
  // film: gentle glow, soft shoulder, slightly cool shadows; "bruise" pulls the dark parts to green and blue, as in the band's video
  const fin=pass(`uniform sampler2D m;uniform float sd,sc,ex,bruise,gl,vig,fade;uniform vec2 px;${mips.map((_,i)=>`uniform sampler2D b${i};`).join('')}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 tone(vec3 x){x*=.66;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(m,v).rgb,b=vec3(0.);${mips.map((_,i)=>`b+=texture2D(b${i},v).rgb*${(1/mips.length).toFixed(4)};`).join('')}c=mix(c,b*vec3(1.06,1.,.94),gl);c*=ex;vec2 q=(v-.5)*vec2(.85,1.05);c*=1.-vig*.75*pow(dot(q,q)*1.7,1.4);
 float l=dot(c,vec3(.3,.59,.11));vec3 br=mix(vec3(.55,.95,1.25),vec3(1.15,1.12,.62),smoothstep(.02,.5,l));c=mix(c,mix(vec3(l),c,.72)*br,bruise);
 c=tone(c);c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),-.16);c+=vec3(-.002,.001,.006)*(1.-c);c*=1.-fade;
 c=mix(c*12.92,1.055*pow(max(c,1e-4),vec3(1./2.4))-.055,step(.0031308,c));float gr=(h1(gl_FragCoord.xy+sd)+h1(gl_FragCoord.xy*1.3+sd+7.)-1.);c+=gr*.020*(1.-.5*l);gl_FragColor=vec4(c,1.);}`,u);
  let cur=null,B=null;const V=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),cs=new THREE.Color();
  const drop=()=>{if(!cur)return;R.remove(B.group);B.group.traverse(o=>{if(o.userData.keep)return;if(o.isMesh&&o.parent&&!o.isSkinnedMesh&&o.userData.own!==false&&o.geometry.userData.scene)o.geometry.dispose();});cur=B=null;};
  const pick=b=>scenes.find(s=>b>=s.in&&b<s.out);
  function envFor(){const k=[SKY.top,SKY.hor,SKY.low].map(c=>c.getHexString()).join()+SKY.sun.toArray().map(x=>x.toFixed(2))+SKY.halo.toFixed(2);if(k===envKey)return;envKey=k;const old=envRT;envRT=pm.fromScene(envS,0,.1,100);R.traverse(o=>{if(o.isMesh&&o.material.userData?.wantsEnv){o.material.envMap=envRT.texture;}});old?.dispose();}
  function setTime(b){const s=pick(b);if(!s){drop();return null;}if(s!==cur){drop();B=s.build({THREE});cur=s;envKey='';R.add(B.group);}
    Object.assign(S,{b,sun:[-6,7,5],sunK:4.2,sunC:'#ffdca6',soft:.035,top:'#1f74cf',hor:'#ffc58c',skyK:1.05,halo:.15,low:'#5a3d4a',cl:.35,amb:.16,fog:.0016,fogC:null,lamp:[0,0,0],lampK:0,lampC:'#ff9a3c',lampR:.05,lens:.01,skyLight:1,focus:null,glow:.06,vig:1,shutter:.5,shadow:14,shadowAt:null,ex:1,bruise:0,fade:0,sky2:null});B.update(b,S);
    SKY.top.set(S.top).multiplyScalar(S.skyK);SKY.hor.set(S.hor).multiplyScalar(S.skyK);SKY.low.set(S.low).multiplyScalar(S.skyK);SKY.sunC.set(S.sunC);SKY.halo=S.halo;SKY.sun.set(...S.sun).normalize();D.userData.u.cl.value=envD.userData.u.cl.value=S.cl;D.userData.u.tm.value=secOf(b)*.004;
    B.group.traverse(o=>{if(o.isMesh&&o.material.userData?.wantsEnv&&envRT&&o.material.envMap!==envRT.texture)envKey='';});envFor();
    const c=at(s,b);cam.position.set(c[0],c[1],c[2]);cam.up.set(0,1,0);cam.lookAt(c[3],c[4],c[5]);cam.rotateZ(c[6]);cam.fov=c[7];Z.set(c[3]-c[0],c[4]-c[1],c[5]-c[2]);S.dist=S.focus??Z.length();D.position.copy(cam.position);cam.updateMatrixWorld();
    R.fog.density=S.fog;if(S.fogC)R.fog.color.set(S.fogC);else R.fog.color.copy(SKY.hor);amb.intensity=S.amb*3.14;amb.color.copy(SKY.hor);amb.groundColor.set(S.low);sun.color.set(S.sunC);sun.intensity=S.sunK;lamp.intensity=S.lampK;lamp.color.set(S.lampC);
    const T=S.shadowAt||[c[3],c[4],c[5]];for(const l of[sun,sky]){l.target.position.set(...T);l.target.updateMatrixWorld();const k=l.shadow.camera;if(k.right!==S.shadow){k.left=k.bottom=-S.shadow;k.right=k.top=S.shadow;k.near=.5;k.far=S.shadow*8+60;k.updateProjectionMatrix();}}return s;}
  const strat=(d,i,n)=>{const r=rng(1000+d*17+n),p=[...Array(n).keys()];for(let k=n-1;k>0;k--){const j=r()*(k+1)|0;[p[k],p[j]]=[p[j],p[k]];}return(p[i]+.5)/n;},memo=new Map(),st=(d,i,n)=>{const k=d*1e6+n*1000+i;if(!memo.has(k))memo.set(k,strat(d,i,n));return memo.get(k);},tri=x=>x<.5?Math.sqrt(2*x)-1:1-Math.sqrt(2-2*x);
  async function draw(beat,n){const t0=performance.now();add.material.uniforms.w.value=1/n;rd.setClearColor(0,1);rd.setRenderTarget(acc);rd.clear();const wrap=b=>((b%BEATS)+BEATS)%BEATS,home=pick(wrap(beat)),sec=secOf(wrap(beat));let last=null;const sum={ex:0,bruise:0,glow:0,vig:0,fade:0};if(home)setTime(wrap(beat));
    for(let i=0;i<n;i++){let b=wrap(beatOf(sec+(st(0,i,n)-.5)/FPS*(S.shutter??.5)));if(home&&pick(b)!==home)b=b<home.in||b>home.out+50?home.in:home.out-1e-4;const s=setTime(b);if(!s)break;for(const k in sum)sum[k]+=S[k]/n;
      // sun disc
      const Ls=S.shadow*4+20,T=sun.target.position;V.set(...S.sun).normalize();X.set(V.z,0,-V.x).normalize();Y.crossVectors(V,X);const ra0=Math.sqrt(st(3,i,n))*S.soft,a0=i*2.39996;V.addScaledVector(X,ra0*Math.cos(a0)).addScaledVector(Y,ra0*Math.sin(a0)).normalize();sun.position.copy(T).addScaledVector(V,Ls);
      // sky: directions spread evenly over the half dome
      const y=st(4,i,n)*.97+.03,f=6.28318*st(5,i,n),r=Math.sqrt(1-y*y);V.set(r*Math.cos(f),y,r*Math.sin(f));sky.position.copy(T).addScaledVector(V,Ls);skyAt(V,cs);sky.color.copy(cs);sky.intensity=6.28318*(S.skyLight??1);
      if(S.lampK){lamp.position.set(S.lamp[0]+(st(6,i,n)-.5)*2*S.lampR,S.lamp[1]+(st(7,i,n)-.5)*2*S.lampR,S.lamp[2]+(st(8,i,n)-.5)*2*S.lampR);}lamp.castShadow=S.lampK>0;
      const ez=1/Math.tan(cam.fov*Math.PI/360),ex=ez/cam.aspect,ra=Math.sqrt((i+.5)/n)*S.lens,an=i*2.39996,dx=ra*Math.cos(an),dy=ra*Math.sin(an);cam.updateProjectionMatrix();X.setFromMatrixColumn(cam.matrixWorld,0);Y.setFromMatrixColumn(cam.matrixWorld,1);cam.position.addScaledVector(X,dx).addScaledVector(Y,dy);cam.updateMatrixWorld();const e=cam.projectionMatrix.elements;e[8]=tri(st(1,i,n))*1.4/W-dx/S.dist*ex;e[9]=tri(st(2,i,n))*1.4/H-dy/S.dist*ez;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      rd.setRenderTarget(one);rd.clear();rd.render(R,cam);rd.setRenderTarget(acc);add.render(rd);if(i%6===5){gl.finish();await new Promise(f=>setTimeout(f,0));if(lost)throw new Error('context lost');}last=s;}
    let src=acc,w=W,h=H;mips.forEach(m=>{down.material.uniforms.m.value=src.texture;down.material.uniforms.p.value.set(1/w,1/h);rd.setRenderTarget(m);down.render(rd);src=m;w=m.width;h=m.height;});
    u.sd.value=Math.round(sec*FPS)%97;u.ex.value=sum.ex;u.bruise.value=sum.bruise;u.gl.value=sum.glow;u.vig.value=sum.vig;u.fade.value=sum.fade;rd.setRenderTarget(null);fin.render(rd);gl.finish();globalThis.gc?.();
    return{img:rd.domElement.toDataURL('image/jpeg',.96),ms:Math.round(performance.now()-t0),err:gl.getError(),id:last?.id};}
  window.draw=draw;window.api={scenes,setTime,cam,R,S,THREE,rd,get built(){return B;}};return{scenes:scenes.map(s=>`${s.id} ${s.in}-${s.out}`)};}
window.result=init().catch(e=>({error:String(e.stack||e)}));window.ready=true;
