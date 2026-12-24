import * as THREE from 'three';
import {rng,hash,noise,fbm,clamp,lerp,smooth,col,mix,vary,wx,wy,FPX} from './util.js';
import {Cubes,heightfield} from './voxel.js';
import {Layer,matte} from './light.js';
import {voiceCurve} from './voice.js';
import {voxelText} from './text.js';
import {plant,flower} from './mustard.js';
import {bareTree,wingLeaf} from './tree.js';
import * as C from './characters.js';
const T0=31.76,T1=35.73;
// film: static set only (same random stream as the still), plus wider sides for a moving camera; info carries what the timeline needs.
export function buildValley(voice,t,only,film=null){const mat=matte(),layers=[],stats={},info={};const curve=voiceCurve(voice,T0,T1);const add=(L,c,n,m=mat)=>{stats[n]=c.n;const e=c.mesh(m,/ridge|foothills|Sides|peaks|mid$|Ground|slope|Back/.test(n)?.00002:0);e.name=n;L.scene.add(e);return e;};
  // ---------- far: snow peaks, the voice ridge, the word
  const F=new Layer({center:[0,2,-172],radius:78,lens:.010,bias:.25});layers.push(F);{const r=rng(11),o=new Cubes();
    const U0=-190,U1=1270,u=x=>((x/RZ*FPX+540)-U0)/(U1-U0),RZ=150,PLo=812,PHi=560;
    const crest=x=>{const k=curve(u(x));return wy(lerp(PLo,PHi,k),RZ)+fbm(x*.13+4,2.5,41,3)*3.8*(.25+.75*k);};
    const snow=col('#f4f1ee'),snow2=col('#d5e0ee'),rock=col('#5d5f7c'),rock2=col('#76708a'),forest=col('#46604f');
    const lit=(f,x,z,e)=>{const gx=(f(x+e,z)-f(x-e,z))/(2*e),gz=(f(x,z+e)-f(x,z-e))/(2*e),n=Math.hypot(gx,gz,1);return smooth(.02,.72,(gx*.80+.30-gz*.50)/n);};
    // voice ridge
    const rh=(x,z)=>{const d=Math.abs(z+RZ),c=crest(x)+noise(x*.35,3)*.35;const spur=Math.abs(noise(x*.11+z*.02,z*.035,5));return c-d*(z>-RZ?.62:.9)-spur*Math.min(d,14)*.55+(d>1?noise(x*.4,z*.4,8)*.5:0);};
    heightfield(o,{x0:-46,z0:-158,nx:184,nz:76,s:.5,h:rh,minY:-16,keep:(x,z)=>Math.abs(x)<-z*.29+2,color:(x,y,z,dep)=>{const d=crest(x)-y,k=lit(rh,x,z,1.2);if(d<2.2+noise(x*.12,z*.1,6)*2.2)return vary(mix(col('#26385e'),col('#4d5674'),k),r,.06);return vary(mix(col('#1f3c56'),col('#456a66'),k*.8+hash(x*2|0,y*2|0,z|0)*.2),r,.10);}});
    add(F,o,'ridge',matte(.55));const o2=new Cubes(),o3=new Cubes();
    // Our own Himalayan skyline, not a portrait of named peaks. Photos in ref/ taught the character: fluted ice, knife ridges,
    // steep mixed walls, bases lost in haze. Built from ridge lines [px, py, units towards us].
    const Z0=-240,W3=([px,py,f])=>[wx(px,240),wy(py,240),Z0+f],lines=[
      // right: the great wall. A spire, a saddle, a leaning main summit, a long serrated shoulder leaving the frame
      [[690,690,8],[716,612,6],[742,540,4],[764,474,2],[778,440,1],[792,452,0],[812,446,0],[838,398,0],[858,346,0],[880,300,0],[902,246,0],[914,232,0],[930,262,0],[950,282,0],[972,276,0],[992,318,0],[1022,342,0],[1048,334,0],[1090,378,0],[1150,420,0]],
      [[914,232,0],[908,300,5],[886,372,10],[896,450,17],[872,560,26]],[[908,300,5],[944,362,9],[962,450,16],[950,560,25]],[[972,276,0],[990,370,7],[1020,460,14],[1012,570,24]],[[838,398,0],[830,460,6],[806,530,12],[816,610,21]],[[778,440,1],[768,520,6],[748,600,13],[752,680,22]],[[1048,334,0],[1066,430,8],[1058,560,20]],
      // left: a lower, further crest with two unequal teeth, falling to the gap
      [[-120,430,0],[-60,452,0],[-20,424,0],[14,398,0],[34,362,0],[46,352,0],[62,384,0],[92,414,0],[126,426,0],[150,412,0],[170,392,0],[184,404,0],[204,446,1],[236,484,2],[262,508,3],[296,570,6],[330,650,10],[366,750,14]],
      [[46,352,0],[52,420,6],[34,490,13],[44,580,22]],[[52,420,6],[86,480,11],[98,580,21]],[[170,392,0],[164,450,6],[142,520,13],[156,600,22]],[[204,446,1],[218,520,8],[232,610,17]],[[-20,424,0],[-14,500,8],[-24,590,19]]].map(l=>l.map(W3));
    const seg=[];for(const l of lines){let acc=l[0][0]*3.1;for(let i=0;i+1<l.length;i++){const p=l[i],q=l[i+1],dx=q[0]-p[0],dz=q[2]-p[2],L2=dx*dx+dz*dz||1e-6;seg.push({p,q,dx,dz,L2,len:Math.sqrt(L2),acc});acc+=Math.sqrt(L2);}}
    const ph=(x,z,sg=seg)=>{let h=-30;for(const e of sg){const t=clamp(((x-e.p[0])*e.dx+(z-e.p[2])*e.dz)/e.L2),dx=x-e.p[0]-e.dx*t,dz=z-e.p[2]-e.dz*t,d=Math.hypot(dx,dz),y=lerp(e.p[1],e.q[1],t);if(y-d*1.4<h-3)continue;
        const u=e.acc+t*e.len+(d>.01?Math.atan2(dz,dx)*1.2:0),flute=Math.pow(Math.abs(noise(u*1.5,d*.05,51)),.7)*Math.min(d,3.2)*.72+Math.abs(noise(u*.42,d*.09,52))*Math.min(d,9)*.46;
        h=Math.max(h,y-d*1.62-1.9*(1-Math.exp(-d/1.3))-flute);}return h+noise(x*.9,z*.9,31)*.45+noise(x*.34,z*.5,33)*.8;};
    const ice=col('#ffe9cc'),blue=col('#4f86e0'),rl=col('#94705f'),rb=col('#2c4180');
    heightfield(o2,{x0:-68,z0:-246,nx:330,nz:100,s:.41,h:ph,minY:6,keep:(x,z)=>Math.abs(x)<-z*.268+1,color:(x,y,z,dep)=>{const gx=(ph(x+.6,z)-ph(x-.6,z))/1.2,gz=(ph(x,z+.6)-ph(x,z-.6))/1.2,n=Math.hypot(gx,gz,1),k=smooth(.05,.55,(gx*.98+.22-gz*.16)/n),steep=Math.hypot(gx,gz);
      const st=noise(x*.8,y*.10,7)*.55+noise(x*.22,y*.2,9)*.5+noise(x*2.1,y*.5,11)*.25,rk=st+clamp((40-y)/26)*.62+clamp((steep-2.1)/3)*.55>.60;return rk?vary(mix(rb,rl,k),r,.06):vary(mix(blue,ice,k),r,.025);}});
    // blue foothills between the ice and the voice ridge
    const o5=new Cubes(),fk=[[-60,508],[60,532],[170,560],[260,610],[340,672],[430,735],[520,762],[610,756],[690,706],[760,634],[840,566],[930,536],[1010,520],[1140,496]],fc=x=>{const px=x/195*FPX+540;let i=0;while(i<fk.length-2&&px>fk[i+1][0])i++;const t=clamp((px-fk[i][0])/(fk[i+1][0]-fk[i][0]));return wy(lerp(fk[i][1],fk[i+1][1],t),195)+fbm(x*.16,1,61,4)*2.4;};
    heightfield(o5,{x0:-58,z0:-200,nx:194,nz:26,s:.6,h:(x,z)=>fc(x)-Math.abs(z+195)*.7-Math.abs(noise(x*.16+z*.05,z*.06,63))*Math.min(Math.abs(z+195),9)*.8,minY:-8,keep:(x,z)=>Math.abs(x)<-z*.268+1,color:(x,y,z)=>vary(mix(col('#466fae'),col('#5b86b4'),hash(x*2|0,y*2|0)),r,.05)});
    add(F,o5,'foothills',matte(.42,[16,-6]));
    info.crest=crest;info.U0=U0;info.U1=U1;info.RZ=RZ;
    if(film){sideFar({info,F,add,rh,crest,ph,lines,W3,fc,lit});add(F,o2,'peaks',matte(.50,[42,15]));}else{
    // light walking the ridge
    const uT=(t-T0)/(T1-T0),pxT=lerp(U0,U1,uT);for(let px=-20;px<pxT;px+=2.6){const k=clamp(1-(pxT-px)/520);if(r()>.25+.6*k)continue;const g=.12+r()*.2,x=wx(px,149.2);o3.push(x,crest(x*RZ/149.2)+.05+r()*.3,-148.2+r()*.5,g,g,g,col('#ffe0b4'),undefined,undefined,0,.05+1.7*k*k*k);}
    const gx=wx(pxT-46,136),gy=wy(786,136);for(const[a,b,s]of[[0,0,.62],[1,0,.34],[-1,0,.34],[0,1,.34],[0,-1,.34],[2,0,.18],[-2,0,.18],[0,2,.18],[0,-2,.18]])o3.push(gx+a*.62,gy+b*.62,-136,s,s,s,col('#ffe2ae'),undefined,undefined,0,6);
    const W=wx(540+392,145),tx=voxelText(o3,'आ',{x:wx(519,145),y:wy(816,145),z:-146,cells:60,width:W*.92,depth:11,yaw:-.30,r});stats.textH=tx.height;
    for(let i=0;i<0;i++){const x=wx(519+(r()-.5)*430,145);o3.push(x,wy(814,145)+r()*r()*.9,-144.6+r()*1.6,.4+r()*.5,.4+r()*.5,.4+r()*.5,vary(snow,r,.04),undefined,undefined,.4);}
    add(F,o2,'peaks',matte(.50,[42,15]));add(F,o3,'word',matte(.22));}}
  if(only==='far')return{layers,stats};
  // ---------- middle: terraced valley, knoll and tree, houses, trail
  const M=new Layer({center:[0,-8,-76],radius:58,lens:.006,bias:.10});layers.push(M);{let r=rng(22),o=new Cubes();
    const floor=z=>lerp(-17.2,-5.2,smooth(-42,-150,z)*.55+clamp((-z-42)/100)*.45);
    const kx=wx(556,56),kz=-57,kTop=wy(1160,56);
    const raw=(x,z)=>{const n=fbm(x*.045+9,z*.045,3,3),xc=noise(z*.03,2,6)*1.6,d=Math.abs(x-xc)-lerp(5.2,7.5,clamp((-z-40)/90))+n*7,sl=lerp(.95,.42,clamp((-z-40)/90));let h=floor(z)+Math.max(0,d)*sl+noise(x*.12,z*.12,12)*.35;
      const capPx=lerp(872,798,smooth(.02,.24,Math.abs(x)/-z))+noise(x*.05,z*.05,14)*26,cap=wy(capPx,-z);if(h>cap)h=cap+ (h-cap)*.04;
      const dk=Math.hypot((x-kx)*.92,(z-kz)*(z>kz?.62:1.0));const k=kTop-Math.pow(Math.max(0,dk-1.9),1.12)*.88;return Math.max(h,k);};
    const step=z=>z>-80?1.05:1.5;const H=(x,z)=>{const s=step(z),h=raw(x,z),q=Math.floor(h/s);const f=h/s-q;return(q+(f>.86?(f-.86)/.14*.0:0))*s;};
    // trail: village -> round loop bend -> tree
    const tp=new THREE.CatmullRomCurve3([[720,34],[600,34.8],[505,36.2],[466,38.2],[505,40],[600,40.6],[655,42.4],[630,44.8],[560,46],[500,47.4],[478,50],[540,51.6],[610,51.4],[640,52.8],[600,54.2],[556,55]].map(([p,z])=>new THREE.Vector3(wx(p,z),0,-z)),false,'centripetal').getPoints(260);
    const td=(x,z)=>{let m=9;if(z<-58||z>-32)return m;for(const p of tp){const d=(p.x-x)**2+(p.z-z)**2;if(d<m)m=d;}return Math.sqrt(m);};
    const houses=[[690,47.5,-.35,1.15],[560,43.3,.15,1.05],[575,49.0,-.1,1.0],[700,54,-.3,1.0],[425,54,.35,1.0],[415,64,.3,1.0],[460,71,-.1,1.1],[650,76,0,1.1]].map(([p,z,yaw,s])=>({x:wx(p,z),z:-z,yaw,s}));
    const nearH=(x,z)=>houses.some(h=>(h.x-x)**2+(h.z-z)**2<6.2*h.s*h.s);
    const kind=(x,y,z)=>{const s=step(z),l=Math.round(y/s),a=Math.floor((x*.9+noise(x*.1,z*.1,l)*3+l*3.7)/lerp(5,9,clamp((-z-40)/80)));const k=hash(l,a,77);return k<.76?0:k<.92?1:2;};
    const earth=[col('#8a5c38'),col('#75502f'),col('#9a6b42')],grass=col('#6f8f35'),wheat=col('#7fa542'),plough=col('#80573a'),under=col('#9c9a22'),path=col('#ffd294'),yel=[col('#ffc60a'),col('#ffd024'),col('#f6b602')];
    const zone=(z0,z1,s,seed,half=-z0*.29+3,keep=(x,z)=>Math.abs(x)<-z*.285+2.2)=>{const nx=Math.ceil(half*2/s),nz=Math.round((z1-z0)/s);
      heightfield(o,{x0:-half,z0,nx,nz,s,h:H,minY:-24,keep,color:(x,y,z,dep,i,j,k)=>{if(dep===0){if(td(x,z)<.72||z<-32&&nearH(x,z))return vary(mix(path,col('#8f8c88'),.35+.4*hash(i>>1,k>>1,5)),r,.08);const kd=kind(x,y,z);return vary(kd===0?under:kd===1?wheat:plough,r,.12);}if(dep<2)return vary(grass,r,.16);return vary(earth[hash(i>>1,j>>1,k>>1)*3|0],r,.09);}});
      const f=s*1.0,sh=(c,z)=>{const k=smooth(-49,-37,z);return[c[0]*lerp(1,.27,k),c[1]*lerp(1,.34,k)+.012*k,c[2]*lerp(1,.6,k)+.05*k];};for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=-half+(i+r())*s,z=z0+(j+r())*s;if(!keep(x,z)||td(x,z)<.95||nearH(x,z)||Math.hypot(x-kx,z-kz)<2.4)continue;const h=H(x,z),k=kind(x,h,z);
        if(k===0){if(noise(x*.9,z*.9,seed)<-.72)continue;const q=f*(.55+r()*.5),hh=s*(.35+r()*1.1);o.push(x,h+hh/2,z,q*.45,hh,q*.45,sh(vary(col('#7d9a2c'),r,.2),z),undefined,undefined,0);o.push(x,h+hh,z,q,q*.62,q,sh(vary(yel[r()*3|0],r,.10),z),undefined,[.72,.72,1,1,.72,.72,1,1],.1,.03);}
        else if(k===1&&r()<.7){const hh=s*(.4+r()*.8);o.push(x,h+hh/2,z,s*.4,hh,s*.4,vary(wheat,r,.2),undefined,[.7,.7,1,1,.7,.7,1,1],0);}}};
    zone(-82,-29,.21,1);zone(-138,-82,.42,2);
    // small trees and haystacks give the hills scale
    for(let n=0;n<130;n++){const z=-46-r()*84,x=(r()-.5)*2*-z*.27;if(td(x,z)<1.6||nearH(x,z)||Math.hypot(x-kx,z-kz)<9)continue;const h=H(x,z),s=.9+r()*.9,g=col(r()<.6?'#3f5f35':'#54713a');o.push(x,h+s*.4,z,s*.2,s,s*.2,col('#4c3425'),undefined,undefined,.1);for(let k=0;k<26;k++){const a=r()*6.28,b=r(),e=s*.62*Math.sqrt(1-b*b*.8);o.push(x+Math.cos(a)*e*r(),h+s*(.8+b*1.1),z+Math.sin(a)*e*r(),s*.34,s*.34,s*.34,vary(mix(g,col('#93a04a'),b*.35),r,.18),undefined,undefined,.2);}}
    // houses: ochre mud below, whitewash above, slate roof, windows lit in crosses
    const q=new THREE.Quaternion(),v=new THREE.Vector3(),Yx=new THREE.Vector3(0,1,0);
    // a mixed mid-hill village: dry stone, white over red ochre, plain mud plaster; slate and thatch
    const wall=(hi,x,y,z)=>{const st=vary(mix(col('#8f877b'),col('#b3a48c'),hash(x>>1,y,z>>1)),r,.13);if(y<2||hi%3===2)return st;return hi%3===0?(y<7?vary(col('#a9603a'),r,.07):vary(col('#eadfc9'),r,.05)):vary(col('#c39a6b'),r,.06);};
    houses.forEach((h,hi)=>{q.setFromAxisAngle(Yx,h.yaw);const s=.125*h.s,b=H(h.x,h.z)-.1,P=(x,y,z,c,w=1,hh=1,d=1,seam=.4,em=0)=>{v.set(x*s,y*s,z*s).applyQuaternion(q);o.push(h.x+v.x,b+v.y,h.z+v.z,w*s,hh*s,d*s,c,q,undefined,seam,em);};
      const w=9,d=6,ht=12;for(let y=0;y<ht;y++)for(let x=-w;x<=w;x++)for(let z=-d;z<=d;z++){if(Math.abs(x)!==w&&Math.abs(z)!==d)continue;P(x,y,z,wall(hi,x,y,z));}
      for(let y=0;y<8;y++)for(let x=-w;x<=w;x++)for(const e of[-1,1]){const zz=Math.round((d+1)*(1-y/8));if(Math.abs(x)===w&&y<8)for(let z=-zz;z<=zz;z++)P(x,ht+y,z,wall(hi,x,ht+y,z));}
      for(let i=0;i<=10;i++)for(let x=-w-2;x<=w+2;x+=1.5)for(const e of[-1,1])P(x,ht-1+i*.95,e*(d+2.6-i*.86),vary(hi%3===1?mix(col('#8a6a42'),col('#b8935a'),r()):mix(col('#59616c'),col('#848a90'),r()),r,.12),1.6,.8,1.35);
      const win=(x,y)=>{P(x,y,d+.5,col('#4a2c1c'),3.6,4,.6);const wd=col('#3a2115');P(x,y,d+.62,col('#ffb050'),2.7,3.1,.5,0,1.9);P(x,y+2.1,d+.9,wd,5.0,.55,1.2,0);P(x,y-2.0,d+.9,wd,4.4,.5,1.2,0);for(const e of[-1,1])P(x+e*1.55,y,d+.85,wd,.45,3.6,.9,0);for(const e of[-.5,.5])P(x+e,y,d+1.0,wd,.26,3.3,.4,0);};win(-5.6,9);win(0,9);win(5.6,9);win(5,4);P(-2,3,d+.5,col('#3d2418'),3.4,6,.7);P(-2,3,d+.8,col('#ffa63e'),1.5,4.6,.5,0,1.6);
      for(let k=0;k<4;k++)P(-w+1+k*1.2,1.5,d+2,vary(col('#c79a55'),r,.1),1,3,1);});
    // chautari: the stone seat round the tree
    const ty=H(kx,kz);for(let k=0;k<2;k++)for(let a=0;a<44;a++){const R=2.1-k*.55,g=a/44*6.283;o.push(kx+Math.cos(g)*R,ty+.18+k*.34,kz+Math.sin(g)*R,.38,.36,.38,vary(col('#a79a88'),r,.14),new THREE.Quaternion().setFromAxisAngle(Yx,-g),undefined,.4);}
    add(M,o,'mid');info.H=H;info.trail=tp;if(film){const side=(x,z)=>Math.abs(x)>=-z*.285+2.0&&x>z*1.05-16&&x<-z*.46+4;o=new Cubes();r=rng(23);zone(-82,-29,.42,1,80,side);zone(-138,-82,.84,2,112,side);add(M,o,'midSides').castShadow=false;
      // front face of the valley floor at z = -29, only for the shots from his hill (hidden before the locked picture)
      o=new Cubes();const rf=rng(24);heightfield(o,{x0:-46,z0:-31.1,nx:210,nz:5,s:.42,h:(x,z)=>H(x,Math.min(z,-29.2)),minY:-24,keep:(x,z)=>z<-29&&z>-30.9,back:true,rim:(x,z)=>H(x,Math.min(z,-29.2))-5,color:()=>vary(earth[0],rf,.12)});const seam=(x,z)=>{const e=Math.abs(x)-(-z*.285+2.1);return z<-29.3&&Math.abs(e)<1.5&&x<0;},hs=(x,z)=>H(x,z)-.9;for(const back of[false,true])heightfield(o,{x0:-44,z0:-84,nx:70,nz:88,s:.62,h:hs,minY:-24,keep:seam,back,rim:back?(x,z)=>hs(x,z)-4:null,color:()=>vary(earth[1],rf,.12)});
      // coarse layer just under the far left hillside: its uphill walls are not built, and the pan at 972-980 looks at them from the side
      const under=(x,z)=>Math.min(H(x-.8,z-.8),H(x+.8,z-.8),H(x-.8,z+.8),H(x+.8,z+.8),H(x,z))-.8;for(const back of[false,true])heightfield(o,{x0:-86,z0:-130,nx:46,nz:60,s:1.6,h:under,minY:-24,back,keep:(x,z)=>x<z*.285-2.6&&x>z*1.05-14,color:()=>vary(earth[1],rf,.12)});
      info.front=add(M,o,'midBack');info.front.castShadow=false;}const o4=new Cubes();const tips=bareTree(o4,kx,ty,kz,9.9,rng(TREE));let best=null,sc=-1e9;for(const p of tips){const s=p.p.x*.9-Math.abs(p.p.y-(ty+6.2))*.5+p.p.z*.1;if(s>sc){sc=s;best=p;}}stats.tips=tips.length;info.tree=[kx,ty,kz];info.tips=tips.map(p=>p.p.toArray());if(best)wingLeaf(o4,{x:best.p.x,y:best.p.y,z:best.p.z+.1},.066,-.8);
    add(M,o4,'tree',matte(.5));}
  // ---------- near: his terrace low on the left, hers higher and further on the right, the bee
  const N=new Layer({center:[.3,-8.4,-23.5],radius:12.6,lens:.006,bias:.025});layers.push(N);{const fill=new THREE.DirectionalLight(0xffc27a,1.0);fill.position.set(.55,.05,.85);N.scene.add(fill);const r=rng(33);let o=new Cubes();
    const bz=-20.8,by=wy(1580,20.8),bx=wx(178,20.8),gz=-28.4,gy=wy(1262,28.4),gx=wx(905,28.4);
    const stone=[col('#8b7a6a'),col('#a08c76'),col('#776a62'),col('#93806a')],soil=col('#7a5232'),grass=col('#6e8c34');
    const colr=(x,y,z,dep,i,j,k)=>dep===0?vary(noise(x*1.1,z*1.1,4)>-.1?grass:soil,r,.16):dep===1?vary(mix(grass,soil,.4),r,.15):vary(stone[hash((i+((j>>1)&1)*2)>>2,j>>1,(k+((j>>1)&1)*2)>>2)*4|0],r,.10);
    const pick=(z,e,S)=>{for(let i=0;i<S.length;i++){const[z0,z1,h,l,l2]=S[i];if(z>z0&&z<=z1)return e<l?h:e<l+l2?h-1.3:-30;}return -30;};
    // rows: from z, to z, height, reach towards the valley, width of the step below
    const bh=(x,z)=>pick(z,x-bx+noise(z*.7,2,1)*.45,[[-30,-23.0,by+(x<bx-1.7?.5:-1.35),.55,.6],[-23.4,-18.6,by,1.45,.75],[-18.6,-15.6,by-1.45,1.75,.7],[-15.6,-12,by-2.9,1.9,.7]]);
    const terr=(x,z)=>pick(z,gx-x+noise(z*.7,7,1)*.45,[[-36,-30.8,gy+(x>gx+1.6?.9:0),1.0,.9],[-30.8,-26.2,gy,1.6,.9],[-26.2,-22.8,gy-1.5,1.75,.8],[-22.8,-19.4,gy-3.0,2.15,.7],[-19.4,-15.5,gy-4.5,2.35,.6]]);
    heightfield(o,{x0:-9.6,z0:-30,nx:62,nz:104,s:.14,h:bh,minY:by-4.6,color:colr,keep:(x,z)=>x>z*.29});
    heightfield(o,{x0:1.5,z0:-36,nx:58,nz:128,s:.16,h:terr,minY:gy-6.6,color:colr,keep:(x,z)=>x<-z*.29});
    if(film){add(N,o,'nearGround');o=new Cubes();const rb=rng(34),cb=(x,y,z,dep,i,j,k)=>vary(stone[hash((i+((j>>1)&1)*2)>>2,j>>1,k>>2)*4|0],rb,.10);heightfield(o,{x0:-9.6,z0:-30,nx:62,nz:104,s:.14,h:bh,minY:by-4.6,color:cb,keep:(x,z)=>x>z*.29,back:true,rim:by-4.6});add(N,o,'nearBack');o=new Cubes();}info.boy=[bx,by,bz];info.girl=[gx,gy,gz];
    const put=(n,x0,x1,z0,z1,hf,hh,opt,ok)=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,r()),z=lerp(z0,z1,r()),h=hf(x,z);if(h<-20||Math.abs(x)>-z*.29||!ok(x,z,h))continue;const m=.2;if((hf(x+m,z)<h-.3||hf(x-m,z)<h-.3||hf(x,z+m)<h-.3)&&r()<.6)continue;plant(o,x,h,z,hh*(.75+r()*.5),r,opt);}};
    // a clearing keeps each figure whole from cap to shoe
    const clear=(cx,cz)=>(x,z)=>{const k=z/cz,dx=Math.abs(x-cx*k);return z<=cz-.5?true:dx>.95||z>cz+2.3;};
    put(620,-9,-1.5,-29.5,-12.5,bh,1.0,{fl:.19,heads:4,per:4},(x,z,h)=>clear(bx,bz)(x,z)&&Math.hypot(x-bx,z-bz)>.9&&!(x>bx-.5&&z<-18.6&&z>-23&&hash(x*50|0,z*50|0)<.62));
    put(1250,1.6,10,-35.5,-16,terr,1.0,{fl:.20,heads:4,per:3},(x,z,h)=>clear(gx,gz)(x,z)&&Math.hypot(x-gx,z-gz)>.95);
    if(film){film.plants=add(N,o,'nearPlants',film.sway);o=new Cubes();}
    const v=C.unitFor(3.36),B=C.boy(o,{p:[bx,by,bz],yaw:1.12,headYaw:-.12,v,r});
    const vg=C.unitFor(3.62),g=C.girl(o,{p:[gx,gy,gz],yaw:-.58,headYaw:-.27,v:vg,r}),ph=t*2.2;C.braid(o,g.hang,22,.20,r);
    // only the ribbon flies: across the valley, towards him
    const e=g.hang[5],w=(i,a)=>Math.sin(ph+i*1.5)*a;
    C.ribbon(o,[e,[e[0]-.5,e[1]-.02,e[2]+.4],[e[0]-1.15,e[1]+.42,e[2]+.9],[e[0]-1.9,e[1]+.30+w(1,.05),e[2]+1.5],[e[0]-2.6,e[1]-.08,e[2]+2.1],[e[0]-3.3,e[1]+.02,e[2]+2.7],[e[0]-3.9,e[1]+.42,e[2]+3.3]],110,.17,r);
    C.ribbon(o,[e,[e[0]-.4,e[1]-.22,e[2]+.3],[e[0]-1.0,e[1]-.12,e[2]+.7],[e[0]-1.6,e[1]-.36,e[2]+1.1],[e[0]-2.2,e[1]-.62,e[2]+1.5]],70,.13,r,'#c20f20');
    const bq=18;C.bee(o,{p:[wx(392,bq),wy(1062+Math.sin(t*3)*4,bq),-bq],yaw:1.0,pitch:-.15,s:.0245,r,glint:9});
    for(let i=0;i<20;i++){const z=16+r()*12,px=300+r()*480,py=1150+r()*480;o.push(wx(px,z),wy(py,z),-z,.08,.025,.065,vary(col('#ffcb18'),r,.1),new THREE.Quaternion().setFromEuler(new THREE.Euler(r()*3,r()*3,r()*3)),undefined,0,.08);}
    const pr=(M,y)=>{const q=new THREE.Vector3(0,y,0).applyMatrix4(M);return 760-q.y/-q.z*FPX;};stats.heightPct=[(1580-pr(B.H,C.RIG.headH+C.RIG.capH-2.5))/19.2,(1262-pr(g.H,C.RIG.headH+1.3))/19.2].map(x=>+x.toFixed(1));const hp=(M,y0,y1)=>Math.abs(pr(M,y0)-pr(M,y1));stats.heads=[(1580-pr(B.H,C.RIG.headH+C.RIG.capH-2.5))/hp(B.H,0,C.RIG.headH+C.RIG.capH-2.5),(1262-pr(g.H,C.RIG.headH+1.3))/hp(g.H,0,C.RIG.headH+1.3)].map(x=>+x.toFixed(2));
    if(film){info.floaters=[];for(let i=o.n-20;i<o.n;i++)info.floaters.push({p:o.p.slice(i*3,i*3+3),q:o.q.slice(i*4,i*4+4),c:o.c.slice(i*3,i*3+3)});}else add(N,o,'near');}
  // ---------- foreground blossoms against the lens
  const G=new Layer({center:[0,-2.2,-4.6],radius:3.2,map:1024,lens:.030,bias:.01});layers.push(G);{const r=rng(44),o=new Cubes();
    for(const[px,py,z,h]of[[40,1800,4.4,1.2],[165,1880,4.0,1.1],[-20,1690,4.9,1.4],[960,1790,4.3,1.3],[1065,1690,4.8,1.4],[850,1890,4.0,1.1],[1040,1850,3.8,1.1],[250,1945,4.2,1.0]])plant(o,wx(px,z),wy(py,z)-h,-z,h,r,{fl:.15,heads:4,per:5});
    add(G,o,'fore');}
  return{layers,stats,info};}
