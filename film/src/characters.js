import * as THREE from 'three';
import {Grid} from './voxel.js';
import {col,mix,vary,lerp,clamp} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const T=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);
const R=(x,y,z)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x,y,z,'YXZ'));
const K=s=>new THREE.Matrix4().makeScale(s,s,s);
const mul=(...m)=>m.reduce((a,b)=>a.clone().multiply(b));
// Default rig, in rig units: sturdy toy build, about 4.1 heads tall with cap. Pass overrides through opts.rig.
export const RIG={total:72.5,headScale:1.04,headW:11.8,headH:12.4,headD:11.6,round:3.4,neck:1.5,neckW:5.4,chestW:15,waistW:13.4,chestD:9.4,torso:23,thigh:15.6,shin:14,legW:6.6,calfW:5.4,ankleW:3.9,upperArm:11.5,foreArm:10,armW:5.1,wristW:4.2,hand:4.7,footW:2.7,footL:4.3,capH:8.0,seat:9.15};
export const unitFor=h=>h/RIG.total;
const root=(p,yaw,v)=>mul(T(...p),R(0,yaw,0),K(v));
function plate(o,M,x,y,z,w,h,d,c,em=0,rot=0){const P=V(),Q=new THREE.Quaternion(),S=V();M.decompose(P,Q,S);const p=V(x,y,z).applyMatrix4(M);if(rot)Q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),rot));o.push(p.x,p.y,p.z,w*S.x,h*S.y,d*S.z,c,Q,undefined,0,em);}
// Rounded solid of cubes: hw(y),hd(y) half sizes, power = squareness. res cubes per unit. y runs y0..y1.
function solid(o,M,r,{y0,y1,hw,hd,p=4,res=1,color,cx=()=>0,cz=()=>0,seam=.2,amt=.06,cut,ak=.10}){const g=new Grid(),n=res;
  for(let j=Math.floor(y0*n);j<Math.ceil(y1*n);j++){const y=(j+.5)/n,W=hw(y),D=hd(y),ox=cx(y),oz=cz(y),I=Math.ceil((W+Math.abs(ox)+1)*n),J=Math.ceil((D+Math.abs(oz)+1)*n);
    for(let i=-I;i<I;i++)for(let k=-J;k<J;k++){const x=(i+.5)/n-ox,z=(k+.5)/n-oz,e=Math.pow(Math.abs(x)/W,p)+Math.pow(Math.abs(z)/D,p);if(e>1||cut&&cut(x,y,z))continue;const c=color(x,y,z,W,D);if(c)g.set(i,j,k,c,seam);}}
  g.emit(o,mul(M,K(1/n)),r,amt,ak);return g;}
const taper=(a,b,y0,y1)=>y=>lerp(a,b,clamp((y-y0)/(y1-y0)));
// Two-part limb hanging from a joint. Returns the end matrix.
function limb(o,M,r,{at,rot,bend,l1,l2,w0,w1,c,c2=c,end=null,res=1,gather=0}){const A=mul(M,T(...at),R(...rot)),m=(w0+w1)/2;
  solid(o,A,r,{y0:-l1-m*.35,y1:w0*.35,hw:taper(m/2,w0/2,-l1,0),hd:taper(m/2,w0/2,-l1,0),p:5,res,seam:.12,amt:.03,color:()=>c});
  const B=mul(A,T(0,-l1,0),R(bend,0,0));const lw=y=>gather&&y<-l2+3?gather/2:taper(w1/2,m/2,-l2,0)(y);solid(o,B,r,{y0:-l2,y1:m*.3,hw:lw,hd:lw,p:5,res,seam:.12,amt:.03,color:(x,y)=>y<-l2+2?c2:c});return mul(B,T(0,-l2,0));}
