import * as THREE from 'three';
import {Cubes} from './voxel.js';
// Moving boxes: draw them into a fresh Cubes list each sub-frame, then load() copies them into one reused GPU mesh.
export class DynCubes{
  constructor(scene,mat,cap){const c=new Cubes(),k=[1,1,1];for(let i=0;i<cap;i++)c.push(0,-999,0,.001,.001,.001,k);this.cap=cap;this.mesh=c.mesh(mat);this.mesh.count=0;scene.add(this.mesh);
    this.P=new THREE.Vector3();this.Q=new THREE.Quaternion();this.S=new THREE.Vector3();this.M=new THREE.Matrix4();}
  load(c){if(c.n>this.cap&&!(this.over>=c.n)){this.over=c.n;console.error(`DynCubes over capacity: ${c.n} of ${this.cap}, the rest is not drawn`);}
    const m=this.mesh,n=(this.max=Math.max(this.max||0,c.n),Math.min(c.n,this.cap)),g=m.geometry,A=g.attributes.aA.array,B=g.attributes.aB.array,X=g.attributes.aM.array,C=m.instanceColor.array;
    for(let i=0;i<n;i++){this.P.fromArray(c.p,i*3);this.S.fromArray(c.s,i*3);this.Q.fromArray(c.q,i*4);this.M.compose(this.P,this.Q,this.S);this.M.toArray(m.instanceMatrix.array,i*16);}
    for(let i=0;i<n*3;i++)C[i]=c.c[i];for(let i=0;i<n;i++)for(let k=0;k<4;k++){A[i*4+k]=c.a[i*8+k];B[i*4+k]=c.a[i*8+4+k];}for(let i=0;i<n*2;i++)X[i]=Math.min(255,c.m[i]);
    m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=g.attributes.aA.needsUpdate=g.attributes.aB.needsUpdate=g.attributes.aM.needsUpdate=true;}
}
