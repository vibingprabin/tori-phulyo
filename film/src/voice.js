import {clamp} from './util.js';
// Pitch of the held note as a clean 0..1 curve over [a,b] seconds.
export function voiceCurve(v,a=31.76,b=35.73){let m=v.midi.slice(Math.round(a*v.fps),Math.round(b*v.fps)+1);
  const s=m.filter(x=>x!=null).slice().sort((p,q)=>p-q),med=s[s.length>>1];m=m.map(x=>x!=null&&Math.abs(x-med)<9?x:null);
  let last=-1;for(let i=0;i<m.length;i++)if(m[i]!=null){if(last<0)for(let k=0;k<i;k++)m[k]=m[i];else for(let k=last+1;k<i;k++)m[k]=m[last]+(m[i]-m[last])*(k-last)/(i-last);last=i;}
  for(let k=last+1;k<m.length;k++)m[k]=m[last];
  const R=7,o=m.map((_,i)=>{let t=0,w=0;for(let k=-R;k<=R;k++){const j=clamp(i+k,0,m.length-1),g=Math.exp(-k*k/18);t+=m[j]*g;w+=g;}return t/w;});
  const lo=Math.min(...o),hi=Math.max(...o);return u=>{const f=clamp(u)*(o.length-1),i=Math.floor(f),j=Math.min(i+1,o.length-1);return((o[i]+(o[j]-o[i])*(f-i))-lo)/(hi-lo);};}