function hand(o,M,s,skin,curl=.15,side=1){plate(o,M,0,-s*.26,0,s*.42,s*.55,s*.62,skin);for(let i=0;i<4;i++)plate(o,mul(M,T(0,-s*.5,(-.23+i*.153)*s),R(0,0,side*curl)),0,-s*.21,0,s*.27,s*(i%3?.46:.38),s*.135,mix(skin,col('#6a3420'),.05*(i%2)));plate(o,mul(M,T(0,-s*.12,s*.32),R(-.55,0,0)),0,-s*.17,0,s*.25,s*.4,s*.17,skin);}
// part: draw one piece only ('base','iris','lash','brow','mouth') so a rig can move it.
function face(o,H,k,{skin,look=[0,0],brow=.14,mouth='soft',lash=false,hair,iris='#3a1d12',part=null}){const on=n=>!part||part===n;const F=k.headD/2+.05,w=k.headW,dk=col('#20120f'),ex=w*.235,ey=k.headH*.47;
  for(const s of[-1,1]){const x=s*ex;if(on('base'))plate(o,H,x,ey,F,1.95,1.95,.35,col('#fbf3e8'));const ix=x+look[0]*.36,iy=ey+look[1]*.26;if(on('iris')){plate(o,H,ix,iy,F+.08,1.3,1.5,.35,col(iris));plate(o,H,ix,iy+.05,F+.12,.85,1.1,.35,dk);plate(o,H,ix-.28,iy+.38,F+.17,.48,.52,.35,[1,1,1],.08);}
    if(on('lash')){plate(o,H,x,ey+1.08,F+.12,2.2,.32,.4,dk);if(lash)plate(o,H,x+s*1.2,ey+.86,F+.1,.42,.4,.4,dk);}
    if(on('brow'))plate(o,H,x+s*.05,ey+2.35,F+.04,2.1,.36,.35,hair,0,-s*brow);
    if(on('base'))plate(o,H,s*w*.33,ey-2.35,F-.12,1.7,.8,.3,mix(skin,col('#d9563f'),.26));}
  if(on('base')||part==='nose')plate(o,H,0,ey-1.65,F+.12,.95,.95,.7,mix(skin,col('#e6a87c'),.3));
  if(!on('mouth'))return;
  const lip=col('#8a3a30'),my=ey-3.45;if(mouth==='oh'){plate(o,H,0,my-.2,F,1.5,1.5,.35,col('#5b211c'));return;}if(mouth==='breath'){plate(o,H,0,my,F,2.2,.7,.35,col('#5b211c'));plate(o,H,0,my+.15,F+.05,1.8,.34,.35,col('#fff2e4'),.03);}else plate(o,H,0,my,F,1.8,.34,.35,lip);
  for(const s of[-1,1])plate(o,H,s*(mouth==='breath'?1.35:1.08),my+(mouth==='breath'?.55:.42),F,.55,.42,.35,lip);}
function skull(o,H,k,r,skin,under=0){const hw=k.headW/2,hd=k.headD/2,sh=y=>y<2.2?lerp(.80,1,y/2.2):y>k.headH-2?lerp(1,.86,(y-k.headH+2)/2):1;
  // clean planes with one chamfer step, like a planed wooden head
  // under>0: the skull narrows above that height so a cap can sit over it
  const w=k.headW,d=k.headD,c=1.1,h=under||k.headH,box=(W,Z,a,b,cc)=>{plate(o,H,0,(a+b)/2,0,W,b-a,Z-2*cc,skin);plate(o,H,0,(a+b)/2,0,W-2*cc,b-a,Z,skin);for(const s of[-1,1])for(const t of[-1,1]){const n=Math.SQRT1_2,g=1.2;plate(o,mul(H,T(s*(W/2-cc/2-n*g/2),(a+b)/2,t*(Z/2-cc/2-n*g/2)),R(0,s*t*Math.PI/4,0)),0,0,0,cc*Math.SQRT2,b-a,g,skin);}};
  box(w,d,1.2,h,c);if(under)box(w-2.2,d-2.2,h-.1,k.headH,c);box(w-1.4,d-1,0,1.3,c);
  for(const s of[-1,1]){plate(o,H,s*(hw+.2),k.headH*.42,-.4,.8,2.6,1.7,skin);}}