let TREE=7;export const setTree=n=>{TREE=n;};

// Wider sides of the far slab, only ever seen by the moving camera; they cast no shadows into the locked picture.
function sideFar({info,F,add,rh,crest,ph,lines,W3,fc,lit}){const r=rng(12),a=new Cubes(),b=new Cubes(),c=new Cubes(),out=z=>-z*.29+1.8;
  heightfield(a,{x0:-100,z0:-158,nx:200,nz:38,s:1,h:rh,minY:-16,keep:(x,z)=>Math.abs(x)>=out(z)&&Math.abs(x)<98,color:(x,y,z)=>{const d=crest(x)-y,k=lit(rh,x,z,1.2);return d<2.2+noise(x*.12,z*.1,6)*2.2?vary(mix(col('#26385e'),col('#4d5674'),k),r,.06):vary(mix(col('#1f3c56'),col('#456a66'),k*.8+hash(x*2|0,y*2|0,z|0)*.2),r,.10);}});
  const extra=[[[-900,520,0],[-760,430,0],[-640,470,0],[-520,392,0],[-400,452,0],[-260,410,0],[-120,430,0]],[[-520,392,0],[-500,520,14]],[[-260,410,0],[-250,520,14]],[[1150,420,0],[1260,452,0],[1380,398,0],[1500,470,0],[1640,440,0],[1800,520,0]],[[1380,398,0],[1360,520,14]],[[1640,440,0],[1630,540,14]]].map(l=>l.map(W3)),sg=[];
  for(const l of extra){let acc=l[0][0]*3.1;for(let i=0;i+1<l.length;i++){const p=l[i],q=l[i+1],dx=q[0]-p[0],dz=q[2]-p[2],L2=dx*dx+dz*dz||1e-6;sg.push({p,q,dx,dz,L2,len:Math.sqrt(L2),acc});acc+=Math.sqrt(L2);}}
  const h=(x,z)=>Math.max(ph(x,z),ph(x,z,sg)),ice=col('#ffe9cc'),blue=col('#4f86e0'),rl=col('#94705f'),rb=col('#2c4180');
  heightfield(b,{x0:-160,z0:-246,nx:390,nz:50,s:.82,h,minY:6,keep:(x,z)=>Math.abs(x)>=-z*.268+.8,color:(x,y,z)=>{const gx=(h(x+.8,z)-h(x-.8,z))/1.6,k=smooth(.05,.55,gx*.7+.2),rk=noise(x*.8,y*.1,7)*.55+noise(x*.22,y*.2,9)*.5+clamp((40-y)/26)*.62>.62;return rk?vary(mix(rb,rl,k),r,.06):vary(mix(blue,ice,k),r,.025);}});
  heightfield(c,{x0:-110,z0:-200,nx:184,nz:34,s:1.2,h:(x,z)=>fc(clamp(x,-70,70))+noise(x*.1,9)*1.5-Math.abs(z+195)*.7-Math.max(0,z+185)*.9,minY:-34,keep:(x,z)=>Math.abs(x)>=-z*.268+.8,color:(x,y,z)=>vary(mix(col('#466fae'),col('#5b86b4'),hash(x*2|0,y*2|0)),r,.05)});
  // a blue ridge closing the view to the left of the bend
  const leftRidge=(x,z)=>26+fbm(z*.045,2,71,4)*30-Math.abs(x+140)*.75-Math.abs(noise(x*.06,z*.09,72))*7;
  heightfield(a,{x0:-190,z0:-170,nx:45,nz:110,s:2,h:leftRidge,minY:-24,color:(x,y,z)=>vary(mix(col('#31506f'),col('#5b7f9b'),clamp((y+10)/45)),r,.08)});
  // far fields between the outer hill, the valley side and that ridge: fills a gap seen over the edge of the hill (test: enclosedSky)
  heightfield(a,{x0:-128,z0:-84,nx:36,nz:48,s:2,back:false,h:(x,z)=>-1.2+noise(x*.09,z*.09,73)*1.6,minY:-20,keep:(x,z)=>x<-69||z<-28&&x<z*1.05-14,color:(x,y,z,dep)=>vary(dep===0?mix(col('#6f8f35'),col('#d9ae1c'),hash(x|0,z|0,6)):col('#6b6a55'),r,.10)});
  const d=new Cubes(),r2=rng(13);for(const back of[false,true]){heightfield(d,{x0:-190,z0:-172,nx:32,nz:60,s:3,h:(x,z)=>-1.5,minY:-20,back,color:()=>vary(col('#5b7f6b'),r2,.08)});
    heightfield(d,{x0:-62,z0:-158,nx:66,nz:26,s:1.5,h:(x,z)=>rh(x,z)-1.3,minY:-16,back,color:()=>vary(col('#3a5560'),r2,.08)});}
  // the left ridge stops at x = -100: close its end and its far side
  heightfield(d,{x0:-190,z0:-170,nx:45,nz:110,s:2,h:leftRidge,minY:-24,back:true,keep:x=>x<-100,rim:()=>-8,color:(x,y,z)=>vary(mix(col('#31506f'),col('#5b7f9b'),clamp((y+10)/45)),r2,.08)});
  info.ridgeBack=add(F,d,'ridgeBack',matte(.55));info.ridgeBack.castShadow=false;
  add(F,a,'ridgeSides',matte(.55)).castShadow=false;add(F,b,'peakSides',matte(.50,[42,15])).castShadow=false;add(F,c,'footSides',matte(.42,[16,-6])).castShadow=false;}
