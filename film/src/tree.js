import * as THREE from 'three';
import {col,mix,vary} from './util.js';
// Bare tree grown from cubes. leafAt gets the tip that keeps the last leaf.
export function bareTree(o,x,y,z,H,r){const bark=[col('#4a2f22'),col('#5d3d2a'),col('#3a251d')],tips=[];
  const grow=(p,d,len,w,depth)=>{const n=Math.max(2,Math.ceil(len/(w*.8)));for(let i=0;i<n;i++){p=p.clone().addScaledVector(d,len/n);d=d.clone().add(new THREE.Vector3((r()-.5)*.16,(r()-.5)*.1+.03,(r()-.5)*.16)).normalize();const s=w*(1-.28*i/n);
      o.push(p.x,p.y,p.z,s,s,s,vary(bark[r()*3|0],r,.15),new THREE.Quaternion().setFromEuler(new THREE.Euler(r()*.3,r()*.8,r()*.3)),undefined,.2);}
    if(depth===0){tips.push({p,d});return;}
    const k=depth>3?3:2+(r()<.45?1:0),a0=r()*6.28;for(let i=0;i<k;i++){const a=a0+i*6.283/k+(r()-.5)*.6,sp=.55+r()*.35;const nd=d.clone().multiplyScalar(1).add(new THREE.Vector3(Math.cos(a)*sp*1.15,.12,Math.sin(a)*sp*.8)).normalize();grow(p,nd,len*(.68+r()*.14),w*.62,depth-1);}};
  for(let i=0;i<5;i++){const a=i*1.257;grow(new THREE.Vector3(x+Math.cos(a)*.1*H*.5,y+.25,z+Math.sin(a)*.05*H),new THREE.Vector3(Math.cos(a),-.35,Math.sin(a)).normalize(),H*.07,H*.035,0);}
  tips.length=0;grow(new THREE.Vector3(x,y,z),new THREE.Vector3(.06,1,0).normalize(),H*.30,H*.066,5);return tips;}
export function wingLeaf(o,p,s,tilt=-.5,c='#d2682a'){const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(.15,.1,tilt)),v=new THREE.Vector3();
  for(let i=-3;i<5;i++){v.set(i*s,0,0).applyQuaternion(q);o.push(p.x+v.x,p.y+v.y,p.z+v.z,s*1.1,s*1.3,s*1.3,col('#4a2f22'),q,undefined,0);}
  const rows=[[3,6],[1,9],[0,11],[-3,12],[1,12],[3,11],[6,10]];rows.forEach(([a,b],j)=>{for(let i=a;i<=b;i++){v.set((i+7)*s,(-j+3)*s,0).applyQuaternion(q);o.push(p.x+v.x,p.y+v.y,p.z+v.z,s,s,s*.5,mix(col(c),col('#8f3f1c'),j===3?.7:0),q,undefined,.2,.10);}});}