export function dhaka(u,v){const a=col('#efe3cd'),b=col('#23314a'),c=col('#a84b2c'),e=col('#3f7568');const m=((u%10)+10)%10,d=Math.abs(m-5)+Math.abs((((v%10)+10)%10)-5);if(d<1.1)return a;if(d<3.1)return c;if(d<4.1)return a;if(d<5.1)return b;if(d<6.1)return a;return((u%20)+20)%20<10?e:c;}
// Dhaka weave after ref/topi1.jpg. One band = black serrated line, linked stepped motifs, a row of hexagons, on off-white.
// Bands alternate coral and maroon. slope = how steeply they run down to the right. bold: plain bands for wide shots; else the same bands with
// the serrated edge, linked hooks, hexagon gaps and green ticks of the real cloth.
const DK={w:col('#efe2cc'),k:col('#2a262c'),o:col('#dd6a48'),r:col('#8a2440'),g:col('#3f7d50')};
function topiCloth(s,y,slope,off=0,bold=false){const S=s+360,V=y+Math.floor(S*slope)+off,P=14,row=Math.floor(V/P),v=((V%P)+P)%P,A=row%2?DK.r:DK.o,B=row%2?DK.o:DK.r;
  // off-white ground, 2 dark, 3 motif, 2 dots: more than half of the cloth stays pale
  if(!bold){const m=S%12;if(v===2)return S%2?DK.k:DK.w;if(v===4&&(m===4||m===5)||v===6&&(m===0||m===1))return DK.w;if(v===5&&m>9||v===4&&m===11)return DK.g;if((v===9||v===10)&&S%4===3)return DK.w;}
  return v<2?DK.k:v<4?DK.w:v<7?A:v<9?DK.w:v<11?B:DK.w;}
// Brimless cap: tapering band whose two panels cross in a V at the front, and a folded crown rising behind it to an off-centre peak.
export function topi(o,H,k,r,bold=false){const n=3,h=k.capH+k.headH-2.5-k.seat,hw=k.headW/2+.6,hd=k.headD/2+.6,px=-1.7;
  const ridge=(x,z)=>{const d=x-px;return h-(d>0?.30*d+.02*d*d:.62*-d)-Math.pow(Math.abs(z+.4)/hd,5)*.7;};       // top surface
  const band=x=>{const d=x-.9;return Math.min(h*.66,h*.34+(d>0?.50*d:.62*-d));};                                    // outer panels' top edge
  const g=new Grid(),J=Math.ceil((hw+1)*n),inside=(x,y,z)=>{if(y<0||y>ridge(x,z))return 0;const t=y/h,W=hw*(1-.17*t),Z=hd*(1-.20*t),e=q=>Math.pow(Math.abs(x)/(W-q),4.6)+Math.pow(Math.abs(z)/(Z-q),4.6)<=1;return e(.62)?1:e(0)&&y<band(z>=0?x:-x*.6)?2:0;};
  for(let j=0;j<h*n;j++)for(let i=-J;i<J;i++)for(let q=-J;q<J;q++){const x=(i+.5)/n,y=(j+.5)/n,z=(q+.5)/n,s=inside(x,y,z);if(!s)continue;const front=Math.abs(z)/hd>Math.abs(x)/hw,a=front?i:(x>0?J*2-q:q-J*2);let c;
    if(s===2)c=x>.9?topiCloth(a,j,.25,3,bold):topiCloth(a,j,1,0,bold);else{const top=y>ridge(x,z)-.8;c=top?topiCloth(i,j-q,1,0,bold):topiCloth(a,j,1,0,bold);const bd=y-band(z>=0?x:-x*.6);if(bd<.4&&!top)c=mix(c,DK.k,.55);else c=[c[0]*.92,c[1]*.91,c[2]*.92];}
    if(s===2&&z>0&&Math.abs(x-.9)<.2)c=DK.k;g.set(i,j,q,c,.04);}
  g.emit(o,mul(H,T(0,k.seat,-.1),R(-.05,0,-.05),K(1/n)),r,.04,.13);}
