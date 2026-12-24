import * as THREE from 'three';
import {rng,col,mix,clamp,hash} from './util.js';
import {Cubes,cornerAO} from './voxel.js';
// Shaped Devanagari as a cell grid. Every cell knows its syllable cluster (never a raw code point).
export function glyphs(str,cells,font='Nirmala UI'){const c=document.createElement('canvas');c.width=2400;c.height=700;const g=c.getContext('2d',{willReadFrequently:true});g.font=`700 400px "${font}"`;g.textBaseline='alphabetic';g.fillText(str,60,480);
  const parts=[...new Intl.Segmenter('ne',{granularity:'grapheme'}).segment(str)].map(s=>s.segment);let pre='';const ends=parts.map(p=>{pre+=p;return 60+g.measureText(pre).width;});
  const d=g.getImageData(0,0,2400,700).data;let a=2400,b=0,t=700,u=0;for(let j=0;j<700;j++)for(let i=0;i<2400;i++)if(d[(j*2400+i)*4+3]>128){a=Math.min(a,i);b=Math.max(b,i);t=Math.min(t,j);u=Math.max(u,j);}
  const px=(b-a+1)/cells,rows=Math.round((u-t+1)/px),on=[];for(let j=0;j<rows;j++){on.push([]);for(let i=0;i<cells;i++){let n=0;for(let q=0;q<9;q++){const X=Math.floor(a+(i+(q%3+.5)/3)*px),Y=Math.floor(t+(j+((q/3|0)+.5)/3)*px);n+=d[(Y*2400+X)*4+3]>128;}on[j].push(n>4);}}
  const cl=[];for(let i=0;i<cells;i++){const X=a+(i+.5)*px;let k=ends.findIndex(e=>X<e);cl.push(k<0?parts.length-1:k);}return{on,rows,cells,cl,parts};}
// Word standing on local y=0, centred on x, facing +z. Returns boxes grouped by cluster, each around its own centre.
export function wordBoxes(str,{cells,width,depth=4,seed=1,face='#fffaf0',shade='#d9e4f2',em=.012}){const G=glyphs(str,cells),s=width/cells,r=rng(seed),sol=(i,j,k)=>k>=0&&k<depth&&j>=0&&j<G.rows&&i>=0&&i<cells&&G.on[G.rows-1-j][i],boxes=[];
  const n=G.parts.length,cx=Array(n).fill(0),mi=Array(n).fill(1e9),ma=Array(n).fill(-1e9);for(let i=0;i<cells;i++){let any=false;for(let j=0;j<G.rows;j++)any=any||sol(i,j,0);if(any){mi[G.cl[i]]=Math.min(mi[G.cl[i]],i);ma[G.cl[i]]=Math.max(ma[G.cl[i]],i);}}
  for(let k=0;k<n;k++)cx[k]=((mi[k]+ma[k]+1)/2)*s-width/2;
  for(let j=0;j<G.rows;j++)for(let i=0;i<cells;i++)if(sol(i,j,0))for(let k=0;k<depth;k++){if(k>0&&k<depth-1&&sol(i-1,j,k)&&sol(i+1,j,k)&&sol(i,j-1,k)&&sol(i,j+1,k))continue;
    const f=k===depth-1?(r()-.5)*s*.5:0;boxes.push({x:(i+.5)*s-width/2,y:(j+.5)*s,z:(k+.5-depth/2)*s+f,s,c:mix(col(face),col(shade),r()*.35),k:G.cl[i],ao:cornerAO(sol,i,j,k),d:r(),e:r()});}
  return{boxes,height:G.rows*s,width,s,cx,wid:mi.map((m,k)=>(ma[k]-m+1)*s),parts:G.parts,em};}
const Q=new THREE.Quaternion(),P=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
// place(box) -> {p:Vector3,q:Quaternion}. build 0..1: cubes hop up out of the ground and lock; 1 = finished.
export function drawWord(out,w,place,build=1,from=null){for(const b of w.boxes){const o=place(b);let s=b.s,k=1;if(build<1){k=clamp((build-b.d*.45)/.55);if(k<=0)continue;const e=1-Math.pow(1-k,3);const f=from?from(b):[(b.e-.5)*1.2,-1.1-b.d,.6*(b.d-.5)];o.p.x+=f[0]*(1-e);o.p.y+=f[1]*(1-e);o.p.z+=f[2]*(1-e);s*=.35+.65*e;}
  out.push(o.p.x,o.p.y,o.p.z,s,s,s,b.c,o.q,b.ao,.5,w.em);}}
export const flat=(x,y,z,yaw=0)=>{const q=new THREE.Quaternion().setFromAxisAngle(UP,yaw);return b=>({p:new THREE.Vector3(b.x,b.y,b.z).applyQuaternion(q).add(P.set(x,y,z)),q});};
// Bent round an arc and read from inside it: angle grows left to right.
export const onArc=(C,R,a0,a1,width)=>b=>{const f=a0+(a1-a0)*(b.x/width+.5),q=new THREE.Quaternion().setFromAxisAngle(UP,-f),rr=R-b.z;return{p:new THREE.Vector3(C[0]+Math.sin(f)*rr,C[1]+b.y,C[2]-Math.cos(f)*rr),q};};
