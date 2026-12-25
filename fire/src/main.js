import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {setMusic,rng,lerp,PER,FPS,BEATS,smooth} from './kit.js';
import {simulate,at} from './rig.js';
import {LIST} from './list.js';
const q=new URLSearchParams(location.search),W=+q.get('w')||270,H=+q.get('h')||480,only=q.get('only')?.split(',');
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(fs,u)=>new FullScreenQuad(new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}));
async function init(){await document.fonts.ready;setMusic(await(await fetch('/fire/audio/motion.json')).json());
  const scenes=[];for(const id of LIST){if(only&&!only.includes(id))continue;try{const m=await import(`./scenes/${id}.js`);scenes.push({id,...m.default});}catch(e){if(only||!/Failed to fetch/.test(e.message))throw new Error(id+': '+(e.stack||e));}}
  scenes.sort((a,b)=>a.in-b.in);simulate(scenes);
  const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setPixelRatio(1);rd.setSize(W,H,false);document.body.append(rd.domElement);rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFShadowMap;rd.autoClear=false;rd.toneMapping=THREE.NoToneMapping;rd.outputColorSpace=THREE.LinearSRGBColorSpace;const gl=rd.getContext();let lost=false;rd.domElement.addEventListener('webglcontextlost',()=>{lost=true;});
  const R=new THREE.Scene(),amb=new THREE.HemisphereLight(0xffffff,0x887766,1),key=new THREE.DirectionalLight(0xffffff,2),fire=new THREE.PointLight(0xff7a22,0,0,1.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=3;key.shadow.bias=-.0006;key.shadow.normalBias=.03;fire.castShadow=true;fire.shadow.mapSize.set(1024,1024);fire.shadow.bias=-.004;fire.shadow.normalBias=.04;fire.shadow.camera.near=.15;fire.shadow.camera.far=60;R.add(amb,key,key.target,fire);R.fog=new THREE.Fog(0,40,200);
  const S={},cam=new THREE.PerspectiveCamera(40,W/H,.1,400),mk=(w,h,type,d)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:!!d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),one=mk(W,H,THREE.HalfFloatType,true),acc=mk(W,H,THREE.FloatType);
  const add=pass('uniform sampler2D m;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(m,v).rgb,vec3(20.))*w,1.);}',{m:{value:one.texture},w:{value:1}});Object.assign(add.material,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
  const down=pass('uniform sampler2D m;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){float g=exp(-float(i*i+j*j)*.16);vec3 s=texture2D(m,v+vec2(i,j)*p).rgb;if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-4);}c+=s*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{m:{value:null},p:{value:new THREE.Vector2()},th:{value:0}});
  const mips=[];{let w=W,h=H;const n=Math.round(Math.log2(W/270))+4;for(let i=0;i<n;i++){w=Math.max(4,w>>1);h=Math.max(4,h>>1);mips.push(mk(w,h,THREE.HalfFloatType));}}
  const u={m:{value:acc.texture},sd:{value:0},px:{value:new THREE.Vector2(1/W,1/H)},sc:{value:W/1080},era:{value:0},dots:{value:.2},flash:{value:0},flashC:{value:new THREE.Color()},burn:{value:0},gl:{value:1},scan:{value:0},vig:{value:1}};mips.forEach((m,i)=>u['b'+i]={value:m.texture});
  const fin=pass(`uniform sampler2D m;uniform float sd,sc,era,dots,flash,burn,gl,scan,vig;uniform vec3 flashC;uniform vec2 px;${mips.map((_,i)=>`uniform sampler2D b${i};`).join('')}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float o=mix(1.6,.7,era)*sc;vec3 c=vec3(texture2D(m,v+vec2(o,o*.4)*px).r,texture2D(m,v).g,texture2D(m,v-vec2(o,o*.3)*px).b);
 vec3 b=vec3(0.);${mips.map((_,i)=>`b+=texture2D(b${i},v).rgb*${(i<2?.10:.17).toFixed(2)};`).join('')}c+=b*gl*vec3(1.1,.85,.65);
 vec2 fc=gl_FragCoord.xy/sc;c=tone(c*.92);float l=dot(c,vec3(.3,.59,.11));
 // ink dots, strongest in the half tones, fading as the years pass; bright fire has none
 vec2 g=mat2(.7071,-.7071,.7071,.7071)*fc/7.5;float d=length(fract(g)-.5),s=smoothstep(-.10,.10,d-(.62-.62*l));float hk=dots*smoothstep(.95,.35,l)*smoothstep(0.,.10,l);c*=1.-hk*(1.-s)*.9;c+=hk*.05*s;
 c*=1.-scan*.35*(.5+.5*sin(fc.y*1.57));
 float paper=ns(fc*.35)*.5+ns(fc*.09)*.5;c*=.955+.09*paper;
 vec2 q=(v-.5)*vec2(1.,1.08);c*=1.-vig*.55*pow(dot(q,q)*1.75,1.5);
 c=c*(1.+flash*2.6)+flashC*flash*(.10+.55*dot(c,vec3(.333)));c=min(c,vec3(1.));
 c=mix(c*12.92,1.055*pow(max(c,1e-4),vec3(1./2.4))-.055,step(.0031308,c));c+=(h1(fc+sd)-.5)*mix(.050,.022,era);gl_FragColor=vec4(c,1.);}`,u);
  let cur=null,B=null;const V=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();
  const drop=()=>{if(!cur)return;R.remove(B.group);B.group.traverse(o=>{o.geometry?.dispose();for(const t of [].concat(o.userData?.own||[]))t?.dispose?.();if(o.userData?.own)[].concat(o.material||[]).forEach(m=>m.dispose());if(o.isInstancedMesh)o.dispose();});cur=B=null;};
  const pick=b=>scenes.find(s=>b>=s.in&&b<s.out);
  function setTime(b){const s=pick(b);if(!s){drop();return null;}if(s!==cur){drop();B=s.build();cur=s;R.add(B.group);B.group.traverse(o=>{if(o.isInstancedMesh)o.frustumCulled=false;});}
    Object.assign(S,{b,bg:'#1b1614',key:[-5,9,12],keyK:2.2,keyC:'#fff1d6',amb:.9,ambC:'#cfd6e6',ground:'#8a6a50',fire:[0,0,3],fireK:0,fireC:'#ff7a22',lens:.05,focus:null,half:.22,flash:0,flashC:'#fff3d0',scan:0,vig:1,glow:1,fog:0,shutter:.55,shadow:16});B.update(b,S);
    const c=at(s,b);cam.position.set(c[0],c[1],c[2]);cam.up.set(0,1,0);cam.lookAt(c[3],c[4],c[5]);cam.rotateZ(c[6]);cam.fov=c[7];Z.set(c[3]-c[0],c[4]-c[1],c[5]-c[2]);S.dist=S.focus??Z.length();Z.normalize();cam.position.addScaledVector(Z,c[8]*.9*(s.rig?.kickAmp??1));cam.updateMatrixWorld();
    R.background=S.bg?.isTexture?S.bg:(R.background?.isColor?R.background:new THREE.Color()).set(S.bg);if(S.fog){R.fog.color.set(S.bg);R.fog.near=S.fog[0];R.fog.far=S.fog[1];}else{R.fog.near=1e4;R.fog.far=2e4;}
    amb.intensity=S.amb;amb.color.set(S.ambC);amb.groundColor.set(S.ground);key.intensity=S.keyK;key.color.set(S.keyC);const T=S.keyAt||[c[3],c[4],c[5]];key.position.set(T[0]+S.key[0],T[1]+S.key[1],T[2]+S.key[2]);key.target.position.set(...T);key.target.updateMatrixWorld();const k=key.shadow.camera;if(k.right!==S.shadow){k.left=k.bottom=-S.shadow;k.right=k.top=S.shadow;k.near=.5;k.far=90;k.updateProjectionMatrix();}
    fire.intensity=S.fireK*30;fire.color.set(S.fireC);fire.position.set(...S.fire);return s;}
  const strat=(d,i,n)=>{const r=rng(1000+d*17+n),p=[...Array(n).keys()];for(let k=n-1;k>0;k--){const j=r()*(k+1)|0;[p[k],p[j]]=[p[j],p[k]];}return(p[i]+.5)/n;},memo=new Map(),st=(d,i,n)=>{const k=d*1e4+n*100+i;if(!memo.has(k))memo.set(k,strat(d,i,n));return memo.get(k);},tri=x=>x<.5?Math.sqrt(2*x)-1:1-Math.sqrt(2-2*x);
  async function draw(beat,n){const t0=performance.now();add.material.uniforms.w.value=1/n;rd.setClearColor(0,1);rd.setRenderTarget(acc);rd.clear();const home=pick(((beat%BEATS)+BEATS)%BEATS),fr=1/FPS/PER;let last=null;const sum={flash:0,scan:0,half:0,vig:0,glow:0};
    for(let i=0;i<n;i++){let b=beat+(st(0,i,n)-.5)*fr*(S.shutter??.55);b=((b%BEATS)+BEATS)%BEATS;if(home&&pick(b)!==home)b=b<home.in||b>home.out+50?home.in:home.out-1e-4;const s=setTime(b);for(const k in sum)sum[k]+=(S[k]||0)/n;
      const ez=1/Math.tan(cam.fov*Math.PI/360),ex=ez/cam.aspect,ra=Math.sqrt((i+.5)/n)*S.lens,an=i*2.39996,dx=ra*Math.cos(an),dy=ra*Math.sin(an);cam.updateProjectionMatrix();X.setFromMatrixColumn(cam.matrixWorld,0);Y.setFromMatrixColumn(cam.matrixWorld,1);cam.position.addScaledVector(X,dx).addScaledVector(Y,dy);cam.updateMatrixWorld();const e=cam.projectionMatrix.elements;e[8]=tri(st(1,i,n))*1.5/W-dx/S.dist*ex;e[9]=tri(st(2,i,n))*1.5/H-dy/S.dist*ez;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      fire.castShadow=S.fireK>.02&&S.fireShadow!==false;rd.shadowMap.autoUpdate=false;rd.shadowMap.needsUpdate=i%3===0||n<4;rd.setRenderTarget(one);rd.clear();if(s)rd.render(R,cam);rd.setRenderTarget(acc);add.render(rd);if(i%6===5){gl.finish();await new Promise(f=>setTimeout(f,0));if(lost)throw new Error('context lost');}last=s;}
    let src=acc,w=W,h=H;mips.forEach((m,i)=>{down.material.uniforms.m.value=src.texture;down.material.uniforms.p.value.set(1/w,1/h);down.material.uniforms.th.value=i?0:1.15;rd.setRenderTarget(m);down.render(rd);src=m;w=m.width;h=m.height;});
    u.sd.value=Math.round(beat*PER*FPS)%97;u.era.value=beat<37?.35*beat/37:beat<76?lerp(.7,1,(beat-37)/39):.8;u.dots.value=sum.half*(1-.55*u.era.value);u.flash.value=sum.flash;u.flashC.value.set(S.flashC);u.scan.value=sum.scan;u.vig.value=sum.vig;u.gl.value=sum.glow;rd.setRenderTarget(null);fin.render(rd);gl.finish();globalThis.gc?.();
    return{img:rd.domElement.toDataURL('image/jpeg',.96),ms:Math.round(performance.now()-t0),err:gl.getError(),id:last?.id};}
  window.draw=draw;window.api={scenes,setTime,cam,R,S,at,THREE,get built(){return B;}};return{scenes:scenes.map(s=>`${s.id} ${s.in}-${s.out}`)};}
window.result=init().catch(e=>({error:String(e.stack||e)}));window.ready=true;
