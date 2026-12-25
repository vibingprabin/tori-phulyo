// Jointed paper puppet, front view, about 6 units tall. Pivot = hips. All angles in radians, 0 = limb hangs down, + = counter-clockwise on screen.
// const p=person({...}); p.set({x,y,z,s,rot,lean, head, headX, headY, arms:[[shoulder,elbow],[shoulder,elbow]], legs:[[hip,knee],[hip,knee]], look:[x,y], brow, browTilt, mouth:'smile|open|flat|grit|sad|oh', open, blink})
// arms[0] / legs[0] are on the LEFT of the screen.
import {THREE,paper,group,disc,C,mat} from './kit.js';
export const limbD=(a,b,l)=>`M${-a} 0C${-a} ${-a*1.2} ${a} ${-a*1.2} ${a} 0L${b} ${l}C${b} ${l+b*1.2} ${-b} ${l+b*1.2} ${-b} ${l}Z`;
const HAIR={
 curly:'M-66 -6C-86 -30 -78 -62 -54 -68C-50 -92 -20 -98 -4 -86C16 -100 48 -90 52 -68C78 -62 84 -30 66 -6C62 -22 56 -34 44 -40C20 -34 -22 -34 -46 -42C-58 -34 -62 -20 -66 -6Z',
 side:'M-64 -4C-76 -50 -56 -86 -6 -86C46 -88 72 -56 64 -4C60 -26 52 -40 40 -46C8 -30 -26 -34 -44 -50C-56 -38 -60 -22 -64 -4Z',
 bob:'M-60 44C-92 30 -88 -40 -66 -64C-40 -94 40 -94 66 -64C88 -40 92 30 60 44C64 10 58 -24 44 -42C14 -30 -20 -32 -44 -44C-58 -24 -64 10 -60 44Z',
 long:'M-62 110C-96 60 -92 -40 -66 -66C-40 -96 40 -96 66 -66C92 -40 96 60 62 110C52 70 62 -10 44 -42C14 -30 -20 -32 -44 -44C-62 -10 -52 70 -62 110Z',
 bald:'M-64 0C-74 -12 -72 -28 -64 -36C-60 -26 -58 -12 -56 4Z', none:null};
