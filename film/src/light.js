import * as THREE from 'three';
export const SUN=new THREE.Vector3(-.64,.355,.66).normalize();
export const U={fogD:{value:.0031},warm:{value:new THREE.Color(1.0,.66,.40)},cool:{value:new THREE.Color(.42,.56,.80)},mist:{value:.22},diag:{value:0},topT:{value:null}};
export function skyColor(){return `
uniform vec3 warm;uniform vec3 cool;
vec3 skyc(vec3 d){float h=clamp(d.y/.42,0.,1.);float w=smoothstep(.38,-.42,d.x);
 vec3 lo=mix(vec3(.70,.46,.40),vec3(.98,.53,.24),w);vec3 mid=mix(vec3(.08,.215,.35),vec3(.13,.25,.39),w);vec3 hi=vec3(.05,.15,.31);
 vec3 c=mix(lo,mid,smoothstep(-.02,.33,h));return mix(c,hi,smoothstep(.25,1.,h));}`;}
// Wind: a small lean of whole plants. U.wind.x = seconds, U.wind.y = strength.
U.wind={value:new THREE.Vector2(0,0)};
// Shadows keep looking up the resting position in a resting shadow map, so nothing crawls.
const SWAY=`vec4 mvPosition=instanceMatrix*vec4(transformed,1.);{float w_=instanceMatrix[3].x*.55+instanceMatrix[3].z*.4;
mvPosition.xz+=vec2(sin(wind.x*1.7+w_)+.4*sin(wind.x*3.9+w_*2.7),.5*sin(wind.x*1.3+w_*1.4))*wind.y;}
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`;
export function matte(fog=1,haze=[-1e4,-1.1e4],sway=false){const m=new THREE.MeshLambertMaterial();m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{fogK:{value:fog},hz:{value:new THREE.Vector2(...haze)}});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aA;attribute vec4 aB;attribute vec2 aM;varying float vAO;varying vec2 vM;varying vec3 vW;varying vec3 vL;varying vec3 vN0;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 a_=position.z>0.?aB:aA;vAO=position.y>0.?(position.x>0.?a_.w:a_.z):(position.x>0.?a_.y:a_.x);vM=aM;vL=position;vN0=normal;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`);
  if(sway)s.vertexShader='uniform vec2 wind;\n'+s.vertexShader.replace('#include <project_vertex>',SWAY);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float fogD;uniform float mist;uniform float diag;uniform sampler2D topT;uniform float fogK;uniform vec2 hz;varying float vAO;varying vec2 vM;varying vec3 vW;varying vec3 vL;varying vec3 vN0;`+skyColor())
  .replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb*=mix(vec3(.30,.22,.27),vec3(1.),clamp(vAO,0.,1.));
vec3 e_=abs(vL)*2.*(1.-abs(vN0));float ed=max(e_.x,max(e_.y,e_.z));
diffuseColor.rgb*=1.-vM.x*.42*smoothstep(.80,1.,ed);diffuseColor.rgb*=1.+vM.x*.12*(vL.y);`)
  .replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*vM.y*10.2;
#include <opaque_fragment>
{vec3 dv=vW-cameraPosition;float d_=length(dv);vec3 dn=dv/d_;float f=1.-exp(-max(0.,d_-12.)*fogD);
 float ml=mist*smoothstep(-7.,-17.,vW.y)*smoothstep(24.,60.,d_);
 vec3 fc=skyc(vec3(dn.x,.015,dn.z))*vec3(.86,.88,.95);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.30,.36,.50),ml);gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,f*fogK);float hq=smoothstep(hz.x,hz.y,vW.y);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyc(dn),hq*.93);
 if(diag>.5){vec3 wn=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(wn,cameraPosition-vW)<0.)wn=-wn;gl_FragColor.rgb=vec3(.25+.35*abs(wn.y)+.15*abs(wn.x));vec3 q=vW+wn*.06;vec2 t=vec2((q.x+20.)/20.,(q.z+30.)/40.);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.&&q.y<min(min(texture2D(topT,t+vec2(.0025,.00125)).r,texture2D(topT,t-vec2(.0025,.00125)).r),min(texture2D(topT,t+vec2(-.0025,.00125)).r,texture2D(topT,t+vec2(.0025,-.00125)).r))-.10)gl_FragColor.rgb=vec3(0.,1.,1.);}}`);};m.customProgramCacheKey=()=>sway?'sway':'still';return m;}
// One depth slab of the picture: own scene, own sun and sky shadow maps, own lens blur.
export class Layer{
  constructor({center,radius,map=2048,lens=.004,bias=.05}){this.scene=new THREE.Scene();this.c=new THREE.Vector3(...center);this.r=radius;this.map=map;this.lens=lens;
    const mk=()=>{const l=new THREE.DirectionalLight(0xffffff,1);l.castShadow=true;l.shadow.mapSize.set(map,map);const k=l.shadow.camera;k.left=k.bottom=-radius;k.right=k.top=radius;k.near=.1;k.far=radius*6;l.shadow.normalBias=bias;l.shadow.bias=-.0004;this.scene.add(l,l.target);return l;};
    this.sun=mk();this.sky=mk();this.hemi=new THREE.HemisphereLight(0x8fb0e6,0xe8a058,.85);this.scene.add(this.hemi);}
  aim(l,d,r){const t=this.r*2/this.map;l.target.position.set(this.c.x+(r()-.5)*t*2,this.c.y+(r()-.5)*t*2,this.c.z+(r()-.5)*t*2);l.position.copy(l.target.position).addScaledVector(d,this.r*3);l.target.updateMatrixWorld();}
  sample(r){const j=.035,d=new THREE.Vector3(SUN.x+(r()+r()-1)*j,SUN.y+(r()+r()-1)*j,SUN.z+(r()+r()-1)*j).normalize();this.aim(this.sun,d,r);this.sun.color.setRGB(1,.66,.32);this.sun.intensity=6.4;
    const y=r()*.97+.03,a=r()*6.2832,q=Math.sqrt(1-y*y),s=new THREE.Vector3(Math.cos(a)*q,y,Math.sin(a)*q);this.aim(this.sky,s,r);
    const w=Math.max(0,s.dot(SUN));this.sky.color.setRGB(.40+.5*w*w,.58+.25*w*w,.98-.25*w*w);this.sky.intensity=2.45;}
}
