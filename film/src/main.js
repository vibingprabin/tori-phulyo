import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {buildValley,setTree} from './valley.js';
import {buildFaces,buildTopi} from './rigtest.js';
import {skyColor,U} from './light.js';
import {rng} from './util.js';
const q=new URLSearchParams(location.search),W=+q.get('w')||270,H=+q.get('h')||480,N=+q.get('n')||24,t=+q.get('t')||34;if(q.get('tree'))setTree(+q.get('tree'));
const crop=q.get('crop')?.split(',').map(Number); // px,py,size in 1080x1920 space
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fs,u)=>new FullScreenQuad(new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}));
const P22=1/Math.tan(25*Math.PI/180),AS=1080/1920;
async function run(){const t0=performance.now();const voice=await(await fetch('/song/voice_curve.json')).json();
  const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setPixelRatio(1);rd.setSize(W,H,false);document.body.append(rd.domElement);
  rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.BasicShadowMap;rd.autoClear=false;
  let lost=false;rd.domElement.addEventListener('webglcontextlost',()=>{lost=true;});
  const g=rd.getContext(),di=g.getExtension('WEBGL_debug_renderer_info'),gpu=di&&g.getParameter(di.UNMASKED_RENDERER_WEBGL);
  const{layers,stats}=q.get('sheet')==='faces'?buildFaces():q.get('sheet')==='topi'?buildTopi():buildValley(voice,t,q.get('only'));
  const mk=(w,h,type,d=false)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  const one=mk(W,H,THREE.HalfFloatType,true),acc=mk(W,H,THREE.FloatType);
  const cam=new THREE.PerspectiveCamera(50,AS,.5,420);cam.updateProjectionMatrix();
  const sky=pass(skyColor()+`uniform vec4 k;void main(){vec2 n=v*2.-1.;n=(n+k.zw)/k.xy;vec3 c=skyc(normalize(vec3(n.x*${AS.toFixed(5)}/${P22.toFixed(5)},n.y/${P22.toFixed(5)},-1.)));gl_FragColor=vec4(c,1.);}`,{warm:U.warm,cool:U.cool,k:{value:new THREE.Vector4()}});
  const add=pass('uniform sampler2D m;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(m,v).rgb,vec3(24.))*w,1.);}',{m:{value:one.texture},w:{value:1/N}});add.material.blending=THREE.CustomBlending;add.material.blendSrc=THREE.OneFactor;add.material.blendDst=THREE.OneFactor;add.material.transparent=true;
  const r=rng(5);let sc=1,ox=0,oy=0;if(crop){sc=1080/crop[2];ox=((crop[0]/1080)*2-1)*sc;oy=(1-(crop[1]/1920)*2)*sc;}
  rd.setClearColor(0,1);rd.setRenderTarget(acc);rd.clear();
  for(let i=0;i<N;i++){const jx=(r()+r()-1)*1.1/W*2*.7,jy=(r()+r()-1)*1.1/H*2*.7,ra=Math.sqrt(r()),an=r()*6.2832,dx=ra*Math.cos(an),dy=ra*Math.sin(an);
    // horizon shift .2083 keeps verticals vertical
    sky.material.uniforms.k.value.set(sc,sc,ox+jx,oy+jy+.2083*sc*-1+0);
    rd.setRenderTarget(one);rd.setClearColor(0,1);rd.clear();sky.render(rd);
    for(const L of layers){rd.setRenderTarget(one);rd.clearDepth();L.sample(r);const zf=24,a=L.lens;cam.position.set(dx*a,dy*a,0);cam.updateMatrixWorld();const e=cam.projectionMatrix.elements;e[0]=P22/AS*sc;e[5]=P22*sc;
      e[8]=ox+jx-dx*a/zf*e[0]*-1*-1;e[9]=-.2083*sc+oy+jy-dy*a/zf*e[5];
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();rd.render(L.scene,cam);}
    rd.setRenderTarget(acc);add.render(rd);
    if(i%4===3){g.finish();await new Promise(f=>setTimeout(f,0));if(lost)throw new Error('context lost');}}
  // bloom pyramid
  const down=pass('uniform sampler2D m;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){float g=exp(-float(i*i+j*j)*.16);vec3 s=texture2D(m,v+vec2(i,j)*p).rgb;if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-4);s=min(s,vec3(9.));}c+=s*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{m:{value:null},p:{value:new THREE.Vector2()},th:{value:0}});
  const mips=[];let src=acc,w=W,h=H;const lv=Math.round(Math.log2(W/270))+4;for(let i=0;i<lv;i++){const nw=Math.max(4,w>>1),nh=Math.max(4,h>>1),m=mk(nw,nh,THREE.HalfFloatType);down.material.uniforms.m.value=src.texture;down.material.uniforms.p.value.set(1/w,1/h);down.material.uniforms.th.value=i?0:1.25;rd.setRenderTarget(m);down.render(rd);mips.push(m);src=m;w=nw;h=nh;}
  const u={m:{value:acc.texture},ex:{value:+q.get('ex')||1.0}};mips.forEach((m,i)=>u['b'+i]={value:m.texture});
  const fin=pass(`uniform sampler2D m;uniform float ex;${mips.map((_,i)=>`uniform sampler2D b${i};`).join('')}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(m,v).rgb;vec3 b=vec3(0.);${mips.map((_,i)=>`b+=texture2D(b${i},v).rgb*${(i<2?.10:.16).toFixed(2)};`).join('')}c+=b*vec3(1.05,.9,.72);
 // sun haze from the left edge
 float s=exp(-length((v-vec2(-.05,.66))*vec2(1.,1.5))*3.);c+=vec3(1.,.56,.24)*s*.07;
 c*=ex*.78;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.06);
 vec3 o=film(c);o=mix(o,film(vec3(l)),smoothstep(.75,1.,l)*.15);
 float L=dot(o,vec3(.3,.59,.11));o+=mix(vec3(-.004,.006,.022),vec3(.022,.006,-.022),smoothstep(0.,.7,L))*(1.-L);
 vec2 q=(v-.5)*vec2(.95,.9);o*=1.-.62*pow(dot(q,q)*1.6,1.35);
 o=mix(o*12.92,1.055*pow(max(o,1e-4),vec3(1./2.4))-.055,step(.0031308,o));o+=(h1(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(o,1.);}`,u);
  rd.setRenderTarget(null);fin.render(rd);g.finish();const png=rd.domElement.toDataURL('image/png');return{png,stats,gpu,ms:Math.round(performance.now()-t0),err:g.getError()};}
window.result=run().catch(e=>({error:String(e.stack||e)}));window.ready=true;
