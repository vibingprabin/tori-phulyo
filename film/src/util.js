import * as THREE from 'three';
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
export function hash(x,y=0,z=0){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
const sm=t=>t*t*(3-2*t);
export function noise(x,y,s=0){const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);const a=hash(i,j,s),b=hash(i+1,j,s),c=hash(i,j+1,s),d=hash(i+1,j+1,s);return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1;}
export function fbm(x,y,s=0,o=4){let v=0,a=.5;for(let k=0;k<o;k++){v+=a*noise(x,y,s+k);x*=2.03;y*=2.03;a*=.5;}return v;}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>sm(clamp((x-a)/(b-a)));
const cache=new Map();
export function col(hex){let c=cache.get(hex);if(!c){const k=new THREE.Color(hex);c=[k.r,k.g,k.b];cache.set(hex,c);}return c;}
export const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
export function vary(c,r,amt=.1){const k=1+(r()-.5)*2*amt,w=(r()-.5)*amt*.5;return[c[0]*k*(1+w),c[1]*k,c[2]*k*(1-w)];}
// Camera model shared by layout and rendering: 1080x1920, vertical fov 50, horizon at pixel row HZ.
export const FPX=960/Math.tan(25*Math.PI/180),HZ=760;
export const wx=(px,z)=>(px-540)/FPX*Math.abs(z);
export const wy=(py,z)=>(HZ-py)/FPX*Math.abs(z);
