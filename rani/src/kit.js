// Shared kit. Units are metres. The clock is film seconds (song time - 4.20). beat(t) gives the real tracked beat number, for steps.
import * as THREE from 'three';
export {THREE};
export const FPS=30,DUR=183.8,BEATS=183.8,FRAMES=5514;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const rng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};};
let M=null,NT=[];export const setMusic=j=>{M=j;},setNotes=j=>{NT=j;},NOTES=()=>NT;
export const secOf=t=>t,beatOf=t=>t;
export const beat=t=>{const T=M.beats,n=T.length;if(t<=T[0])return(t-T[0])/(T[1]-T[0]);let a=0,c=n-1;while(c-a>1){const m=(a+c)>>1;T[m]<=t?a=m:c=m;}return a+(t-T[a])/(T[c]-T[a]);},timeOfBeat=b=>{const T=M.beats,i=Math.max(0,Math.min(T.length-2,Math.floor(b)));return T[i]+(T[i+1]-T[i])*(b-i);};
export const song=s=>s-4.2;
// the scenes' own clock. 44.47-49.5 is the interlude's opening, moved to where its repeat was (16 beats later, same strokes)
export const SEGS=[[0,20.05],[44.472,89.84],[116.126,156.97],[166.32,183.8]],LEN=123.74;
// the bright strike with the low note after it that answers the singer: the big moves peak here
export const CUES=[2.77,4.84,6.69,12.82,14.52,44.72,52.98,67.40,83.83,85.79,116.14,134.41,149.19,151.47,153.04,168.01];
// one zoom shared by two scenes: at the moon in the lane, out of the moon in the water. It never stops: it is still moving at the join
export const MOONJ={p:[.6,9.0,13.4],m:[-6.6,33.5,-62],R:8,rho:1.30};
export const zoomIn=u=>u<0?0:u<.86?u*u/.86:u<1?1-(1-u)**2/.14:1;
// something big rising: no sudden start, no bounce
export const ease5=x=>{x=x<0?0:x>1?1:x;return x*x*x*(x*(6*x-15)+10);};
export const swing=(t,c,lead=.6,tail=1)=>t<=c-lead?0:t>=c+tail?1:t<c?.375*((t-c+lead)/lead)**3:1-.625*(1-(t-c)/tail)**3;
export const oldOf=t=>{if(t>=900)return t;let s=0;for(const[a,b]of SEGS){if(t<s+b-a)return a+t-s;s+=b-a;}return SEGS[3][1]-1e-3;},newOf=o=>{let s=0;for(const[a,b]of SEGS){if(o<b)return s+Math.max(0,o-a);s+=b-a;}return s;};
export const music=new Proxy({},{get:(_,k)=>b=>{const a=M[k],n=a.length,x=Math.max(0,b*M.rate)%n,i=Math.floor(x);return lerp(a[i],a[(i+1)%n],x-i);}});
const h2=(x,y,s)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
export const vn=(x,y,s=0)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10);const a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s);return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1;};
export const fbm=(x,y,o=5,s=0,k=.5)=>{let r=0,a=1,t=0;for(let i=0;i<o;i++){r+=a*vn(x,y,s+i);t+=a;a*=k;const q=x*1.6-y*1.2;y=x*1.2+y*1.6;x=q;}return r/t;};
export const n1=(x,s=0)=>vn(x,s*7.31+.5,91);
export const GN=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p,int o){float r=0.,a=.5;for(int i=0;i<o;i++){r+=a*n3(p);p=p*2.03+17.1;a*=.5;}return r;}
vec2 cell(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),q=i+g;vec3 o=vec3(h31(q),h31(q+31.7),h31(q+77.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
`;
// A standard material whose colour, roughness, metalness, glow and fine relief come from GLSL.
// rel sets hgt (metres) at p. body may set col, rgh, met, glow; it knows p, nn (object normal), hh (relief), wn (world normal), wp (world position)
export function stuff({u={},rel='',body='',world=false,...o}={}){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,...o});m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);const U=Object.entries(u).map(([k,v])=>`uniform ${v.value?.isVector3||v.value?.isColor?'vec3':v.value?.isVector4?'vec4':v.value?.isMatrix3?'mat3':v.value?.isTexture?'sampler2D':'float'} ${k};`).join('');
    s.vertexShader='varying vec3 vP;varying vec3 vNo;varying vec3 vWn;varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      {vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
      #endif
      vWp=(modelMatrix*wq).xyz;vWn=mat3(modelMatrix)*wn;vP=${world?'vWp':'position'};vNo=normal;}`);
    s.fragmentShader='varying vec3 vP;varying vec3 vNo;varying vec3 vWn;varying vec3 vWp;'+U+GN+`float rel(vec3 p){float hgt=0.;${rel}return hgt;}\n`+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=vP,col=diffuseColor.rgb,glow=vec3(0.);float rgh=roughness,met=metalness,hh=rel(p);vec3 nn=normalize(vNo),wn=normalize(vWn),wp=vWp;{${body}}diffuseColor.rgb=col;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>','float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>',rel?`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=rel(vP+dFdx(vP))-hh,hy=rel(vP+dFdy(vP))-hh;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr);}`:'')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=glow;');};
  m.customProgramCacheKey=()=>rel+body+world+Object.keys(u).join();return m;}
export async function bin(name){const[b,j]=await Promise.all([fetch(name+'.bin').then(r=>r.arrayBuffer()),fetch(name+'.json').then(r=>r.json())]);return[b,j];}

export const key=(b,K)=>{let i=0;while(i<K.length-2&&K[i+1][0]<=b)i++;const A=K[i],C=K[i+1],k=clamp((b-A[0])/(C[0]-A[0])),e=C[2]||'s',u=e==='l'?k:e==='i'?k*k*k:e==='o'?1-(1-k)**3:e==='x'?(k<=0?0:k>=1?1:k<.5?.5*2**(20*k-10):1-.5*2**(10-20*k)):k*k*(3-2*k);const f=(x,y)=>Array.isArray(x)?x.map((v,j)=>f(v,y[j])):x+(y-x)*u;return f(A[1],C[1]);};
export const shake=(b,at,d=3,f=7)=>b<at?0:Math.exp(-(b-at)*d)*Math.sin((b-at)*f*6.283);
export const pulse=(b,at,d=3)=>b<at?0:Math.exp(-(b-at)*d);

// a smooth curve through [beat,[numbers]] with no corners and no overshoot: for cameras
export const glide=(b,L)=>{let i=0;while(i<L.length-2&&L[i+1][0]<=b)i++;const P=j=>L[clamp(j,0,L.length-1)],[t0,a]=P(i),[t1,c]=P(i+1),H=t1-t0,u=clamp((b-t0)/H),m=j=>{const A=P(j-1),B=P(j+1),M=P(j);return M[1].map((v,n)=>{const l=(v-A[1][n])/Math.max(.01,M[0]-A[0]),r=(B[1][n]-v)/Math.max(.01,B[0]-M[0]);return l*r<=0?0:2*l*r/(l+r);});},p=m(i),q=m(i+1),u2=u*u,u3=u2*u;return a.map((v,n)=>v*(2*u3-3*u2+1)+p[n]*H*(u3-2*u2+u)+c[n]*(3*u2-2*u3)+q[n]*H*(u3-u2));};

// colour over time: hue(t,[[time,'#hex'],...]) -> '#hex'
const _a=new THREE.Color(),_b=new THREE.Color();export const hue=(t,K)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const[a,b]=[K[i],K[i+1]];return'#'+_a.set(a[1]).lerp(_b.set(b[1]),smooth(a[0],b[0],t)).getHexString();};
