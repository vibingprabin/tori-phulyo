import * as THREE from 'three';
import {rng,col,mix,vary,lerp,clamp} from './util.js';
import {Cubes} from './voxel.js';
import * as C from './characters.js';
import {DynCubes} from './dyn.js';
import {EX,drawFace} from './faces.js';
import {V,T,R,K,mul,plate,solid,taper,hand,face,skull,RIG} from './characters.js';
// Jointed versions of the two locked figures. Each body part is one mesh in rig units; pose() places them.
const I=new THREE.Matrix4(),part=(scenes,mat,fn,seed)=>{const c=new Cubes();fn(c,rng(seed));const m=c.mesh(mat);m.matrixAutoUpdate=false;scenes[0].add(m);m.userData.scenes=scenes;return m;};
const put=(m,M)=>{m.matrix.copy(M);m.matrixWorldNeedsUpdate=true;};
const basis=(y,f)=>{const x=V().crossVectors(y,f).normalize(),z=V().crossVectors(x,y).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y.clone().normalize(),z));};
// Two-bone limb in the parent's space. fk {rot,bend}; ik {at:Vector3 end point, pole:Vector3}; w 0..1 mixes them.
function bones(at,l1,l2,rot,bend,ik,w){const e=new THREE.Euler(...rot,'YXZ'),q1=new THREE.Quaternion().setFromEuler(e),q2=q1.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),bend));
  if(ik&&w>0){const d=ik.at.clone().sub(at),L=clamp(d.length(),Math.abs(l1-l2)+.5,l1+l2-.02),u=d.normalize(),f=ik.pole.clone().addScaledVector(u,-ik.pole.dot(u)).normalize(),ca=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),sa=Math.sqrt(1-ca*ca),kn=u.clone().multiplyScalar(ca*l1).addScaledVector(f,sa*l1),en=u.clone().multiplyScalar(L);
    const a=basis(kn.clone().negate(),f),b=basis(kn.clone().sub(en),f);q1.slerp(a,w);q2.slerp(b,w);}
  const one=V(1,1,1),A=new THREE.Matrix4().compose(at,q1,one),k=V(0,-l1,0).applyMatrix4(A),B=new THREE.Matrix4().compose(k,q2,one),end=V(0,-l2,0).applyMatrix4(B);return{A,B,end,q2,k};}