export function boyHead(o,H,k,r,skin=col('#a9775a'),hair=col('#1d1414'),part=null,bold=false){skull(o,H,k,r,skin,k.seat+.4);
  solid(o,H,r,{y0:3.6,y1:k.seat+.5,hw:()=>k.headW/2+.35,hd:()=>k.headD/2+.35,p:7,res:2,color:()=>hair,seam:.1,amt:.12,cut:(x,y,z)=>z>(y>7?2.4:y>5?-2.2:-3.6)});
  face(o,H,k,{skin,look:[1,1],brow:.13,mouth:'breath',hair,part});topi(o,H,k,r,bold);}
export function headAt(o,p,yaw,v,r){boyHead(o,root(p,yaw,v),RIG,r);}
export function boy(o,{p,yaw=1,headYaw=-.3,v=.046,r,rig={},pose={}}){const k={...RIG,...rig},P={lean:.21,headUp:-.50,reach:-.55,reachBend:-1.42,back:.46,backBend:-.80,front:-.36,frontBend:.40,rear:.46,rearBend:.20,heel:.60,...pose},skin=col('#a9775a'),cream=col('#ddceb4'),creamD=col('#bfa988'),vest=col('#2b2a3a'),vest2=col('#4a4560'),shoe=col('#33211b'),hair=col('#1d1414');
  const drop=(a,b)=>Math.cos(a)*k.thigh+Math.cos(a+b)*k.shin,fb=[P.front,P.frontBend],rb=[P.rear,P.rearBend],hip=Math.max(drop(...fb),drop(...rb))+2.4,M=root(p,yaw,v);
  for(const[s,a,b]of[[1,...fb],[-1,...rb]]){const E=limb(o,M,r,{at:[s*3.5,hip,0],rot:[a,0,s*.03],bend:b,l1:k.thigh,l2:k.shin,w0:k.legW+.8,w1:k.calfW,gather:k.ankleW,c:cream,c2:creamD}),q=V().setFromMatrixPosition(E),loc=q.applyMatrix4(M.clone().invert());
    solid(o,mul(M,T(loc.x,loc.y,loc.z),R(s<0?P.heel:0,s*.1,0),T(0,-2.4,1.1)),r,{y0:0,y1:3,hw:()=>k.footW,hd:()=>k.footL,p:3.4,res:1,color:()=>shoe,cut:(x,y,z)=>y>2&&z>1.2});}
  const B=mul(M,T(0,hip-1,0),R(P.lean,0,0)),t=k.torso;
  // daura: fitted chest, soft skirt over the hips; waistcoat open at the front
  const wd=y=>y<6?lerp(k.waistW/2+3.4,k.waistW/2+.2,Math.pow(clamp((y+9)/15),.8)):lerp(k.waistW/2+.4,k.chestW/2+.3,clamp((y-5)/11))*(y>t-2.5?lerp(1,.72,(y-t+2.5)/2.5):1),dd=y=>wd(y)*(k.chestD/k.chestW)*(y<5?1.15:1.05);
  solid(o,B,r,{y0:-9,y1:t,hw:wd,hd:dd,p:3.6,res:1,seam:.16,amt:.045,color:(x,y,z)=>{const open=1.2+Math.max(0,y-9)*.2,front=z>0&&Math.abs(x)<open;if(y<-8)return creamD;if(y<3.5)return Math.abs(x-1.5)<.6&&z>0&&y>-6?creamD:cream;if(front)return cream;if(z>0&&Math.abs(x)<open+1)return vest2;return y<4.4?vest2:vest;}});
  const fz=y=>dd(y)+.12;for(let i=0;i<3;i++)plate(o,B,i%2?.35:-.35,6+i*4,fz(6+i*4),.9,.35,.35,col('#a89574'));
  for(const s of[-1,1]){for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]])plate(o,B,s*5+a*.95,14+b*.95,fz(14)+.02,.88,.88,.5,col('#fbe9c6'),.03);plate(o,B,s*5,14,fz(14)+.06,.75,.75,.5,col('#c96f3a'));}
  const a={l1:k.upperArm,l2:k.foreArm,w0:k.armW,w1:k.wristW,c:cream,c2:creamD},sx=k.chestW/2+1.2,sy=t-3.2;
  hand(o,mul(limb(o,B,r,{...a,at:[sx,sy,0],rot:[P.reach,.05,.12],bend:P.reachBend}),R(.25,-1.2,0)),k.hand,skin,.12,1);
  hand(o,limb(o,B,r,{...a,at:[-sx,sy,0],rot:[P.back,0,-.10],bend:P.backBend}),k.hand,skin,.35,1);
  solid(o,B,r,{y0:t-1,y1:t+k.neck+1,hw:()=>k.neckW/2,hd:()=>k.neckW/2,p:3,res:2,color:()=>mix(skin,col('#5a2c18'),.18),seam:.03,amt:.02});plate(o,B,0,t-.1,.2,7,1.2,6.4,creamD);
  const H=mul(B,T(0,t+k.neck,.9),R(P.headUp,headYaw,.03),K(k.headScale));boyHead(o,H,k,r,skin,hair);return{M,B,H};}
