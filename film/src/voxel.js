import * as THREE from 'three';
const ID=new THREE.Quaternion(),ONE=[1,1,1,1,1,1,1,1];
// Growable list of boxes -> one InstancedMesh with baked corner shading.
export class Cubes{
  constructor(){this.p=[];this.s=[];this.c=[];this.q=[];this.a=[];this.m=[];this.n=0;}
  push(x,y,z,sx,sy,sz,c,q=ID,ao=ONE,seam=.5,em=0){this.p.push(x,y,z);this.s.push(sx,sy,sz);this.c.push(c[0],c[1],c[2]);this.q.push(q.x,q.y,q.z,q.w);for(let i=0;i<8;i++)this.a.push(ao[i]*255);this.m.push(seam*255,em*25);this.n++;}
  // grow (world units) lets static neighbours overlap a hair, so no one-pixel cracks open between them (test: tools/holes_full.js)
  mesh(mat,grow=0){const g=new THREE.BoxGeometry(1,1,1),m=new THREE.InstancedMesh(g,mat,this.n),M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();
    for(let i=0;i<this.n;i++){P.fromArray(this.p,i*3);S.fromArray(this.s,i*3).addScalar(grow);Q.fromArray(this.q,i*4);M.compose(P,Q,S);M.toArray(m.instanceMatrix.array,i*16);}
    m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(this.c),3);
    const A=new Uint8Array(this.n*4),B=new Uint8Array(this.n*4);for(let i=0;i<this.n;i++)for(let k=0;k<4;k++){A[i*4+k]=this.a[i*8+k];B[i*4+k]=this.a[i*8+4+k];}
    g.setAttribute('aA',new THREE.InstancedBufferAttribute(A,4,true));g.setAttribute('aB',new THREE.InstancedBufferAttribute(B,4,true));
    g.setAttribute('aM',new THREE.InstancedBufferAttribute(new Uint8Array(this.m.map(v=>Math.min(255,v))),2,true));
    m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const n=this.n;this.p=this.s=this.c=this.q=this.a=this.m=null;m.userData.n=n;return m;}
}
export function cornerAO(solid,x,y,z,k=.17){const o=[];for(let c=0;c<8;c++){const X=x+(c&1),Y=y+((c>>1)&1),Z=z+((c>>2)&1);let n=0;for(let i=0;i<8;i++)if(solid(X-(i&1),Y-((i>>1)&1),Z-((i>>2)&1)))n++;o.push(n<=4?1:1-(n-4)*k);}return o;}
export class Grid{
  constructor(){this.m=new Map();}
  key(x,y,z){return((x+512)*1024+(y+512))*1024+(z+512);}
  set(x,y,z,c,seam=.35,em=0){this.m.set(this.key(x,y,z),{x,y,z,c,seam,em});return this;}
  del(x,y,z){this.m.delete(this.key(x,y,z));}
  has(x,y,z){return this.m.has(this.key(x,y,z));}
  box(x0,y0,z0,w,h,d,f,seam){for(let x=x0;x<x0+w;x++)for(let y=y0;y<y0+h;y++)for(let z=z0;z<z0+d;z++){const c=typeof f==='function'?f(x,y,z):f;if(c)this.set(x,y,z,c,seam);}return this;}
  emit(out,M,r,amt=.06,ak=.17){const P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),v=new THREE.Vector3();M.decompose(P,Q,S);const sol=(x,y,z)=>this.has(x,y,z);
    for(const e of this.m.values()){const{x,y,z}=e;const k=1+(r()-.5)*2*amt;
      if(sol(x+1,y,z)&&sol(x-1,y,z)&&sol(x,y+1,z)&&sol(x,y-1,z)&&sol(x,y,z+1)&&sol(x,y,z-1))continue;
      v.set(x+.5,y+.5,z+.5).applyMatrix4(M);out.push(v.x,v.y,v.z,S.x,S.y,S.z,[e.c[0]*k,e.c[1]*k,e.c[2]*k],Q,cornerAO(sol,x,y,z,ak),e.seam,e.em);}}
}
// Terrain from a column height function; emits only exposed cubes.
export function heightfield(out,{x0,z0,nx,nz,s,h,color,keep,minY=-999,back=false,rim=null}){const H=new Int32Array((nx+2)*(nz+2)),W=nx+2;
  for(let j=0;j<nz+2;j++)for(let i=0;i<W;i++)H[j*W+i]=Math.round(h(x0+(i-.5)*s,z0+(j-.5)*s)/s);
  const solid=(i,y,j)=>i<0||j<0||i>=W||j>=nz+2?false:y<H[j*W+i];
  for(let j=1;j<=nz;j++)for(let i=1;i<=nx;i++){const x=x0+(i-.5)*s,z=z0+(j-.5)*s;if(keep&&!keep(x,z))continue;const t=H[j*W+i];
    const lo=Math.max(minY/s|0,Math.min(t-1,H[j*W+i-1],H[j*W+i+1],H[(j+1)*W+i]));
    // back=true: only the walls that face uphill (-z), which a camera looking down the valley never sees
    const hi=back?lo-1:t-1,bo=back?Math.max(minY/s|0,Math.min(lo,H[(j-1)*W+i])):lo;
    // rim: the kept area ends here, so close its side down to rim (a height)
    if(rim!==null&&!(keep(x+s,z)&&keep(x-s,z)&&keep(x,z+s)&&keep(x,z-s))){const rb=(typeof rim==='function'?rim(x,z):rim)/s;for(let y=t-1;y>=rb;y--)out.push(x,(y+.5)*s,z,s,s,s,color(x,(y+.5)*s,z,t-1-y,i,y,j),undefined,cornerAO((a,b,d)=>solid(a,b,d),i,y,j),.45);continue;}
    if(rim!==null&&!back)continue;
    for(let y=hi;y>=bo;y--){const c=color(x,(y+.5)*s,z,t-1-y,i,y,j);out.push(x,(y+.5)*s,z,s,s,s,c,undefined,cornerAO((a,b,d)=>solid(a,b,d),i,y,j),.45);}}
}
