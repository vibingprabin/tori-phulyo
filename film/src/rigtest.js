import * as THREE from 'three';
import {Cubes} from './voxel.js';import {Layer,matte} from './light.js';import {rng,wx,wy} from './util.js';import * as C from './characters.js';import {EX,drawFace} from './faces.js';import {V,T,R,K,mul,plate,skull,face} from './characters.js';import {col} from './util.js';
// Test sheets. faces: every named expression on both heads (he rows 1-2, she rows 3-4); topi: the cap close up, detailed above, bold below.
export function buildFaces(){const L=new Layer({center:[0,-.6,-12],radius:7.5,lens:0,bias:.012}),o=new Cubes(),z=12,N=Object.keys(EX);
  N.forEach((n,i)=>{for(const g of[0,1]){const c=i%4,ro=i/4|0,px=150+c*260,py=150+(ro+g*4)*238,H=mul(T(wx(px,z),wy(py+70,z),-z),R(0,.38,0),K(.068)),r=rng(3);
    if(!g){const h=new Cubes(),k=C.RIG,skin=col('#a9775a'),hair=col('#1d1414');C.boyHead(o,H,k,r,skin,hair,'nose');drawFace(o,H,k,EX[n],{skin,hair,look:[.2,0]});}
    else{const s={p:[0,0,0],yaw:0,v:1,r:rng(35),ou:new Cubes(),oh:new Cubes()},gi=C.girl(new Cubes(),s),a=s.oh;const P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),q=new THREE.Quaternion();H.decompose(P,Q,S);
      for(let j=0;j<a.n;j++){const p=V(...a.p.slice(j*3,j*3+3)).applyMatrix4(H);q.fromArray(a.q,j*4).premultiply(Q);o.push(p.x,p.y,p.z,a.s[j*3]*S.x,a.s[j*3+1]*S.x,a.s[j*3+2]*S.x,a.c.slice(j*3,j*3+3),q.clone(),a.a.slice(j*8,j*8+8).map(v=>v/255),a.m[j*2]/255,a.m[j*2+1]/25);}
      drawFace(o,H,gi.k,EX[n],{skin:col('#bd8a6c'),hair:col('#17100f'),lash:true,look:[-.2,0]});}}});
  const fill=new THREE.DirectionalLight(0xffc27a,1.0);fill.position.set(.55,.05,.85);L.scene.add(fill);L.scene.add(o.mesh(matte(0)));return{layers:[L],stats:{names:N.join(' ')}};}
export function buildTopi(){const L=new Layer({center:[0,-.6,-12],radius:6,lens:0,bias:.012}),o=new Cubes(),z=12;for(const b of[0,1])[[200,0],[550,.7],[890,1.571]].forEach(([px,y])=>{const H=mul(T(wx(px,z),wy(620+b*760,z),-z),R(.12,y,0),K(.115)),k=C.RIG,skin=col('#a9775a'),hair=col('#1d1414');C.boyHead(o,H,k,rng(3),skin,hair,'nose',!!b);drawFace(o,H,k,EX.smile,{skin,hair});});
  const fill=new THREE.DirectionalLight(0xffc27a,1.0);fill.position.set(.55,.05,.85);L.scene.add(fill);L.scene.add(o.mesh(matte(0)));return{layers:[L],stats:{n:1}};}
