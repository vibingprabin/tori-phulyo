import * as THREE from 'three';
import {rng,hash,noise,lerp,smooth,clamp,col,mix,vary} from './util.js';
import {Cubes,heightfield} from './voxel.js';
import {Layer,matte} from './light.js';
import {plant} from './mustard.js';
// The high left slope above his ledge: hairpin trail on top, terraces falling to the ledge of the locked picture.
// Everything here lies outside the final frame (left of it, behind it, or below it).
export const TOP=4.72,STEP=1.857,C=[-8.6,TOP,-.7],R=4.6,LIP=-7.2;
const EDGE=[LIP,-10.0,-11.8,-13.6,-15.5,-17.3,-21.4,-23.4,-25.6,-28,-31],UPE=[6.4,8.2,10,11.8];
// line he falls along: x for a given z
const PT=[[-6,-9.02],[-9,-8.9],[-10.9,-8.6],[-12.6,-8.3],[-14.5,-7.9],[-16.4,-7.4],[-18.2,-6.7],[-20.8,-4.6]];
export const fallX=z=>{if(z>=PT[0][0])return PT[0][1];for(let i=0;i+1<PT.length;i++)if(z>=PT[i+1][0])return lerp(PT[i][1],PT[i+1][1],(z-PT[i][0])/(PT[i+1][0]-PT[i][0]));return PT[PT.length-1][1];};
const right=z=>z>-15?.29*z-1.5:z>-18?lerp(.29*z-1.5,.29*z-.25,(-15-z)/3):.29*z-.25;
let far_=null; // height of the valley hillside, so the slope can grow out of it
export function level(x,z){const off=Math.abs(x-fallX(z)),w=smooth(1.3,4,off);let zz=z+noise(x*.23,3.3,91)*1.5*w*(z>-1?0:1)+Math.max(0,-x-17)*.33;let k=0;while(k<EDGE.length&&zz<EDGE[k])k++;let u=0;while(u<UPE.length&&zz>UPE[u])u++;const y=TOP-STEP*k+STEP*u;return far_&&x<-10.5&&z<-14?Math.max(y,far_(x,Math.min(z,-29.1))-Math.floor(Math.max(0,z+29)/1.3)*1.05):y;}
export const trailDist=(x,z)=>{const dx=x-C[0],dz=z-C[2];return dx<0?Math.abs(Math.hypot(dx,dz)-R):Math.abs(Math.abs(dz)-R);};
export function buildSlope(H){far_=H;const S=new Layer({center:[-9.5,-1.2,-8.5],radius:16,lens:.006,bias:.03}),stats={};const fill=new THREE.DirectionalLight(0xffc27a,1.0);fill.position.set(.55,.05,.85);S.scene.add(fill);
  const add=(c,n,m=matte())=>{stats[n]=c.n;const e=c.mesh(m,/ridge|foothills|Sides|peaks|mid$|Ground|slope|Back/.test(n)?.00002:0);e.name=n;S.scene.add(e);return e;};
  const rb=rng(72),r=rng(71),o=new Cubes(),p=new Cubes(),far=new Cubes(),ft=new Cubes();
  const stone=[col('#8b7a6a'),col('#a08c76'),col('#776a62'),col('#93806a')],soil=col('#7a5232'),grass=col('#6e8c34'),dirt=col('#b98a5c'),dirt2=col('#96683f'),slab=[col('#b9ab97'),col('#a3978a'),col('#cbbca2')];
  const color=(x,y,z,dep,i,j,k)=>{if(dep===0){if(y>TOP-.3&&y<TOP){const d=trailDist(x,z)+noise(x*1.7,z*1.7,8)*.16;if(d<1.12){const a=i>>2,b=(k+((a&1)<<1))>>2,h=hash(a,b,17);return h<.36?vary(slab[h*8.3|0],r,.09):vary(mix(dirt,dirt2,hash(i,k,3)),r,.10);}}
      return vary(noise(x*1.1,z*1.1,4)>-.1?grass:soil,r,.16);}return dep===1?vary(mix(grass,soil,.4),r,.15):vary(stone[hash((i+((j>>1)&1)*2)>>2,j>>1,(k+((j>>1)&1)*2)>>2)*4|0],r,.10);};
  heightfield(o,{x0:-20,z0:-29,nx:104,nz:242,s:.18,h:level,minY:-20,color,keep:(x,z)=>x<right(z)});
  {const b=new Cubes();heightfield(b,{x0:-20,z0:-29,nx:104,nz:242,s:.18,h:level,minY:-20,color:(x,y,z,dep,i,j,k)=>vary(stone[hash((i+((j>>1)&1)*2)>>2,j>>1,k>>2)*4|0],rb,.10),keep:(x,z)=>x<right(z)&&x>-19.99,back:true,rim:(x,z)=>x<-19?level(x,z)-4.2:-19});add(b,'slopeBack');
    const c=new Cubes();heightfield(c,{x0:-70,z0:-29,nx:125,nz:112,s:.4,h:level,minY:-22,color:(x,y,z)=>vary(mix(stone[hash(x*2|0,y*2|0,z*2|0)*4|0],soil,.5),rb,.12),keep:(x,z)=>x<-20.01,back:true,rim:(x,z)=>level(x,z)-4.2});add(c,'slopeFarBack').castShadow=false;}
  // the same hillside carried on to his left (+x), only for the shots that look back up at him (film.js shows it between two swings; the camera flies through this space at other times)
  {const re=rng(73),e=new Cubes(),t=new Cubes(),hh=(x,z)=>{const q=Math.floor((z+12.2)/1.25);return z<-12.2?-30:Math.min(level(x,z),-11.2+STEP*(q+1));};
    heightfield(e,{x0:-8.2,z0:-12.6,nx:28,nz:90,s:.3,h:hh,minY:-19,color:(x,y,z,dep,i,j,k)=>dep===0?vary(noise(x*1.1,z*1.1,4)>-.1?grass:soil,re,.16):vary(stone[hash((i+((j>>1)&1)*2)>>2,j>>1,k>>2)*4|0],re,.10),keep:(x,z)=>x>=right(z)-.3});
    heightfield(e,{x0:-8.2,z0:-12.6,nx:28,nz:90,s:.3,h:hh,minY:-19,color:(x,y,z,dep,i,j,k)=>vary(stone[hash((i+((j>>1)&1)*2)>>2,j>>1,k>>2)*4|0],re,.10),keep:(x,z)=>x>=right(z)-.3,back:true});
    for(let i=0;i<420;i++){const x=-7.5+re()*7.6,z=-12+re()*20;if(x<right(z)+.1)continue;const h=hh(x,z),n=.8*(.75+re()*.5);if(h<-20)continue;plant(t,x,h,z,n,re,{fl:.24,heads:3,per:2});}
    stats.wing=e.n;stats.wingPlants=t.n;S.wing=[e.mesh(matte()),t.mesh(matte(1,undefined,true))];S.wing[0].name='wingBack';S.wing[1].name='wingPlants';for(const m of S.wing){m.visible=false;S.scene.add(m);}}
  // outer hillside and the ground under the right side: coarse, far from the lens
  heightfield(far,{x0:-70,z0:-29,nx:125,nz:112,s:.4,h:level,minY:-22,color:(x,y,z,dep)=>dep===0?vary(noise(x*.5,z*.5,4)>-.2?grass:col('#9c9a22'),r,.16):vary(mix(stone[hash(x*2|0,y*2|0,z*2|0)*4|0],soil,.5),r,.12)});
  const shade=c=>[c[0]*.27,c[1]*.34+.012,c[2]*.6+.05]; // the same valley shade the locked set uses down there
  const low=(x,z)=>z<-28.5?H(clamp(x,-10,10),-29.15):-18.6+Math.floor(Math.abs(x-1.5)*.35+noise(x*.12,z*.12,5))*1.05;
  heightfield(far,{x0:-14.1,z0:-29.4,nx:80,nz:66,s:.42,h:low,color:(x,y,z,dep)=>shade(dep===0?vary(col('#9c9a22'),r,.14):vary(soil,r,.12))});
  const yel=[col('#ffc60a'),col('#ffd024'),col('#f6b602')];
  const tuft=(x,h,z,s,sh=c=>c)=>{const hh=s*(.6+r()*.9),q=s*(.6+r()*.5);ft.push(x,h+hh/2,z,q*.45,hh,q*.45,sh(vary(col('#7d9a2c'),r,.2)),undefined,undefined,0);ft.push(x,h+hh,z,q,q*.62,q,sh(vary(yel[r()*3|0],r,.1)),undefined,[.72,.72,1,1,.72,.72,1,1],.1,.03);};
  for(let i=0;i<9000;i++){const x=-68+r()*48.5,z=-29+r()*38;if(x>-34||r()<.6)tuft(x,level(x,z),z,.62);}
  for(let i=0;i<1500;i++){const x=-21+r()*10.4,z=-29+r()*9;tuft(x,level(x,z),z,.5);}
  for(let i=0;i<2600;i++){const x=-12+r()*31,z=-29.4+r()*27;tuft(x,low(x,z),z,.5,shade);}
  // mustard near the lens: open along the trail, along the fall line and where the word stands
  const dx_=x=>x<C[0]+.6,m=.22,clearOf=(x,z,h)=>{if(h>TOP-.1){const d=Math.hypot(x-C[0],z-C[2]);if(trailDist(x,z)<1.45)return false;if(d>2.2&&d<4.4&&dx_(x))return false;if(x>=C[0]-2&&d<3.6)return r()<.30;if(x>-10.6&&x<-4.6&&z<-5)return false;return true;}
    if(z<LIP&&z>-10&&x>-10.0&&x<-4.4)return false;const e=x-fallX(z);return e<-3.7||e>(z<-11?3.6:2.8);};
  for(let i=0;i<2100;i++){const x=-20+r()*17,z=-26+r()*34;if(x>right(z)-.35)continue;const h=level(x,z);if(!clearOf(x,z,h))continue;if((level(x+m,z)<h-.3||level(x,z-m)<h-.3||level(x-m,z)<h-.3)&&r()<.5)continue;const inside=h>TOP-.1&&Math.hypot(x-C[0],z-C[2])<4;
    const near=Math.abs(x-fallX(z))<5.5&&z<4;plant(p,x,h,z,(inside?.42:near?.95:.9)*(.75+r()*.5),r,near?{fl:.19,heads:4,per:3}:{fl:.24,heads:3,per:2});}
  // short mustard on the terraces beside his path, so the hillside behind him is never bare stone and earth
  {const q=rng(75);for(let i=0;i<620;i++){const z=-20.9+q()*10.6,x=-13+q()*10,e=x-fallX(z);if(x>right(z)-.12||Math.abs(e)<1.15||e<-3.7)continue;if([[-10.9,-12.75],[-10.5,-14.6],[-9.9,-16.45]].some(([a,b])=>Math.hypot(x-a,z-b)<1.15||x>a&&x<a+2.6&&z<b&&z>b-1.3&&q()<.6))continue;const h=level(x,z);plant(p,x,h,z,.42*(.8+q()*.5),q,{fl:.17,heads:3,per:3});}}
  // small flowers and grass along the inner verge
  for(let i=0;i<260;i++){const a=-2.6+r()*3.0,q=3.0+r()*.35,x=C[0]+Math.sin(a)*q,z=C[2]-Math.cos(a)*q;p.push(x,TOP+.09,z,.05,.18+r()*.14,.05,vary(grass,r,.25),undefined,undefined,0);}
  {const q=rng(74);for(let i=0;i<1100;i++){const x=-60+q()*56,z=7.6+q()*7.5;const h=level(x,z),s=.62,hh=s*(.6+q()*.9),w=s*(.6+q()*.5);ft.push(x,h+hh/2,z,w*.45,hh,w*.45,vary(col('#7d9a2c'),q,.2),undefined,undefined,0);ft.push(x,h+hh,z,w,w*.62,w,vary(yel[q()*3|0],q,.1),undefined,[.72,.72,1,1,.72,.72,1,1],.1,.03);}}
  // field trees give the outer hill scale
  for(let n=0;n<34;n++){const x=-62+r()*42,z=-27+r()*32,h=level(x,z),s=1.3+r()*1.3,g=col(r()<.6?'#3f5f35':'#54713a');ft.push(x,h+s*.4,z,s*.2,s,s*.2,col('#4c3425'),undefined,undefined,.1);for(let k=0;k<26;k++){const a=r()*6.28,b=r(),e=s*.62*Math.sqrt(1-b*b*.8);ft.push(x+Math.cos(a)*e*r(),h+s*(.8+b*1.1),z+Math.sin(a)*e*r(),s*.34,s*.34,s*.34,vary(mix(g,col('#93a04a'),b*.35),r,.18),undefined,undefined,.2);}}
  add(o,'slopeGround');add(far,'slopeFar').castShadow=false;add(ft,'slopeTufts').castShadow=false;add(p,'slopePlants',matte(1,undefined,true));return{layer:S,stats};}