export function alongCurve(pts,n){const c=new THREE.CatmullRomCurve3(pts.map(a=>V(...a))),o=[];for(let i=0;i<n;i++){const t=(i+.5)/n;o.push({p:c.getPointAt(t),d:c.getTangentAt(t),t,len:c.getLength()/n});}return o;}
export function ribbon(o,pts,n,w,r,c='#e0182a',twist=.95){for(const k of alongCurve(pts,n)){const x=k.d,z=V(0,0,1).addScaledVector(x,-x.z).normalize(),y=V().crossVectors(z,x);const M=new THREE.Matrix4().makeBasis(x,y,z),q=new THREE.Quaternion().setFromRotationMatrix(M);q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),Math.sin(k.t*6.5+.4)*twist*k.t**.4));o.push(k.p.x,k.p.y,k.p.z,k.len*1.06,w*(1-.68*k.t),w*.12,vary(col(c),r,.08),q,undefined,.1,.06);}}
export function braid(o,pts,n,w,r){const h=[col('#17100f'),col('#2c1c19'),col('#0f0a0b')];for(const[i,k]of alongCurve(pts,n).entries()){const W=w*(1-.42*k.t),q=new THREE.Quaternion().setFromUnitVectors(V(0,-1,0),k.d);for(const s of[-1,1]){const off=V(s*W*.27,s*k.len*.25,0).applyQuaternion(q),q2=q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),s*.5));o.push(k.p.x+off.x,k.p.y+off.y,k.p.z+off.z,W*.62,k.len*1.25,W*.7,vary(h[(i+(s>0))%3],r,.2),q2,undefined,.25);}
    if(i===n-2||i===n-3)o.push(k.p.x,k.p.y,k.p.z,W*1.15,k.len*.9,W*.95,col('#e0182a'),q,undefined,.1,.05);}}
