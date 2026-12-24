import * as THREE from 'three';
import {col,mix} from './util.js';
import {cornerAO} from './voxel.js';
// Shape Devanagari with the browser, then turn its pixels into cubes standing on (x,y,z).
export function voxelText(out,str,{x,y,z,cells=56,width,depth=5,r,face='#fffaf0',font='Nirmala UI',yaw=0}){const c=document.createElement('canvas');c.width=1400;c.height=700;const g=c.getContext('2d',{willReadFrequently:true});g.font=`700 400px "${font}"`;g.textBaseline='alphabetic';g.fillText(str,100,480);
  const d=g.getImageData(0,0,1400,700).data;let a=1400,b=0,t=700,u=0;for(let j=0;j<700;j++)for(let i=0;i<1400;i++)if(d[(j*1400+i)*4+3]>128){a=Math.min(a,i);b=Math.max(b,i);t=Math.min(t,j);u=Math.max(u,j);}
  const px=(b-a+1)/cells,rows=Math.round((u-t+1)/px),s=width/cells,on=[];for(let j=0;j<rows;j++){on.push([]);for(let i=0;i<cells;i++){let n=0;for(let q=0;q<9;q++){const X=Math.floor(a+(i+(q%3+.5)/3)*px),Y=Math.floor(t+(j+((q/3|0)+.5)/3)*px);n+=d[(Y*1400+X)*4+3]>128;}on[j].push(n>4);}}
  const cy=Math.cos(yaw),sy=Math.sin(yaw),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw);
  const sol=(i,j,k)=>k>=0&&k<depth&&j>=0&&j<rows&&i>=0&&i<cells&&on[rows-1-j][i];
  for(let j=0;j<rows;j++)for(let i=0;i<cells;i++)if(sol(i,j,0))for(let k=0;k<depth;k++){if(k>0&&k<depth-1&&sol(i-1,j,k)&&sol(i+1,j,k)&&sol(i,j-1,k)&&sol(i,j+1,k))continue;
    const v=r(),f=k===depth-1?(v-.5)*s*.5:0,w=mix(col(face),col('#d9e4f2'),r()*.35);const lx=(i+.5)*s-width/2,lz=(k+.5-depth/2)*s+f;out.push(x+lx*cy+lz*sy,y+(j+.5)*s,z-lx*sy+lz*cy,s,s,s,w,q,cornerAO(sol,i,j,k),.5,.012);}
  return{height:rows*s};}
