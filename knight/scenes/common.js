import {THREE,rng,clamp,lerp,smooth,fbm,vn} from './k.js';import {shots,hit,quint} from '/voxkit/src/anim.js';import {V} from './lib.js';
export {shots,hit,quint};
export const G=await fetch('/knight/audio/glyphs.json').then(r=>r.json());
export const ss=(a,b,t)=>smooth(a,b,t),win=(t,a,b,e=.25)=>smooth(a-e,a,t)*(1-smooth(b,b+e,t));
// pose keys: [t,{...}] eased from one to the next
export const posing=K=>t=>{let i=0;while(i<K.length-2&&K[i+1][0]<=t)i++;const A=K[i],B=K[i+1]||A,u=quint((t-A[0])/Math.max(1e-6,B[0]-A[0])),o={};for(const k in A[1]){const a=A[1][k],b=B[1][k]??a;if(Array.isArray(a))o[k]=a.map((v,j)=>lerp(v,b[j],u));else if(typeof a==='object'){o[k]={};for(const q of new Set([...Object.keys(a),...Object.keys(b)]))o[k][q]=lerp(a[q]||0,b[q]||0,u);}else o[k]=lerp(a,b,u);}return o;};
export const night=(S,o={})=>Object.assign(S,{top:'#020a2e',hor:'#1b3f9a',skyK:.9,low:'#070d2a',halo:.22,cl:.34,sun:[-.35,.55,-.62],sunC:'#9fc0ff',sunK:2.7,soft:.03,amb:.30,fog:.0052,fogC:'#122566',skyLight:.75,lens:.008,glow:.55,thr:.9,vig:1,shadow:8,shadowAt:[0,1,0],shutter:.55,ray:0,flash:0,stars:1,aurora:0,lampK:0,pts:[],ex:1},o);
export const frontal=(x,y,z,k=3.2,c='#7f9cff')=>[x,y,z,k,c];
