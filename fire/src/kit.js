// Shared kit: cut paper, firelight, springs. Everything is a pure function of the beat. Units: the frame is 10 wide and 17.78 high at z = 0.
import * as THREE from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
export {THREE};
export const PER=.41439,FPS=30,BEATS=108;
export const C={cream:'#f1e3c4',paper:'#e4d2ab',ink:'#1b1614',coal:'#2c2320',red:'#d8321f',fire:'#ff6a1a',gold:'#f2a71b',teal:'#1f6f73',sea:'#2f8f8c',navy:'#16263d',rose:'#e58b7b',olive:'#6b6a2c',brown:'#7a4a2a',grey:'#8d8577',white:'#fbf6e9'};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const rng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};};
// ---- motion. at = beat of CONTACT
export const spring=(b,at,{f=1.1,d=.22}={})=>{const x=b-at;if(x<=0)return 0;const w=6.2832*f;return 1-Math.exp(-d*w*x)*(Math.cos(w*Math.sqrt(1-d*d)*x)+d/Math.sqrt(1-d*d)*Math.sin(w*Math.sqrt(1-d*d)*x));}; // 0 -> 1 with overshoot, starts AT the beat
export const slam=(b,at,dur=.35)=>{const x=(b-at+dur)/dur;return x<=0?0:x>=1?1:x*x*x;};            // speeds up and stops dead ON the beat
export const ring=(b,at,{f=2.2,d=2.6}={})=>{const x=b-at;return x<0?0:Math.exp(-d*x)*Math.sin(6.2832*f*x);}; // shake after a hit, starts and ends at 0
export const pulse=(b,at,d=3)=>b<at?0:Math.exp(-(b-at)*d);
export const ease=(a,b,x,p=3)=>{const t=clamp((x-a)/(b-a));return t<.5?.5*Math.pow(2*t,p):1-.5*Math.pow(2-2*t,p);};
export const out=(a,b,x,p=3)=>1-Math.pow(1-clamp((x-a)/(b-a)),p);
export const inn=(a,b,x,p=3)=>Math.pow(clamp((x-a)/(b-a)),p);
export const noise=(x,s=0)=>{const h=i=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v);},i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return(h(i)*(1-u)+h(i+1)*u)*2-1;};
// ---- music: m.low(b), mid, high = level 0..1; lowHit, midHit, highHit = attacks 0..1
let M=null;export const setMusic=j=>{M=j;};
export const music=new Proxy({},{get:(_,k)=>b=>{const a=M[k],n=a.length,x=((b*PER*M.rate)%n+n)%n,i=Math.floor(x);return lerp(a[i],a[(i+1)%n],x-i);}});
// ---- paper
const texs=new Map();
function fibre(seed=1){const k='f'+seed;if(!texs.has(k)){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=rng(seed),d=g.createImageData(512,512);for(let i=0;i<512*512;i++){const v=226+(r()-.5)*26;d.data[i*4]=v;d.data[i*4+1]=v;d.data[i*4+2]=v;d.data[i*4+3]=255;}g.putImageData(d,0,0);for(let i=0;i<1400;i++){g.strokeStyle=r()>.5?'rgba(255,255,255,.22)':'rgba(90,70,50,.13)';g.lineWidth=.6+r();const x=r()*512,y=r()*512,a=r()*6.28,l=6+r()*24;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+r()*6,y+Math.sin(a)*l*.5+r()*6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.16,.16);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;texs.set(k,t);}return texs.get(k);}
const mats=new Map();
export function mat(color,{glow=0,side=THREE.DoubleSide,opacity=1}={}){const k=[color,glow,side,opacity].join();if(!mats.has(k)){const m=new THREE.MeshStandardMaterial({color,map:fibre(1),roughness:.95,metalness:0,side,transparent:opacity<1,opacity});if(glow){m.emissive=new THREE.Color(color);m.emissiveIntensity=glow;}mats.set(k,m);}return mats.get(k);}
export const unlit=(color,k=1)=>{const c=new THREE.Color(color).multiplyScalar(k);return new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});};
const loader=new SVGLoader();
export const shapes=d=>loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p=>p.toShapes());
// paper('M..z', color, {s, depth, z}) : SVG path (y goes DOWN, as in SVG). s = size of one SVG unit. The origin of the path is the pivot.
export function paper(d,color,{s=.01,depth=.06,x=0,y=0,z=0,rot=0,glow=0,seg=10,bevel=true}={}){const g=new THREE.ExtrudeGeometry(shapes(d),{depth:depth/s,curveSegments:seg,bevelEnabled:bevel,bevelThickness:.012/s,bevelSize:.012/s,bevelSegments:1});g.scale(s,-s,s);g.index||0;flip(g);const m=new THREE.Mesh(g,color.isMaterial?color:mat(color,{glow}));m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);m.rotation.z=rot;return m;}
function flip(g){const p=g.attributes.position.array,u=g.attributes.uv.array;for(let i=0;i<p.length;i+=9)for(let k=0;k<3;k++){const t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t;}for(let i=0;i<p.length/3;i++){u[i*2]=p[i*3];u[i*2+1]=p[i*3+1];}g.computeVertexNormals();}
export const rectD=(w,h,r=0)=>r?`M${-w/2+r} ${-h/2}H${w/2-r}Q${w/2} ${-h/2} ${w/2} ${-h/2+r}V${h/2-r}Q${w/2} ${h/2} ${w/2-r} ${h/2}H${-w/2+r}Q${-w/2} ${h/2} ${-w/2} ${h/2-r}V${-h/2+r}Q${-w/2} ${-h/2} ${-w/2+r} ${-h/2}Z`:`M${-w/2} ${-h/2}H${w/2}V${h/2}H${-w/2}Z`;
export const circD=(r,cx=0,cy=0)=>`M${cx-r} ${cy}A${r} ${r} 0 1 1 ${cx+r} ${cy}A${r} ${r} 0 1 1 ${cx-r} ${cy}Z`;
export const starD=(r,n=5,k=.4)=>'M'+[...Array(n*2)].map((_,i)=>{const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;return`${(Math.cos(a)*q).toFixed(2)} ${(Math.sin(a)*q).toFixed(2)}`;}).join('L')+'Z';
export const sunD=(r0,r1,n)=>'M'+[...Array(n*2)].map((_,i)=>{const a=i*Math.PI/n,q=i%2?r0:r1;return`${(Math.cos(a)*q).toFixed(2)} ${(Math.sin(a)*q).toFixed(2)}`;}).join('L')+'Z';
export const rect=(w,h,color,o={})=>paper(rectD(w*100,h*100,(o.r||0)*100),color,o);
export const disc=(r,color,o={})=>paper(circD(r*100),color,{seg:28,...o});
export function group(parts=[],o={}){const g=new THREE.Group();for(const p of parts)g.add(p);g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.z=o.rot||0;if(o.s)g.scale.setScalar(o.s);return g;}
// text cut from paper (drawn on a card, transparent around the letters). h = letter height in units
export function text(str,{h=1,color=C.ink,font='Impact',x=0,y=0,z=0,rot=0,weight='',glow=0,sx=1,spacing=0}={}){const px=160,c=document.createElement('canvas'),g=c.getContext('2d'),F=`${weight} ${px}px "${font}"`;g.font=F;g.letterSpacing=spacing+'px';const w=Math.ceil(g.measureText(str).width)+40;c.width=w;c.height=Math.ceil(px*1.5);g.font=F;g.letterSpacing=spacing+'px';g.fillStyle=color;g.textBaseline='middle';g.fillText(str,20,c.height/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;const k=h/(px*.74),m=new THREE.Mesh(new THREE.PlaneGeometry(w*k*sx,c.height*k),new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.95,side:THREE.DoubleSide,emissive:glow?color:0,emissiveIntensity:glow}));m.position.set(x,y,z);m.rotation.z=rot;m.castShadow=true;m.receiveShadow=true;m.userData.own=[t];return m;}
// anything drawn with canvas 2D on a paper card: card(w,h,(g,W,H)=>{...})
export function card(w,h,draw,{px=128,depth=0,x=0,y=0,z=0,rot=0,glow=0,alpha=false}={}){const c=document.createElement('canvas');c.width=w*px;c.height=h*px;const g=c.getContext('2d');draw(g,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const M1=new THREE.MeshStandardMaterial({map:t,roughness:.95,side:THREE.DoubleSide,alphaTest:alpha?.5:0});if(glow){M1.emissive=new THREE.Color('#fff');M1.emissiveMap=t;M1.emissiveIntensity=glow;}const m=new THREE.Mesh(depth?new THREE.BoxGeometry(w,h,depth):new THREE.PlaneGeometry(w,h),M1);m.position.set(x,y,z);m.rotation.z=rot;m.castShadow=m.receiveShadow=true;m.userData.own=[t];return m;}
// ---- the flame: four nested paper tongues that sway. flame.set(b,{x,y,z,s,lean,k}) ; k = strength 0..1.5
const TONG='M0 0C-34 -6 -44 -40 -26 -70C-18 -88 -20 -104 -8 -140C4 -116 30 -98 34 -62C40 -28 26 -4 0 0Z';
export function flame(seed=1){const g=new THREE.Group(),cols=[['#c81e0c',1.7,1],['#ff5a10',2.6,.80],['#ffab1c',3.6,.56],['#fff3bd',5.5,.30]],L=cols.map(([c,k,s],i)=>{const m=paper(TONG,unlit(c,k),{s:.01,depth:.02,bevel:false,z:i*.05});m.castShadow=false;m.receiveShadow=false;m.userData.s=s;g.add(m);return m;});g.userData.flame=true;
  g.set=(b,{x=0,y=0,z=0,s=1,lean=0,k=1}={})=>{g.position.set(x,y,z);g.scale.setScalar(Math.max(1e-4,s*(.9+.1*k)));L.forEach((m,i)=>{const q=m.userData.s,t=b*PER;m.scale.set(q*(1+.10*noise(t*9+i*5,seed)),q*k*(1+.16*noise(t*11+i*3,seed+1)),1);m.rotation.z=-lean*(.5+.25*i)+.14*noise(t*7+i*2,seed+2);m.position.x=.05*noise(t*8+i,seed+3);});g.userData.light=s*k;return g;};g.set(0);return g;}
// sparks thrown at a beat, with gravity and drag. sp.set(b)
export function sparks({at=0,n=60,x=0,y=0,z=0,v=9,up=5,g=9,life=2.2,seed=3,size=.07,color='#ffb030',spread=6.283,dir=0}={}){const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),unlit(color,4),n),r=rng(seed),P=[...Array(n)].map(()=>{const a=dir+(r()-.5)*spread,q=v*(.25+.75*r());return[Math.cos(a)*q,Math.sin(a)*q+up*r(),(r()-.4)*v*.6,.4+.6*r(),r()];}),O=new THREE.Object3D();m.frustumCulled=false;
  m.set=(b,o={})=>{const X=o.x??x,Y=o.y??y,Z=o.z??z,t=(b-(o.at??at))*PER;for(let i=0;i<n;i++){const p=P[i],k=t/(life*PER*p[3]);if(t<=0||k>=1){O.scale.setScalar(0);O.position.set(0,-99,0);}else{const D=(1-Math.exp(-2.2*t))/2.2;O.position.set(X+p[0]*D,Y+p[1]*D-g*t*t*.5,Z+p[2]*D);const vx=p[0]*Math.exp(-2.2*t),vy=p[1]*Math.exp(-2.2*t)-g*t,sp=Math.hypot(vx,vy);O.rotation.z=Math.atan2(vy,vx);const s=size*(1-k)*(.6+p[4]);O.scale.set(s*(1+sp*.35),s,1);}O.updateMatrix();m.setMatrixAt(i,O.matrix);}m.instanceMatrix.needsUpdate=true;return m;};m.set(-9);return m;}
// floating embers that fill the air of a scene
export function embers(n=40,{w=14,h=20,d=8,seed=9,size=.05,rise=1.2}={}){const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),unlit('#ff8a22',4),n),r=rng(seed),P=[...Array(n)].map(()=>[r(),r(),r(),r()]),O=new THREE.Object3D();m.frustumCulled=false;m.set=(b,k=1)=>{for(let i=0;i<n;i++){const p=P[i],t=b*PER,y=((p[1]+t*rise*(.5+p[3])/h)%1+1)%1;O.position.set((p[0]-.5)*w+.6*noise(t*.7+i,seed),(y-.5)*h,(p[2]-.35)*d);O.rotation.z=i+t*3;O.scale.setScalar(size*(.4+p[3])*k*Math.sin(Math.PI*y));O.updateMatrix();m.setMatrixAt(i,O.matrix);}m.instanceMatrix.needsUpdate=true;return m;};m.set(0);return m;}
