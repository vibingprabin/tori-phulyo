// Cubes. meshVox merges a set of cells into one mesh (only faces that can be seen), with a colour and a random number per cube.
import {THREE,stuff,rng,clamp,lerp} from './kit.js';
export const col=c=>new THREE.Color(c);
const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],Q=F.map(([x,y,z])=>{const n=new THREE.Vector3(x,y,z),u=Math.abs(y)?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),v=new THREE.Vector3().crossVectors(n,u);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>n.clone().addScaledVector(u,a).addScaledVector(v,b).multiplyScalar(.5).toArray());});
// cells: [[i,j,k,color,size?]...] integer places; h = cube size
export function meshVox(cells,h,{off=[0,0,0],seed=1,gap=0}={}){const K=new Set(cells.map(c=>c[0]+','+c[1]+','+c[2])),P=[],N=[],C=[],R=[],U=[],I=[],r=rng(seed),k=1-gap;for(const c of cells){const q=c[3].isColor?c[3]:col(c[3]),v=r(),b=.88+.24*r();F.forEach((f,i)=>{if(K.has((c[0]+f[0])+','+(c[1]+f[1])+','+(c[2]+f[2])))return;const o=P.length/3;Q[i].forEach((p,j)=>{P.push((c[0]+p[0]*k)*h+off[0],(c[1]+p[1]*k)*h+off[1],(c[2]+p[2]*k)*h+off[2]);N.push(...f);C.push(q.r*b,q.g*b,q.b*b);R.push(v);U.push(j===1||j===2?1:0,j>1?1:0);});I.push(o,o+1,o+2,o,o+2,o+3);});}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('rnd',new THREE.Float32BufferAttribute(R,1));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
// solid from a test function over a box of cells
export function solid(nx,ny,nz,f){const L=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const x=i-(nx-1)/2,z=k-(nz-1)/2,c=f(x,j,z,i,k);if(c)L.push([x,j,z,c]);}return L;}
// the look of every cube: flat colour, a thin lighter edge like a worn block
export const EDGE=`{vec2 e=min(vU,1.-vU);float ed=1.-smoothstep(.0,.09,min(e.x,e.y));col*=1.+.22*ed;col*=.94+.12*vU.y;}`;
export function cubeMat({u={},body='',...o}={}){const m=stuff({u,world:false,vertexColors:true,body:EDGE+body,roughness:.8,...o}),f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader='attribute float rnd;varying float vR;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rnd;vU=uv;');s.fragmentShader='varying float vR;varying vec2 vU;'+s.fragmentShader;};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>'cube'+k;return m;}
export function unitBox(){const g=new THREE.BoxGeometry(1,1,1);return g;}
