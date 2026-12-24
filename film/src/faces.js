import {lerp,clamp,smooth,col,mix} from './util.js';
import {plate} from './characters.js';
// EXPRESSIONS for the whole film. Every face is a set of numbers, so any two can be blended.
// open 0 shut, .5 half, 1 normal, 1.35 wide | iris size | raise, tilt = brows (tilt > 0 lifts the inner ends: soft or worried, never angry)
// w, o, c = mouth width, opening, corner lift | teeth, tongue | low = lower lids pushed up by a smile | blush | asym = one lid lower | spark = second eye light
const N={open:1,iris:1,raise:0,tilt:.12,w:1.8,o:0,c:.42,teeth:0,tongue:0,low:0,blush:.3,asym:0,spark:0,arch:0};
const E=o=>({...N,...o});
export const EX={
  neutral:E({}),
  soft:E({c:.55,raise:.1,blush:.45}),
  eager:E({open:1.12,raise:.45,w:2.7,o:1.25,c:.75,teeth:1,blush:.8}),
  pant:E({open:.95,raise:.35,tilt:.2,w:2.1,o:1.7,c:.3,teeth:.6,blush:.8}),
  whoa:E({open:1.3,iris:.86,raise:.7,tilt:.2,w:2.1,o:1.5,c:-.1}),
  scared:E({open:1.42,iris:.70,raise:.85,tilt:.40,w:2.4,o:.55,c:-.35,teeth:1}),
  gulp:E({open:1.36,iris:.66,raise:.8,tilt:.45,w:1.0,o:0,c:-.25}),
  oh:E({open:1.45,iris:.72,raise:.95,tilt:.25,w:1.9,o:2.5,c:0,tongue:1}),
  squeeze:E({open:0,raise:-.15,tilt:.3,w:2.6,o:.6,c:-.25,teeth:1,arch:1}),
  dazed:E({open:.52,raise:.35,tilt:.3,w:1.7,o:.55,c:-.12,asym:.32}),
  wonder:E({open:1.62,iris:1.14,raise:1.05,tilt:.16,w:1.25,o:.85,c:.1,blush:.6,spark:1}),
  dawn:E({open:1.32,iris:1.18,raise:.75,tilt:.18,w:2.2,o:.45,c:.75,teeth:.6,blush:1.2,spark:1}),
  smile:E({open:1.08,iris:1.1,raise:.4,tilt:.18,w:2.7,o:0,c:.85,low:.35,blush:1.2,spark:1}),
  grin:E({open:.95,iris:1.08,raise:.4,tilt:.15,w:3.2,o:1.0,c:1.0,teeth:1,low:.5,blush:1.3,spark:1}),
  shut:E({open:0,c:.55})};
export const blend=(a,b,t)=>{const r={};for(const k in N)r[k]=lerp(a[k],b[k],t);return r;};
// track: [[frame,name,blendFrames=5],...] -> expression at frame f; each blend STARTS on its frame.
export function track(L){return f=>{let e=EX[L[0][1]];for(const[a,n,d=5]of L){if(f<=a)continue;e=blend(e,EX[n],smooth(0,d,f-a));}return e;};}
// Draw a face in head space (rig units). look: [-1..1, -1..1], blink 0..1.
export function drawFace(o,H,k,e,{look=[0,0],blink=0,skin,hair,lash=false,irisC='#3a1d12'}){const F=k.headD/2+.05,w=k.headW,dk=col('#20120f'),ex=w*.235,ey=k.headH*.47,lip=col('#8a3a30'),deep=col('#4a1814');
  for(const s of[-1,1]){const x=s*ex,op=Math.max(0,e.open*(1-e.asym*(s>0?1:-.35)))*(1-clamp(blink)),X=Math.max(op-1,0);
    if(op<.14){const u=e.arch>.5||e.low>.3?1:-1;for(let i=-1;i<=1;i++)plate(o,H,x+i*.72,ey-.42+u*(i?-.13:.13),F+.12,.82,.34,.4,dk,0,-i*.22*u);if(lash)plate(o,H,x+s*1.25,ey-.32,F+.1,.42,.4,.4,dk);}
    else{const t=ey+(op<=1?lerp(-.62,.98,op):.98+X*1.15),b=ey-.98-X*.75+e.low*.62*Math.min(1,op),W=1.95+X*.75;plate(o,H,x,(t+b)/2,F,W,t-b,.35,col('#fbf3e8'));
      const ix=x+look[0]*(.36+X*.5),iy=ey+look[1]*(.26+X*.7),box=(cx,cy,bw,bh,z,c,em=0)=>{const T=Math.min(cy+bh/2,t),B=Math.max(cy-bh/2,b);if(T-B>.06)plate(o,H,cx,(T+B)/2,z,bw,T-B,.35,c,em);};
      box(ix,iy,1.3*e.iris,1.5*e.iris,F+.08,col(irisC));box(ix,iy+.05,.85*e.iris,1.1*e.iris,F+.12,dk);box(ix-.28,iy+.38,.48,.52,F+.17,[1,1,1],.08);if(e.spark>.3)box(ix+.32,iy-.36,.3*e.spark,.3*e.spark,F+.17,[1,1,1],.06);
      plate(o,H,x,t+.12,F+.12,W+.25,.32,.4,dk);if(lash)plate(o,H,x+s*(W/2+.22),t-.1,F+.1,.42,.4,.4,dk);}
    plate(o,H,x+s*.05,ey+2.2+e.raise*.8,F+.04,2.15,.42,.35,hair,0,-s*e.tilt);
    plate(o,H,s*w*.33,ey-2.35,F-.12+e.blush*.02,1.6+.25*e.blush,.75+.12*e.blush,.3,mix(skin,col('#d9563f'),Math.min(.5,.16+.24*e.blush)));}
  const my=ey-3.45;
  if(e.o>.22){const h=e.o,c=my-h*.18;plate(o,H,0,c,F,e.w,h*.62,.35,deep);plate(o,H,0,c,F+.01,e.w*.74,h,.35,deep);if(e.tongue>.4)plate(o,H,0,c-h*.32,F+.05,e.w*.5,h*.24,.35,col('#b8503f'));
    if(e.teeth>.3)plate(o,H,0,c+h*.5-Math.min(.34,h*.4)/2-.04,F+.05,e.w*.70,Math.min(.34,h*.4)*e.teeth,.35,col('#fff2e4'),.03);
    for(const s of[-1,1])plate(o,H,s*(e.w/2+.12),c+e.c*.62,F,.45,.42,.35,lip);}
  else{const n=5,q=e.w*.6;for(let i=0;i<n;i++){const u=(i-2)/2;plate(o,H,u*q*.8,my+e.c*(u*u-.35)*.85,F,q*.46,.34,.35,lip,0,Math.atan(e.c*u*.9));}}}
