import {clamp,lerp,smooth,noise} from './util.js';
import {TOP,STEP,C,R,LIP} from './slope.js';
import {track} from './faces.js';
// SEQUENCE 1, frames 762-1070 (cut time 25.40-35.70 s): the whole timing, acting and camera in one place.
// Every function takes a frame number (fractions allowed) and depends on nothing else.
export const F0=762,F1=1070,FPS=30;
export const CUE={ghumti:763,skid:805,stop:820,phedi:820,jharera:853,slip:856,hit:871,land:920,see:948,aa:953,step:988,arrive:1021};
export const V0=3.36/72.5;                       // his scale: world units per rig unit
const sst=x=>{x=clamp(x);return x*x*x*(x*(6*x-15)+10);},ease=(a,b,f)=>sst((f-a)/(b-a)),bump=(a,b,f)=>f<=a||f>=b?0:Math.sin(Math.PI*(f-a)/(b-a));
// key([[frame,value],...]): smooth curve through the keys that never overshoots them
export function key(K){const n=K.length,d=[],m=[];for(let i=0;i+1<n;i++)d.push((K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]));for(let i=0;i<n;i++)m.push(i===0||i===n-1?0:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return f=>{if(f<=K[0][0])return K[0][1];if(f>=K[n-1][0])return K[n-1][1];let i=0;while(f>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],t=(f-K[i][0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*K[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*K[i+1][1]+(t3-t2)*h*m[i+1];};}
const blink=(f,L)=>{let b=0;for(const a of L){const x=f-a;b=Math.max(b,x<0||x>7?0:x<2?x/2:x<3.5?1:1-(x-3.5)/3.5);}return clamp(b);};

// ---------------------------------------------------------------- the ground he covers
const VR=.22,ARC=R*Math.PI/2,DEC=15;
// before the bend he stands, then gathers speed (used by the draft of the scene before this one); from 716 on the speed is constant
export const GO=[692,716],go=f=>sst((f-692)/12);
const dist=f=>{if(f<716){const k=clamp((f-692)/24);return VR*(716-F0)-VR*24*(.5-(k*k*k-k*k*k*k/2));}const u=f-F0,a=CUE.skid-F0;if(u<a)return VR*u;const q=Math.min(DEC,u-a);return VR*a+VR*(q-q*q/(2*DEC));};
export function run(f){const s=dist(f);if(s<ARC){const a=-2.356+s/R;return{x:C[0]+Math.sin(a)*R,z:C[2]-Math.cos(a)*R,h:Math.PI/2-a};}const q=s-ARC,k=Math.SQRT1_2;return{x:C[0]-R*k+q*k,z:C[2]-R*k-q*k,h:2.356};}
export const LIPPOS=run(840);
// contacts of the fall: frame, x, z, terrace, first guess of the hip height there (setContact() corrects it to a true touch).
// slip: he sits down on the lip. 871, 879: two bumps, seated. 886-904: one tumble. 904-926: one slide. Frames follow the turns of his melody.
export const HITS=[[863,-9.15,-6.95,0,.3],[871,-9.3,-8.75,1,.3],[879,-8.8,-10.85,2,.3],[886,-8.3,-12.7,3,.5],[895,-7.9,-14.6,4,1.3],[904,-7.4,-16.5,5,.3],[912,-6.6,-18.6,6,.3]];
export function makeSeq(info){
  const B=[info.boy[0],Math.round(info.boy[1]/.14)*.14,info.boy[2]],yB=1.12,loc=(x,z)=>[B[0]+V0*(x*Math.cos(yB)+z*Math.sin(yB)),B[2]+V0*(-x*Math.sin(yB)+z*Math.cos(yB))];
  const rot=(p,h,x,z)=>[p[0]+V0*(x*Math.cos(h)+z*Math.sin(h)),p[1]+V0*(-x*Math.sin(h)+z*Math.cos(h))],yK=2.3;
  const LAND=[-5.0,B[1]+.3,-20.35],SIT=[-4.45,B[1]+.3,-21.05],hipF=30.99,KN=[-4.42,-21.10],MID=rot(KN,yK,-1,7);
  const hits=HITS.map(h=>({f:h[0],x:h[1],z:h[2],y:TOP-STEP*h[3]+h[4],g:TOP-STEP*h[3]})).concat([{f:CUE.land,x:LAND[0],z:LAND[2],y:LAND[1],g:B[1]}]);
  // ---- hips
  const runHip=f=>{const g=(f-757)/9.5;return 28.3-1.15*Math.cos(2*Math.PI*(g-.36));};
  const lipHip=key([[803,27.6],[812,23.5],[818,24.5],[826,29.4],[834,29.9],[838,28.8],[844,30],[852,29.2]]);
  const edge={x:LIPPOS.x,z:LIPPOS.z},T=hits[0].f;
  let pelY;const mkY=()=>{pelY=key([[930,SIT[1]],[937,B[1]+V0*12],[945,B[1]+V0*19.3],[963,B[1]+V0*19.4],[972,B[1]+V0*25],[983,B[1]+V0*30.4],[990,B[1]+V0*31],[1001,B[1]+V0*30.2],[1013,B[1]+V0*hipF]]);};mkY();
  const pelX=key([[930,SIT[0]],[944,KN[0]],[962,KN[0]],[983,MID[0]],[988,MID[0]],[1012,B[0]]]),pelZ=key([[930,SIT[2]],[944,KN[1]],[962,KN[1]],[983,MID[1]],[988,MID[1]],[1012,B[2]]]);
  // contact: found once from the real body and the real ground (film.js). up lifts, fwd pushes away from the riser behind him
  let fix=null;const setContact=(i,dy)=>{hits[i].y+=dy;},setFix=t=>{fix=t;};
  function hips0(f){if(f<T){const p=run(f),w=smooth(801,807,f),u=clamp((f-854)/(T-854)),q=u*u,h=TOP+V0*lerp(lerp(30.7,runHip(f),go(f)),lipHip(f),w);return[lerp(p.x,hits[0].x,q),lerp(h,hits[0].y,q*(1.6-.6*q)),lerp(p.z,hits[0].z,q)];}
    if(f<CUE.land){let a=hits[0],b=hits[1];for(let i=0;i+1<hits.length;i++)if(f>=hits[i].f){a=hits[i];b=hits[i+1];}
      const t=(f-a.f)/(b.f-a.f),D=a.y-b.y,up=Math.max(a.f===T?.12:a.f===886?.35:.3,.05-D),q=Math.sqrt(up),r=Math.sqrt(up+D),g=(q+r)**2,v=2*q*(q+r);return[lerp(a.x,b.x,t),a.y+v*t-g*t*t,lerp(a.z,b.z,t)];}
    if(f<930){const e=1-Math.pow(1-(f-CUE.land)/10,2.2),L=hits[hits.length-1];return[lerp(L.x,SIT[0],e),lerp(L.y,SIT[1],e),lerp(L.z,SIT[2],e)];}
    return[pelX(f),pelY(f),pelZ(f)];}
  const setSit=y=>{SIT[1]=y;mkY();};
  function hips(f){const p=hips0(f);if(fix&&f>fix.f0&&f<fix.f1){const u=f-fix.f0,i=Math.floor(u),t=u-i;p[1]+=lerp(fix.up[i],fix.up[i+1],t);p[2]-=lerp(fix.fwd[i],fix.fwd[i+1],t);}return p;}
  // ---- feet: planted feet are fixed world points, so nothing slides except the skid
  const falls=[[757,0],[766.5,1],[776,0],[785.5,1],[795,0]].map(([t,i])=>{const p=run(t+2.9),s=i?-1:1;return{i,a:t,b:t+6.2,h:p.h,at:()=>[p.x+Math.cos(p.h)*s*.13,p.z-Math.sin(p.h)*s*.13]};});
  const skid=(i,a,fw)=>{const s=i?-1:1;return{i,a,b:900,skid:true,at:f=>{const p=run(f),h=lerp(p.h,2.0,ease(806,819,f));return[p.x+Math.cos(h)*s*.2+Math.sin(h)*fw,p.z-Math.sin(h)*s*.2+Math.cos(h)*fw];}};};
  falls.push(skid(1,804.5,.30),skid(0,809.5,.06));{const early=[];for(let t=747.5;t>=700;t-=9.5){const i=Math.round((t-757)/9.5)&1,p=run(t+2.9),s=i?-1:1;early.unshift({i,a:t,b:t+6.2,h:p.h,at:()=>[p.x+Math.cos(p.h)*s*.13,p.z-Math.sin(p.h)*s*.13]});}
    // standing still, one foot after the other sets off
    const p0=run(690);for(const[i,b]of[[0,693.5],[1,701.5]]){const s=i?-1:1;early.unshift({i,a:0,b,stand:true,h:p0.h,at:()=>[p0.x+Math.cos(p0.h)*s*.16,p0.z-Math.sin(p0.h)*s*.16]});}falls.unshift(...early);}
  const ankle=(x,z,g,yaw,p,lift=0)=>{const c=Math.cos(p),s=Math.sin(p),y=(p>=0?2.4*c+4.1*s:2.4*c-3.2*s)+lift,q=p>=0?4.1+2.4*s-4.1*c:-3.2+2.4*s+3.2*c;return[x+V0*q*Math.sin(yaw),g+V0*y,z+V0*q*Math.cos(yaw)];};
  const fin=[{x:4.36,z:4.94},{x:-4.36,z:-17.6}],kneeFoot=rot(KN,yK,4.6,12.6);
  function foot(i,f){const s=i?-1:1;if(f<900){const L=falls.filter(e=>e.i===i);let a=null,b=null;for(const e of L){if(f>=e.a)a=e;else if(!b)b=e;}
      if(a&&f<=a.b||!b){const p=a.at(f),u=(f-a.a)/(a.b-a.a),h=a.skid?lerp(2.356,2.0+s*.14,ease(806,819,f)):a.h,pt=a.stand?.9*Math.pow(clamp((f-a.b+4)/4),1.5):a.skid?-.38*(1-ease(812,821,f)):u<.2?lerp(-.22,0,u/.2):.95*Math.pow(clamp((u-.5)/.5),1.5);return{at:ankle(p[0],p[1],TOP,h,pt),yaw:h,p:pt};}
      const A=a||L[0],u=clamp((f-A.b)/(b.a-A.b)),p=A.at(A.b),q=b.at(b.a),e=u*u*(3-2*u),h=lerp(A.h,b.skid?2.356:b.h,e),pt=u<.45?lerp(.95,1.35,u/.45):lerp(1.35,-.3,smooth(.45,1,u));return{at:ankle(lerp(p[0],q[0],e),lerp(p[1],q[1],e),TOP,h,pt,9.5*Math.sin(Math.PI*Math.pow(u,.8))),yaw:h,p:pt};}
    // left foot: planted in front of the knee, then one step to its last place. right foot: comes under him as he rises, then its heel lifts
    const w=loc(fin[i].x,fin[i].z);if(i){const yw=lerp(1.75,yB-.1,ease(978,1004,f)),pt=.6*ease(CUE.step+7,1013,f);return{at:ankle(w[0],w[1],B[1],yw,pt,1.6*ease(CUE.step+7,1013,f)),yaw:yw,p:pt};}
    const e=ease(CUE.step,1008,f),yw=lerp(yK+.1,yB+.1,e),pt=.35*bump(CUE.step-1,998,f)-.25*bump(998,1010,f);return{at:ankle(lerp(kneeFoot[0],w[0],e),lerp(kneeFoot[1],w[1],e),B[1],yw,pt,3.6*bump(CUE.step,1008,f)),yaw:yw,p:pt};}
  // ---- body channels
  const ch=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,key(v)]));
  const TAU=2*Math.PI,A=ch({
    yaw:[[806,2.36],[818,2.0],[830,1.70],[852,1.62],[863,1.85],[871,2.35],[879,2.7],[886,2.85],[904,2.7],[912,2.55],[920,2.45],[934,2.4],[948,yK],[963,yK],[983,1.85],[1006,1.12]],
    pitch:[[853,0],[858,-.12],[863,-.32],[871,-.28],[879,-.22],[885,.25],[895,3.25],[904,TAU-.26],[912,TAU-.30],[920,TAU-.24],[926,TAU-.06],[934,TAU]],
    lean:[[762,.30],[803,.26],[809,-.32],[816,-.08],[823,.12],[831,.02],[842,.12],[850,.06],[856,.30],[863,.34],[871,.42],[879,.40],[886,.85],[896,.85],[904,.50],[912,.36],[916,.32],[920.5,.36],[925,.10],[934,.16],[941,.16],[949,.0],[960,.0],[967,.10],[974,.26],[985,.05],[990,.03],[1000,.24],[1014,.21]],
    side:[[762,-.16],[798,-.14],[808,.06],[820,.08],[832,.15],[850,.17],[857,-.10],[863,0],[871,.12],[879,-.12],[886,0],[912,.08],[920,-.08],[927,.08],[936,.16],[950,.10],[962,.06],[974,0]],
    hp:[[762,-.12],[803,-.10],[809,.12],[817,.26],[826,.12],[834,.02],[838,.24],[843,-.02],[850,.10],[857,-.22],[871,-.20],[880,.1],[888,.6],[898,.6],[905,-.24],[912,-.20],[917,-.15],[921,.0],[925,-.04],[934,.0],[941,.05],[945,.24],[950,-.20],[963,-.20],[974,-.20],[990,-.18],[1014,-.50]],
    hy:[[762,-.45],[776,-.60],[790,-.42],[803,-.15],[811,.18],[822,-.12],[834,-.42],[844,-.30],[852,-.38],[858,-.35],[871,-.50],[882,-.15],[886,0],[897,0],[904,-.45],[912,-.35],[920,-.05],[926,.22],[932,-.16],[936,.05],[938,.34],[940.5,-.34],[943,.24],[946,.05],[962,.02],[975,.18],[988,.30],[1003,.28],[1024,.10]],
    hr:[[762,.10],[803,.08],[812,-.08],[822,.04],[834,.10],[852,.06],[871,.16],[879,-.16],[890,0],[920,-.12],[927,.20],[934,-.06],[944,.04],[960,-.05],[985,.03]],
    lx:[[762,-.2],[803,0],[812,.9],[828,1],[838,.55],[846,1],[854,.6],[860,-.3],[880,0],[912,0],[925,-.3],[932,.2],[944,0],[950,-.1],[980,.4],[1010,1]],ly:[[762,.1],[808,-1],[850,-1],[857,.6],[871,.3],[886,0],[912,.4],[925,.1],[944,-.4],[950,.35],[985,.5],[1010,1]],
    ty:[[806,0],[812,.35],[820,0],[862,0],[866,.9],[871,0],[875,.9],[879,.1],[890,0],[904,0],[908,.7],[912,.1],[916,.7],[920,0]],tz:[[803,0],[812,.7],[830,.2],[860,.2],[871,-.5],[912,-.4],[922,.5],[940,.3],[950,0]],
    trx:[[762,-.05],[803,-.02],[811,.16],[827,.10],[835,.02],[860,.02],[880,-.10],[905,-.06],[921,.12],[938,.08],[950,0]],trz:[[762,-.12],[800,-.10],[812,-.05],[830,0],[862,0],[884,.10],[905,-.10],[921,.14],[938,.12],[946,0]],
    hemx:[[803,0],[811,-.30],[820,.10],[828,0],[856,0],[863,-.35],[920,-.35],[930,-.30],[944,0]],hemS:[[854,1],[863,.52],[930,.52],[945,.8],[963,.82],[980,1]],gh:[[930,0],[937,1],[957,1],[967,0]]});
  // arms: a = his left (rot x: minus = forwards and up; z out; bend), b = his right
  const L=ch({x:[[803,-.2],[809,-1.2],[818,-.8],[830,-.30],[850,-.25],[856,-1.3],[863,-2.6],[871,-2.2],[876,-2.7],[881,-2.3],[886,-1.2],[897,-1.2],[904,-2.3],[912,-2.0],[920,-.75],[930,-.65],[945,-.85],[962,-.80],[974,-.25],[990,-.08],[1003,-.35],[1024,-1.05]],z:[[803,.2],[809,1.1],[820,.9],[832,.55],[850,.50],[858,.9],[871,.55],[886,.12],[897,.12],[904,.65],[912,.7],[920,.5],[932,.22],[962,.14],[990,.10],[1024,.12]],b:[[803,-1.3],[810,-.5],[820,-.5],[832,-.55],[850,-.55],[860,-.3],[879,-.4],[886,-1.8],[897,-1.8],[904,-.4],[920,-.5],[930,-.45],[945,-.75],[962,-.8],[976,-.25],[996,-.2],[1008,-.7],[1024,-.95]]});
  const Rr=ch({x:[[798,-.3],[808,-1.0],[818,-.6],[830,-.15],[850,-.10],[856,-1.1],[863,-2.3],[871,-2.6],[876,-2.2],[881,-2.6],[886,-1.2],[897,-1.2],[904,-2.0],[912,-2.4],[920,-.55],[930,-.3],[960,-.2],[974,.05],[990,.08],[1003,.28],[1014,.46]],z:[[803,-.3],[810,-1.0],[822,-.8],[834,-.45],[850,-.42],[858,-.9],[871,-.6],[886,-.12],[897,-.12],[904,-.7],[912,-.6],[920,-.5],[932,-.3],[960,-.15],[1014,-.10]],b:[[803,-1.2],[810,-.6],[822,-.6],[834,-.4],[850,-.4],[860,-.4],[879,-.3],[886,-1.8],[897,-1.8],[904,-.5],[920,-.4],[930,-.4],[960,-.4],[976,-.2],[998,-.3],[1014,-.80]]});
  const Lg=ch({lx:[[853,-.1],[858,-.8],[863,-1.7],[871,-1.42],[879,-1.25],[886,-2.0],[897,-2.0],[904,-1.30],[912,-1.42],[920,-1.42],[930,-1.38],[940,-1.6]],lb:[[853,.2],[863,1.25],[868,1.1],[873,.2],[879,.45],[886,2.1],[897,2.1],[904,.3],[912,.2],[920,.25],[930,.55],[940,1.3]],rx:[[853,-.1],[858,-.6],[863,-1.55],[871,-1.25],[879,-1.42],[886,-2.0],[897,-2.0],[904,-1.42],[912,-1.25],[920,-1.30],[930,-1.25],[937,-.7],[945,.05]],rb:[[853,.2],[863,1.5],[868,1.2],[873,.4],[879,.2],[886,2.1],[897,2.1],[904,.2],[912,.45],[920,.40],[930,1.0],[937,1.95],[945,1.56]],fp:[[930,-.1],[944,1.0],[966,.35],[976,0]]});
  const wR=key([[854.5,1],[859,0],[964,0],[976,1]]),wL=key([[855.5,1],[860,0],[932,0],[942,1]]);
  // ---- his face: one readable thought at a time
  const FACE=track([[762,'eager'],[784,'pant',4],[791,'eager',4],[804,'whoa',4],[818,'scared',5],[835,'gulp',4],[844,'scared',5],[855,'oh',4],[882,'squeeze',4],[902,'oh',4],[917,'squeeze',4],[925,'dazed',6],[937,'squeeze',3],[943,'soft',4],[CUE.see-1,'wonder',4],[958,'dawn',7],[967,'smile',9],[1004,'grin',10]]);
  // petals that stay on him after the landing: x, y, z in head space, size, turn, frame it falls off
  const PET=[[.3,4.45,6.95,1,.5,941],[-3.7,3.0,6.05,.9,-.4,939],[3.2,7.6,6.1,.85,.9,938.5],[-1.5,10.6,6.9,1,.2,942],[4.2,1.5,5.9,.8,-.7,940]];
  const groundHand=rot(KN,yK,-12.5,3.5);
  function boy(f){const g=(f-757)/19,ph=TAU*g,rn=(1-ease(800,807,f))*go(f),br=Math.sin((f-950)/30*TAU*.28)*smooth(975,990,f),wob=Math.sin(f*1.1)*smooth(858,864,f)*(1-smooth(880,886,f))+Math.sin(f*1.1)*smooth(903,907,f)*(1-smooth(912,920,f)),shiver=.014*Math.sin(f*2.3)*smooth(822,828,f)*(1-smooth(848,853,f));
    const l={rot:[lerp(L.x(f)+.18*wob,.05+.85*Math.cos(ph),rn),lerp(.05,0,rn),lerp(L.z(f),.18,rn)],bend:lerp(L.b(f),-1.45-.25*Math.cos(ph),rn),h:[.25*smooth(1000,1024,f),-1.2*smooth(1000,1024,f),0]};
    const gh=A.gh(f),rr={rot:[lerp(Rr.x(f)-.18*wob,.05-.85*Math.cos(ph),rn),0,lerp(Rr.z(f),-.18,rn)],bend:lerp(Rr.b(f),-1.45+.25*Math.cos(ph),rn),ik:[groundHand[0],B[1]+V0*5.0,groundHand[1]],world:true,pole:[-1,.2,-.5],w:gh,h:[-.9*gh,0,0]};
    const stuck=f<919?[]:PET.filter(p=>f<p[5]+3).map(p=>[p[0],p[1]-Math.max(0,f-p[5])*.5,p[2]+Math.max(0,f-p[5])*.5,p[3]*smooth(919,921,f)*(1-smooth(p[5]+1,p[5]+3,f)),p[4]]);
    return{pel:hips(f),yaw:f<806?run(f).h:A.yaw(f),pitch:A.pitch(f)%TAU,roll:0,lean:A.lean(f)+.012*br+.04*rn*Math.sin(2*ph),twist:.16*rn*Math.cos(ph),side:A.side(f)+shiver,head:[A.hp(f)-.03*rn*Math.sin(2*ph)-.01*br,A.hy(f)-.06*rn*Math.cos(ph),A.hr(f)+shiver],look:[A.lx(f),A.ly(f)],blink:blink(f,[772,830,929,934.5,979,1012,1041]),face:FACE(f),stuck,bold:f>700&&f<806||f>=979,
      topi:[0,A.ty(f)+rn*.35*Math.max(0,Math.sin(2*ph)),A.tz(f),A.trx(f),0,A.trz(f)],hem:[A.hemx(f)+rn*.16*Math.sin(2*ph+.8)+.02*br,0,rn*.08*Math.cos(ph+.6)],hemS:A.hemS(f),
      arms:[l,rr],legs:[{rot:[Lg.lx(f)+.12*wob,0,.10],bend:Lg.lb(f),fp:-.1,foot:foot(0,f),w:wL(f)},{rot:[Lg.rx(f)-.12*wob,0,-.10],bend:Lg.rb(f),fp:Lg.fp(f),foot:foot(1,f),w:wR(f)}]};}
  // ---- the girl: looking down the valley, then her eyes, then her head find him; a slow blink, a small smile, a slight lean. No wave.
  const G=ch({hy:[[949,.60],[980,.58],[986,.62],[999,-.26],[1007,-.36],[1018,-.32]],hp:[[949,.10],[980,.10],[988,.12],[1001,.02],[1012,.05],[1040,.07]],lx:[[949,.5],[975,.4],[982,-1],[1100,-1]],lean:[[1000,0],[1022,.045],[1070,.055]],tilt:[[1004,0],[1026,-.09],[1070,-.10]]});
  const GF=track([[949,'neutral'],[983,'wonder',6],[1005,'soft',8],[1027,'smile',10]]),slow=f=>{const x=f-1012;return x<0||x>17?0:x<5?smooth(0,5,x):x<9?1:1-smooth(9,17,x);};
  const girl=f=>({headYaw:G.hy(f)+.015*Math.sin(f*.05)*smooth(1020,1040,f),headPitch:G.hp(f),lean:G.lean(f),tilt:G.tilt(f),face:GF(f),look:[G.lx(f),-.3],blink:Math.max(slow(f),blink(f,[965,1052])),breath:.004*Math.sin(f*.06),swing:f*.055+1.2*bump(984,1010,f)});
  // ---- the bee: inside of the bend, from one side of the lens to the other; later it hovers over the valley
  const D=info.beeHome,bk=[[762,3.0,2.5,-2.3],[775,2.0,2.7,-1.75],[790,2.3,2.3,-1.0],[800,2.6,3.4,-.45],[812,4.6,4.3,.12],[822,6.4,4.4,.50],[838,7.3,4.7,.42],[856,7.6,4.6,.20]],bR=key(bk.map(k=>[k[0],k[1]])),bY=key(bk.map(k=>[k[0],k[2]])),bA=key(bk.map(k=>[k[0],k[3]]));
  const bx=key([[905,-6.2],[925,-5.5],[942,-5.6],[950,-6.0],[962,-6.3],[984,-3.8],[1010,D[0]]]),by=key([[905,-3.6],[925,-5.7],[942,-5.75],[950,-5.5],[962,-4.9],[984,-4.4],[1010,D[1]]]),bz=key([[905,-19.6],[925,-19.6],[942,-20.0],[962,-20.4],[984,-22.6],[1010,D[2]]]);
  function beePos(f){const t=f/30,w=smooth(1000,1010,f);if(f<880){const a=bA(f),r=bR(f);return[C[0]+Math.sin(a)*r+.1*Math.sin(f*.5),TOP+bY(f)+.13*Math.sin(f*.37),C[2]-Math.cos(a)*r+.1*Math.sin(f*.43)];}
    return[bx(f)+(1-w)*.12*Math.sin(f*.31),by(f)+Math.sin(t*3)*4/2058.7*18*w+(1-w)*.10*Math.sin(f*.4),bz(f)];}
  function bee(f){const a=beePos(f-1.5),b=beePos(f+1.5),w=smooth(985,1012,f),dx=b[0]-a[0],dz=b[2]-a[2],y=Math.atan2(dx,dz);let d=1.0-y;d-=TAU*Math.round(d/TAU);return{p:beePos(f),yaw:y+d*w,pitch:-.15,flap:.55+.55*Math.sin(f*2.6),glint:9*smooth(985,1012,f)};}
  // ---- camera. off = place relative to the smoothed boy; px,py = where he sits in the 1080x1920 picture
  const mid=f=>{const q=hips(f);return[q[0],q[1]+.35,q[2]];},anchor=f=>{let s=[0,0,0],w=0;for(let i=-9;i<=9;i++){const k=Math.exp(-i*i/26),q=mid(f+i);w+=k;for(let j=0;j<3;j++)s[j]+=q[j]*k;}return s.map(v=>v/w);};
  // az = direction from him to the camera (0 = behind the locked picture's side, pi = down the hill in front of him), r = distance on the ground, dy = height
  const CAM=[ // frame, az, r, dy, px, py, zoom, roll
    [756,2.12,10.4,3.6,165,1010,.57,.02],[774,1.90,9.6,3.5,410,1010,.60,.03],[790,1.62,7.9,3.4,620,1040,.68,.03],[804,1.10,5.9,3.2,450,1080,.76,.01],[819,.46,5.2,2.85,235,1110,.74,0],[848,.42,5.2,2.85,195,1110,.70,0],
    [863,.44,5.3,3.0,150,1020,.68,0],[869.5,.56,5.6,2.95,150,960,.68,0],[888,1.55,6.0,2.2,440,980,.78,0],[904,1.90,5.7,1.8,480,1010,.82,.01],[912,2.08,5.0,1.5,490,1050,.86,0],[923,2.48,4.1,1.15,510,1130,.94,0],[936,2.68,3.6,1.05,510,1200,.98,0],[947,2.72,3.4,1.05,500,1290,1.0,0],[956,2.68,3.35,1.05,490,1290,1.0,0],
    [968,1.72,3.9,1.6,340,1250,.88,.01],[978,.62,5.3,2.4,190,1260,.74,0],[988,.10,7.0,3.2,130,1300,.62,0],[1004,.12,10.0,3.8,140,1400,.72,0]];
  const ck=[1,2,3,4,5,6,7].map(i=>key(CAM.map(k=>[k[0],k[i]]))),cam=[f=>Math.sin(ck[0](f))*ck[1](f),ck[2],f=>Math.cos(ck[0](f))*ck[1](f),ck[3],ck[4],ck[5],ck[6]];
  const P22=1/Math.tan(25*Math.PI/180),HZ=.2083,AS=1080/1920;
  function aim(d,px,py,zoom){const X=(px/540-1)*AS/(P22*zoom),Y=((1-py/960)-HZ)/(P22*zoom),l=Math.hypot(...d),n=Math.sqrt(1+X*X+Y*Y),p=Math.asin(clamp(n*d[1]/l/Math.sqrt(1+Y*Y),-1,1))-Math.atan(Y);return[Math.atan2(d[0],d[2])-Math.atan2(X,Y*Math.sin(p)-Math.cos(p)),p];}
  function camera(f){const a=anchor(f),o=cam.map(k=>k(f)),p=[0,1,2].map(i=>a[i]+o[i]),z=o[5];const w=ease(982,CUE.arrive,f),q=[0,1,2].map(i=>lerp(p[i],0,w)),zz=lerp(z,1,w);let[y,x]=aim(a.map((v,i)=>v-q[i]),lerp(o[3],540-a[0]/a[2]*2058.7,w),lerp(o[4],760+a[1]/a[2]*2058.7,w),zz);y-=TAU*Math.round(y/TAU);
    const dr=ease(CUE.arrive-8,F1+30,f);return{pos:[q[0],q[1]+.05*dr,q[2]+.30*dr],yaw:lerp(y,0,w),pitch:lerp(x,0,w),roll:lerp(o[6],0,w),zoom:lerp(z,1,w),focus:lerp(Math.hypot(o[0],o[1],o[2]),24,w),lens:lerp(1.6,1,w)};}
  // ---- letters of झरेर: they stand on the lip beside him, tip over one terrace ahead of him, cross to the far side and stop upright, one terrace each
  const LET=[{x:-10.9,z:-12.75,hits:[[870],[876.5,2],[883,3]]},{x:-10.5,z:-14.6,hits:[[871],[877,2],[883.5,3],[890.5,4]]},{x:-9.9,z:-16.45,hits:[[872],[877.5,2],[884,3],[891,4],[899,5]]}];
  const word3={at:[-6.72,TOP-STEP+.06,-9.62],h:0},LETFIX=[null,null,null],lz=[[0,-10.95,-12.75],[0,-10.9,-12.6,-14.6],[0,-10.9,-12.5,-14.4,-16.45]];
  function letter(k,f,cx,h){const q=LET[k],s=[word3.at[0]+cx,word3.at[1],word3.at[2]],n=q.hits.length-1;if(f<q.hits[0][0])return{p:s,rx:0,rz:0,ry:0};
    let i=0;while(i<n&&f>=q.hits[i+1][0])i++;const pt=j=>{const u=j/n;return[lerp(s[0],q.x,u),j===0?s[1]:TOP-STEP*q.hits[j][1],j===0?s[2]:lz[k][j]];},turn=j=>-TAU*j/n,fc=u=>1.75*u,add=p=>{const F=LETFIX[k];if(F){const u=clamp(f-F.f0,0,F.up.length-1.001),a=Math.floor(u);p[1]+=lerp(F.up[a],F.up[a+1],u-a);}return p;};
    if(i===n){const u=(f-q.hits[n][0])/7,a=pt(n);return{p:add([a[0],a[1]+.10*Math.abs(Math.sin(u*Math.PI))*Math.exp(-u*1.3),a[2]]),rx:0,rz:0,ry:fc(1)};}
    const a=pt(i),b=pt(i+1),t=(f-q.hits[i][0])/(q.hits[i+1][0]-q.hits[i][0]),D=a[1]-b[1],up=.45,c=Math.sqrt(up),d=Math.sqrt(up+D);return{p:add([lerp(a[0],b[0],t),a[1]+2*c*(c+d)*t-(c+d)**2*t*t,lerp(a[2],b[2],t)]),rx:lerp(turn(i),turn(i+1),t),rz:0,ry:fc((i+t)/n)};}
  // ---- bursts of petals and soil: frame, place, petals, strength
  const bursts=[...hits.map((h,i)=>({f:h.f,p:[h.x,h.g+.15,h.z],n:[24,40,34,30,30,30,34,64][i],s:i===7?1.2:.9,soil:[22,20,18,14,14,16,18,10][i]})),{f:806,p:null,n:16,s:.5,soil:0},{f:857,p:[edge.x-.1,TOP,edge.z-.4],n:6,s:.4,soil:20},{f:938,p:[KN[0]+.15,B[1]+1.75,KN[1]-.1],n:9,s:.5,soil:0},{f:972,p:[KN[0]+.2,B[1]+1.7,KN[1]-.2],n:16,s:.45,soil:0}];
  const wind=f=>.024+.02*bump(810,860,f)+.03*bump(905,960,f);
  const shutter=f=>.55-.25*smooth(848,860,f)*(1-smooth(922,934,f)),kick=f=>2.0*smooth(812,824,f)*(1-smooth(978,1008,f))+.5*(1-smooth(800,812,f));
  return{boy,girl,bee,camera,hips,anchor,letter,word3,bursts,hits,wind,edge,LET,LETFIX,run,setContact,setFix,setSit,shutter,kick};}
