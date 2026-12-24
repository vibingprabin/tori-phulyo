import * as THREE from 'three';
import {col,mix,vary} from './util.js';
const E=new THREE.Euler(),Q=new THREE.Quaternion(),Y=['#ffc60a','#ffd21f','#f7b500','#ffdc3d'],Gs=['#5f8a2c','#769a34','#4d7526'];
export function flower(o,x,y,z,s,r,tilt=.7){E.set((r()-.35)*tilt*1.6,r()*1.57,(r()-.5)*tilt*2);Q.setFromEuler(E);const c=vary(col(Y[r()*4|0]),r,.1);
  o.push(x,y,z,s,s*.14,s*.36,c,Q,undefined,.12,.13);o.push(x,y+s*.03,z,s*.36,s*.14,s,vary(c,r,.05),Q,undefined,.12,.13);o.push(x,y+s*.09,z,s*.2,s*.2,s*.2,col('#c8a018'),Q,undefined,0);}
export function plant(o,x,y,z,h,r,{fl=.17,heads=5,per=5}={}){const g=vary(col(Gs[r()*3|0]),r,.14),lx=(r()-.6)*.25*h,lz=(r()-.5)*.18*h;
  const seg=4;for(let i=0;i<seg;i++){const t=(i+.5)/seg;o.push(x+lx*t*t,y+h*t,z+lz*t*t,.035,h/seg*1.03,.035,g,undefined,undefined,.2);}
  for(let i=0;i<6;i++){E.set((r()-.5)*1.2,r()*6.28,.35+r()*.5);Q.setFromEuler(E);const a=r()*6.28,k=.12+r()*.08;o.push(x+Math.cos(a)*k,y+h*(.08+r()*.42),z+Math.sin(a)*k,.26*(.6+r()*.7),.02,.10,vary(g,r,.2),Q,undefined,.1);}
  for(let b=0;b<heads;b++){const a=r()*6.28,R=b?(.09+r()*.17):0,bh=b?h*(.68+r()*.27):h,bx=x+lx+Math.cos(a)*R,bz=z+lz+Math.sin(a)*R;
    if(b){E.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);Q.setFromEuler(E);o.push((bx+x+lx)/2,y+bh-.13,(bz+z+lz)/2,.022,.3,.022,g,Q,undefined,0);}
    for(let i=0;i<per;i++){const q=r()*6.28,m=fl*(.25+.4*r());flower(o,bx+Math.cos(q)*m,y+bh-i*fl*.32+r()*.03,bz+Math.sin(q)*m,fl*(.85+r()*.35),r);}
    o.push(bx,y+bh+fl*.25,bz,fl*.3,fl*.34,fl*.3,mix(col('#c9c22a'),g,r()*.5),undefined,undefined,.1);}}