const MOUTH={smile:'M-24 -6C-10 14 10 14 24 -6C16 20 -16 20 -24 -6Z',open:'M-20 -10C-26 18 -10 34 0 34C10 34 26 18 20 -10C8 -16 -8 -16 -20 -10Z',flat:'M-20 -3H20V4H-20Z',grit:'M-26 -9H26V12H-26Z',sad:'M-22 10C-10 -8 10 -8 22 10C12 0 -12 0 -22 10Z',oh:'M0 -10A10 12 0 1 1 0 14A10 12 0 1 1 0 -10Z'};
export function person({skin='#d9a57c',hair='#2a1c17',hairStyle='side',shirt=C.teal,stripes=null,pants=C.navy,shoes=C.ink,sleeve=null,hands=skin,coat=null,tie=null,dress=null,hat=null,child=0,glasses=false}={}){
  const g=new THREE.Group(),body=new THREE.Group(),neck=new THREE.Group(),head=new THREE.Group(),sl=sleeve||coat||shirt;g.add(body);
  const torso=paper(dress?'M-52 -190C-30 -204 30 -204 52 -190L44 -110L96 120C40 140 -40 140 -96 120L-44 -110Z':'M-62 -186C-34 -204 34 -204 62 -186L52 6C30 16 -30 16 -52 6Z',dress||shirt,{z:.02});body.add(torso);
  if(stripes)for(let i=0;i<5;i++)body.add(paper(`M${-59+i*1.6} ${-160+i*34}H${59-i*1.6}V${-146+i*34}H${-59+i*1.6}Z`,stripes,{z:.075,depth:.02}));
  if(coat){body.add(paper('M-66 -188L-14 -196L-4 10L-60 14Z',coat,{z:.09}),paper('M66 -188L14 -196L4 10L60 14Z',coat,{z:.09}));}
  if(tie)body.add(paper('M-8 -194H8L6 -176L14 -90L0 -70L-14 -90L-6 -176Z',tie,{z:.13,depth:.03}));
  neck.position.set(0,1.9,.05);body.add(neck);neck.add(paper('M-17 12V-26H17V12Z',skin,{z:-.04}));neck.add(head);head.position.y=.2;
  const hs=child?1.12:1;head.scale.setScalar(hs);const F=new THREE.Group();F.position.y=.62;head.add(F);
  F.add(paper('M0 -72C42 -72 62 -44 62 -6C62 38 34 66 0 66C-34 66 -62 38 -62 -6C-62 -44 -42 -72 0 -72Z',skin,{z:0}),paper('M-60 -12C-80 -18 -80 18 -58 14Z',skin,{z:-.02}),paper('M60 -12C80 -18 80 18 58 14Z',skin,{z:-.02}));
  if(HAIR[hairStyle]){F.add(paper(HAIR[hairStyle],hair,{z:.10}));if(hairStyle!=='bald')F.add(paper('M0 -84C52 -84 74 -50 68 0H-68C-74 -50 -52 -84 0 -84Z',hair,{z:-.12}));if(hairStyle==='bald')F.add(paper('M64 0C74 -12 72 -28 64 -36C60 -26 58 -12 56 4Z',hair,{z:.10}));if(hairStyle==='long'||hairStyle==='bob')F.add(paper(`M-66 -30H66L${hairStyle==='long'?'78 120H-78':'72 48H-72'}Z`,hair,{z:-.14}));}
  const eyes=[-1,1].map(k=>{const e=new THREE.Group();e.position.set(k*.25,.04,.11);const w=paper('M0 -15C11 -15 15 -6 15 1C15 10 9 15 0 15C-9 15 -15 10 -15 1C-15 -6 -11 -15 0 -15Z',C.white,{depth:.01,bevel:false}),p=disc(.075,C.ink,{depth:.01,bevel:false,z:.022}),l=disc(.022,C.white,{depth:.01,bevel:false,z:.04,x:.025,y:.03,glow:.8});const pu=new THREE.Group();pu.add(p,l);e.add(w,pu);F.add(e);e.userData.pu=pu;return e;});
  const brows=[-1,1].map(k=>{const m=paper('M-17 3C-8 -6 8 -6 17 3L16 7C6 0 -6 0 -16 7Z',hair,{depth:.02,z:.13,x:k*.25,y:.27});F.add(m);return m;});
  F.add(paper('M-3 -10C4 2 12 12 4 16C0 18 -6 17 -8 14Z',skin,{z:.10,depth:.04,y:-.03}));
  const mouths={};for(const k in MOUTH){const m=new THREE.Group();m.add(paper(MOUTH[k],k==='smile'||k==='sad'||k==='flat'?'#8c2a22':'#4a1512',{depth:.012,bevel:false}));if(k==='open'||k==='grit')m.add(paper(k==='grit'?'M-22 -6H22V9H-22Z':'M-18 -11C-6 -15 6 -15 18 -11L15 -1H-15Z',C.white,{depth:.012,bevel:false,z:.013}));m.position.set(0,-.30,.105);F.add(m);mouths[k]=m;}
  if(glasses)for(const k of[-1,1])F.add(paper('M0 -21A21 21 0 1 1 0 21A21 21 0 1 1 0 -21ZM0 -17A17 17 0 1 0 0 17A17 17 0 1 0 0 -17Z',C.ink,{depth:.02,z:.15,x:k*.25,y:.04}));
  if(hat){const h=group([paper('M-92 0C-60 14 60 14 92 0C70 -14 -70 -14 -92 0Z',hat,{z:.16}),paper('M-52 -4C-58 -60 -30 -76 0 -64C30 -76 58 -60 52 -4Z',hat,{z:.13}),paper('M-54 -6H54V-20H-55Z',C.ink,{z:.20,depth:.02})],{y:.52});F.add(h);}
  const mk=(x,y,z,a,b,l1,l2,c1,c2,end)=>{const u=new THREE.Group(),d=new THREE.Group();u.position.set(x,y,z);u.add(paper(limbD(a,b,l1),c1));d.position.set(0,-l1/100,.01);d.add(paper(limbD(b,b*.82,l2),c2,{z:.01}));const e=new THREE.Group();e.position.set(0,-l2/100,.02);e.add(end);d.add(e);u.add(d);body.add(u);return{u,d,e};};
  const hand=()=>paper('M-13 -4C-18 14 -14 30 0 32C14 30 18 14 13 -4Z',hands),shoe=k=>paper(`M${-14*k} -8H${14*k}V12L${34*k} 18C${38*k} 28 ${30*k} 30 ${20*k} 30H${-14*k}Z`,shoes);
  const arms=[-1,1].map(k=>mk(k*.55,1.74,k<0?-.06:.16,17,14,82,74,sl,sl,hand())),legs=[-1,1].map(k=>mk(k*.26,.02,-.08,25,20,118,112,pants,pants,shoe(k)));if(dress)for(const l of legs){l.u.children[0].visible=false;}
  if(child)body.scale.set(1,.92,1);
  Object.assign(g,{body,neck,head,face:F,arms,legs,hand:i=>arms[i].e});
  g.set=(o={})=>{g.position.set(o.x||0,o.y||0,o.z||0);g.scale.setScalar(o.s||1);g.rotation.z=o.rot||0;body.rotation.z=o.lean||0;head.rotation.z=o.head||0;F.position.x=(o.headX||0)*.08;F.rotation.y=(o.headX||0)*.55;F.rotation.x=-(o.headY||0)*.4;
    const A=o.arms||[[-.15,0],[.15,0]],L=o.legs||[[-.05,0],[.05,0]];arms.forEach((a,i)=>{a.u.rotation.z=A[i][0];a.d.rotation.z=A[i][1];a.e.rotation.z=A[i][2]||0;});legs.forEach((l,i)=>{l.u.rotation.z=L[i][0];l.d.rotation.z=L[i][1];l.e.rotation.z=-(L[i][0]+L[i][1])*.8;});
    const k=o.look||[0,0],bl=1-(o.blink||0);eyes.forEach(e=>{e.scale.set(o.wide||1,Math.max(.06,bl)*(o.wide||1),1);e.userData.pu.position.set(k[0]*.07,k[1]*.06,0);});brows.forEach((m,i)=>{m.position.y=.27+(o.brow||0)*.09;m.rotation.z=(i?-1:1)*(o.browTilt||0)*.45;});for(const q in mouths)mouths[q].visible=q===(o.mouth||'smile');mouths[o.mouth||'smile'].scale.set(1,o.open??1,1);return g;};
  g.set();return g;}
// The hero, "we": born 1949. Curly dark hair and the red and cream striped shirt at every age. Hide him in your scene.
export const hero=age=>person({skin:'#dca880',hair:'#2b1a14',hairStyle:'curly',shirt:C.cream,stripes:C.red,pants:age<12?C.teal:C.navy,child:age<12?1:0,sleeve:C.cream});