export class BoyRig{
  constructor(scenes,mat,v){this.v=v;this.scenes=scenes;const k=this.k={...RIG},p=(f,s)=>part(scenes,mat,f,s),skin=col('#a9775a'),cream=col('#ddceb4'),creamD=col('#bfa988'),vest=col('#2b2a3a'),vest2=col('#4a4560'),shoe=col('#33211b'),hair=col('#1d1414'),t=k.torso;
    const wd=y=>y<6?lerp(k.waistW/2+3.4,k.waistW/2+.2,Math.pow(clamp((y+9)/15),.8)):lerp(k.waistW/2+.4,k.chestW/2+.3,clamp((y-5)/11))*(y>t-2.5?lerp(1,.72,(y-t+2.5)/2.5):1),dd=y=>wd(y)*(k.chestD/k.chestW)*(y<5?1.15:1.05);
    const cloth=(x,y,z)=>{const open=1.2+Math.max(0,y-9)*.2,front=z>0&&Math.abs(x)<open;if(y<-8)return creamD;if(y<3.5)return Math.abs(x-1.5)<.6&&z>0&&y>-6?creamD:cream;if(front)return cream;if(z>0&&Math.abs(x)<open+1)return vest2;return y<4.4?vest2:vest;};
    const S=(o,r,y0,y1,g=0)=>solid(o,I,r,{y0,y1,hw:y=>wd(y)+g,hd:y=>dd(y)+g,p:3.6,res:1,seam:.16,amt:.045,color:cloth});
    this.torso=p((o,r)=>{S(o,r,1,t);const fz=y=>dd(y)+.12;for(let i=0;i<3;i++)plate(o,I,i%2?.35:-.35,6+i*4,fz(6+i*4),.9,.35,.35,col('#a89574'));
      for(const s of[-1,1]){for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]])plate(o,I,s*5+a*.95,14+b*.95,fz(14)+.02,.88,.88,.5,col('#fbe9c6'),.03);plate(o,I,s*5,14,fz(14)+.06,.75,.75,.5,col('#c96f3a'));}
      solid(o,I,r,{y0:t-1,y1:t+k.neck+1,hw:()=>k.neckW/2,hd:()=>k.neckW/2,p:3,res:2,color:()=>mix(skin,col('#5a2c18'),.18),seam:.03,amt:.02});plate(o,I,0,t-.1,.2,7,1.2,6.4,creamD);},1);
    this.hem=p((o,r)=>S(o,r,-9,3),2);
    const seg=(l1,l2,w0,w1,g,c,c2)=>{const m=(w0+w1)/2;return[p((o,r)=>solid(o,I,r,{y0:-l1-m*.35,y1:w0*.35,hw:taper(m/2,w0/2,-l1,0),hd:taper(m/2,w0/2,-l1,0),p:5,res:1,seam:.12,amt:.03,color:()=>c}),3),p((o,r)=>{const lw=y=>g&&y<-l2+3?g/2:taper(w1/2,m/2,-l2,0)(y);solid(o,I,r,{y0:-l2,y1:m*.3,hw:lw,hd:lw,p:5,res:1,seam:.12,amt:.03,color:(x,y)=>y<-l2+2?c2:c});},4)];};
    this.leg=[0,1].map(()=>seg(k.thigh,k.shin,k.legW+.8,k.calfW,k.ankleW,cream,creamD));this.arm=[0,1].map(()=>seg(k.upperArm,k.foreArm,k.armW,k.wristW,0,cream,creamD));
    this.foot=[0,1].map(()=>p((o,r)=>solid(o,I,r,{y0:0,y1:3,hw:()=>k.footW,hd:()=>k.footL,p:3.4,res:1,color:()=>shoe,cut:(x,y,z)=>y>2&&z>1.2}),5));
    this.hand=[.12,.35].map(c=>p(o=>hand(o,I,k.hand,skin,c,1),6));
    this.head=p((o,r)=>{skull(o,I,k,r,skin,k.seat+.4);solid(o,I,r,{y0:3.6,y1:k.seat+.5,hw:()=>k.headW/2+.35,hd:()=>k.headD/2+.35,p:7,res:2,color:()=>hair,seam:.1,amt:.12,cut:(x,y,z)=>z>(y>7?2.4:y>5?-2.2:-3.6)});
      solid(o,I,r,{y0:k.seat,y1:k.headH+.4,hw:()=>k.headW/2-.9,hd:()=>k.headD/2-.9,p:5,res:1,color:()=>hair,seam:.1,amt:.12});face(o,I,k,{skin,brow:.13,hair,part:'nose'});},7);
    this.style={skin,hair};this.face=new DynCubes(scenes[0],mat,70);this.face.mesh.matrixAutoUpdate=false;
    this.topis=[false,true].map(bold=>p((o,r)=>C.topi(o,T(0,-k.seat,.1),k,r,bold),10));
    this.all=[this.torso,this.hem,...this.leg.flat(),...this.arm.flat(),...this.foot,...this.hand,this.head,this.face.mesh,...this.topis];this.where=0;}
  to(i){if(i===this.where)return;this.where=i;for(const m of this.all)this.scenes[i].add(m);}
  // P: pel (world hip-joint height), yaw,pitch,roll of the pelvis; lean,twist,side of the chest; head [pitch,yaw,roll]; arms [{rot,bend,ik,w,h}]; legs [{rot,bend,foot:{at,yaw,p},w,fp}]
  pose(P){const k=this.k,v=this.v,M=mul(T(...P.pel),R(0,P.yaw,0),R(P.pitch||0,0,P.roll||0),K(v)),Mi=M.clone().invert(),B=mul(M,T(0,-1,0),R(P.lean,P.twist||0,P.side||0));this.M=M;this.B=B;put(this.torso,B);put(this.hem,mul(B,T(0,4,0),R(...(P.hem||[0,0,0])),new THREE.Matrix4().makeScale(1,P.hemS??1,1),T(0,-4,0)));
    for(let i=0;i<2;i++){const s=i?-1:1,L=P.legs[i],at=V(s*3.5,0,0);let ik=null;if(L.foot)ik={at:V(...L.foot.at).applyMatrix4(Mi),pole:V(s*.10,0,1)};const b=bones(at,k.thigh,k.shin,L.rot,L.bend,ik,L.foot?L.w:0);(this.legs??=[])[i]={hip:at,knee:b.k,end:b.end,want:ik?.at,M};put(this.leg[i][0],mul(M,b.A));put(this.leg[i][1],mul(M,b.B));
      const an=b.end.clone().applyMatrix4(M),q=new THREE.Quaternion().setFromRotationMatrix(R(0,P.yaw,0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch||0,0,P.roll||0,'YXZ'))).multiply(b.q2).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),L.fp||0));
      if(L.foot)q.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(L.foot.p,L.foot.yaw,0,'YXZ')),L.w);put(this.foot[i],mul(new THREE.Matrix4().compose(an,q,V(v,v,v)),T(0,-2.4,1.1)));
      const A=P.arms[i],sh=V(s*(k.chestW/2+1.2),k.torso-3.2,0),c=bones(sh,k.upperArm,k.foreArm,A.rot,A.bend,A.ik?{at:A.world?V(...A.ik).applyMatrix4(B.clone().invert()):V(...A.ik),pole:V(...(A.pole||[s,-.4,-.6]))}:null,A.ik?A.w:0);(this.arms??=[])[i]={elbow:c.k.clone().applyMatrix4(B),end:c.end.clone().applyMatrix4(B)};put(this.arm[i][0],mul(B,c.A));put(this.arm[i][1],mul(B,c.B));if(P.ownHand&&i===1)this.hand[i].visible=false;put(this.hand[i],mul(B,c.B,T(0,-k.foreArm,0),R(...(A.h||[0,0,0]))));}
    const H=mul(B,T(0,k.torso+k.neck,.9),R(P.head[0],P.head[1],P.head[2]),K(k.headScale));this.H=H;put(this.head,H);put(this.face.mesh,H);
    const c0=new Cubes();drawFace(c0,I,k,P.face||EX.neutral,{look:P.look,blink:P.blink,...this.style});for(const q of P.stuck||[])plate(c0,I,q[0],q[1],q[2],1.5*q[3],1.15*q[3],.4,col('#ffcb18'),.06,q[4]);this.face.load(c0);
    const c=P.topi||[0,0,0,0,0,0];for(const[i,m]of this.topis.entries()){m.visible=i===(P.bold?1:0);put(m,mul(H,T(c[0],k.seat+c[1],-.1+c[2]),R(c[3],c[4],c[5])));}}
}
export class GirlRig{
  constructor(scene,mat,v,p,yaw){this.v=v;this.p=p;this.yaw=yaw;const a=new Cubes(),b=new Cubes(),c=new Cubes(),g=C.girl(a,{p:[0,0,0],yaw:0,v:1,r:rng(35),ou:b,oh:c});this.k=g.k;this.W0=g.W0;this.hang=g.hang.map(q=>V(...q));
    const m=c=>{const e=c.mesh(mat);e.matrixAutoUpdate=false;scene.add(e);return e;};this.skirt=m(a);this.upper=m(b);this.head=m(c);const k=g.k,skin=col('#bd8a6c'),hair=col('#17100f');this.style={skin,hair,lash:true};this.face=new DynCubes(scene,mat,60);this.face.mesh.matrixAutoUpdate=false;this.all=[this.skirt,this.upper,this.head,this.face.mesh];}
  show(b){for(const m of this.all)m.visible=b;}
  // returns the six braid points; the tip lags behind the head by swing
  pose({headYaw,headPitch=0,lean=0,look=[-1,-.15],blink=0,face:E=EX.soft,tilt=0,swing=0,breath=0}){const k=this.k,M=mul(T(...this.p),R(0,this.yaw,0),K(this.v)),B=mul(M,T(0,this.W0,0),R(lean,0,0),new THREE.Matrix4().makeScale(1,1+breath,1)),HH=y=>mul(B,T(0,k.torso+k.neck,.5),R(-.04+headPitch,y,-.05+tilt),K(k.headScale)),H=HH(headYaw);
    put(this.skirt,M);put(this.upper,B);put(this.head,H);put(this.face.mesh,H);const vis=this.head.visible,c0=new Cubes();drawFace(c0,I,k,E,{look,blink,...this.style});this.face.load(c0);this.face.mesh.visible=vis;
    return this.hang.map((q,i)=>{const w=i/5;return q.clone().applyMatrix4(HH(lerp(headYaw,-.27,Math.min(1,w*1.3)))).add(V(Math.sin(swing-w)*.05*w,0,Math.cos(swing*.8-w)*.03*w)).toArray();});}
}