// ou/oh: separate lists for upper body and head, drawn in their own local space, for the moving rig.
export function girl(o,{p,yaw=-.5,headYaw=0,v=.046,r,rig={},ou=null,oh=null}){const k={...RIG,headScale:1.15,headW:11.3,chestW:13.2,waistW:9.4,torso:19,armW:5,wristW:4.7,hand:4.1,neckW:4.6,...rig},M=root(p,yaw,v),skin=col('#bd8a6c'),red=col('#a80f1c'),redD=col('#7d0a18'),redL=col('#c4182a'),hair=col('#17100f'),hair2=col('#2c1d1a'),trim=col('#ecd9b0'),sash=col('#857380'),sashD=col('#6f5f6c'),W0=29.5;
  for(const s of[-1,1])solid(o,mul(M,T(s*2.6,0,1.6)),r,{y0:0,y1:2,hw:()=>2.2,hd:()=>3.4,p:3,res:1,color:()=>col('#5a3322')});
  const f=y=>Math.pow(clamp((W0-y)/(W0-1)),.8);
  solid(o,M,r,{y0:1,y1:W0+1,hw:y=>lerp(k.waistW/2+.4,12.2,f(y)),hd:y=>lerp(4,10.6,f(y)),p:2.5,res:1,seam:.14,ak:.13,cx:y=>-2*Math.pow(f(y),2),amt:.04,cut:(x,y,z)=>{const F=f(y),a=Math.atan2(z/lerp(4,10.6,F),x/lerp(k.waistW/2+.4,12.2,F)),q=Math.hypot(x/lerp(k.waistW/2+.4,12.2,F),z/lerp(4,10.6,F));return F>.25&&y>5&&Math.sin(a*9+.6)<-.35&&q>1-1.25/lerp(5,12,F);},color:(x,y,z,W,D)=>{if(y>2&&y<4)return trim;const a=Math.atan2(z/D,x/W);return Math.sin(a*9+.6)<-.35?redD:Math.sin(a*9+.6)>.75?redL:red;}});
  const o0=o;if(ou)o=ou;const B=ou?new THREE.Matrix4():mul(M,T(0,W0,0)),t=k.torso,wd=y=>y<9?lerp(k.waistW/2+.2,k.chestW/2,y/9):k.chestW/2*(y>t-2.4?lerp(1,.68,(y-t+2.4)/2.4):1);
  solid(o,B,r,{y0:0,y1:t,hw:wd,hd:y=>wd(y)*.62+(y>7&&y<14?.5:0),p:3.2,res:1,seam:.14,amt:.04,color:(x,y,z)=>{if(y<5)return (Math.floor(y)&1)?sashD:sash;if(z>0&&y>t-4.2&&Math.abs(x)<(y-t+4.2)*.7)return skin;return redL;}});
  for(let j=0;j<7;j++)plate(o,B,4.6+j*.12,2.4-j*1.5,4.2+j*.42,2.7,1.6,.9,j%2?sash:sashD);
  for(let i=-3;i<=3;i++)plate(o,B,i*.8,t-3.6+Math.abs(i)*.72,4.45,.65,.65,.5,col(i?'#2f6b4f':'#e0a93a'),i?0:.05);
  const a={l1:k.upperArm-1,l2:k.foreArm-1.5,w0:k.armW,w1:k.wristW,c:redL,c2:trim},sx=k.chestW/2+.8;
  for(const s of[-1,1]){const E=limb(o,B,r,{...a,at:[s*sx,t-3,0],rot:[-.18,-s*.50,s*.10],bend:-1.02,gather:3.6});plate(o,E,0,.1,0,4,.6,4,col('#c98a2b'));hand(o,E,k.hand,skin,.2,-s);}
  solid(o,B,r,{y0:t-1,y1:t+k.neck+1,hw:()=>k.neckW/2,hd:()=>k.neckW/2,p:3,res:2,color:()=>mix(skin,col('#6a3018'),.15),seam:.03,amt:.02});
  const oB=o;if(oh)o=oh;const H=oh?new THREE.Matrix4():mul(B,T(0,t+k.neck,.5),R(-.04,headYaw,-.05),K(k.headScale));skull(o,H,k,r,skin);
  // hair: a parted cap hugging the skull, fuller at the crown, gathered at the nape
  const top=k.headH+1.3,hw=k.headW/2+.75,hd=k.headD/2+.75,cap=y=>y>k.headH-3?Math.sqrt(1-Math.pow((y-k.headH+3)/4.7,2)*.34):1;
  solid(o,H,r,{y0:.8,y1:top,hw:y=>hw*cap(y)*(y<4?lerp(.86,1,(y-.8)/3.2):1),hd:y=>hd*cap(y),p:6,res:2,amt:.10,seam:.1,color:(x,y,z)=>Math.sin(x*4+z*1.4)>.72?hair2:hair,cut:(x,y,z)=>{const line=k.headH-1.0-Math.pow(Math.abs(x)/hw,2.2)*4.6;return z>-.6&&y<line||z>-2.6&&y<4.4||false;}});
  solid(o,mul(H,T(-1.5,2.2,-k.headD/2-.6)),r,{y0:-2,y1:2.4,hw:()=>2.5,hd:()=>1.8,p:2.4,res:1.5,color:()=>hair});
  face(o,H,k,{skin,look:[-1,-.15],brow:.10,mouth:'soft',lash:true,hair,part:oh?'nose':null});plate(o,H,0,k.headH*.70,k.headD/2+.1,.62,.7,.3,col('#c4122a'),.05);
  for(const s of[-1,1])plate(o,H,s*(k.headW/2+.75),3.1,.2,.5,1.1,.6,col('#e6ad3c'),.06);
  for(let i=0;i<44;i++){const q=r()*4.4,b=(r()-.5)*5.4;plate(oB,B,4.2+q,t+.1-q*.5+r()*.3,b,.55,.55,.55,col(r()<.5?'#ffd21f':'#ffbe0a'),.12);}
  const at=(x,y,z)=>V(x,y,z).applyMatrix4(H).toArray();
  return{M,B,H,k,W0,hang:[at(-2,2.5,-6),at(-6.6,-1,-6),at(-10,-7,-4),at(-11.4,-13.5,-1.5),at(-12.2,-19,.2),at(-14,-23,1.4)]};}
export function bee(o,{p,yaw=0,pitch=0,s=.045,r,glint=0,flap=.75}){bee.last={p:[...p],s,yaw,L:o};const M=mul(T(...p),R(pitch,yaw,0),new THREE.Matrix4().makeScale(s,s,s)),g=new Grid();for(let z=-6;z<6;z++){const R0=[1.6,2.6,3.3,3.6,3.6,3.3,2.4,3.0,3.1,2.6,2.8,2.3][z+6];for(let x=-4;x<4;x++)for(let y=-4;y<4;y++)if((x+.5)**2+(y+.5)**2<R0*R0)g.set(x,y,z,z>2?col('#2a1a12'):z===1||z===2||z===0?col('#e08a1c'):((z+8)%3===0?col('#24150f'):col('#f0991e')),.15,z<3?.04:0);}g.emit(o,M,r,.08);
  for(const x of[-1,1]){plate(o,M,x*1.9,.8,5.6,1.3,1.8,1.2,col('#0c0808'));plate(o,M,x*2.1,1.3,6.2,.5,.5,.4,[1,1,1],.2);plate(o,mul(M,T(x*1,2,5.6),R(.8,x*.2,0)),0,1.2,0,.35,2.6,.35,col('#1c1210'));
    const W=mul(M,T(x*1.2,3.2,.6),R(0,x*-.35,x*flap));const rows=[[1,4],[0,7],[0,9],[1,9],[3,8]];rows.forEach(([a,b],j)=>{for(let i=a;i<=b;i++)plate(o,W,x*(i+.6),0,j-2.6,1,.3,1,col(j%2===i%2?'#eaf4ff':'#d2e6fa'),.075);});}
  if(glint)for(const[a,b,k]of[[0,0,2],[2,0,1],[-2,0,1],[0,2,1],[0,-2,1],[3.2,0,.5],[-3.2,0,.5],[0,3.2,.5],[0,-3.2,.5]])o.push(p[0]+s*(3+a),p[1]+s*(6+b),p[2]+s*7,s*k,s*k,s*k,col("#fff0cc"),undefined,undefined,0,glint);return M;}

export{V,T,R,K,mul,plate,solid,taper,hand,face,skull};
