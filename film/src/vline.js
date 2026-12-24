import {clamp,lerp,smooth} from './util.js';
// THE VOICE LINE: his pitch on a held note, in semitones from its first steady pitch. Nulls filled, octave slips dropped, lightly smoothed.
export function heldPitch(v,a,b){const n=v.fps,raw=v.midi.slice(Math.round(a*n),Math.round(b*n)+1),val=raw.filter(x=>x!=null).slice().sort((p,q)=>p-q),med=val[val.length>>1];let m=raw.map(x=>x!=null&&Math.abs(x-med)<7.5?x:null);
  const id=m.map((x,i)=>x!=null?i:-1).filter(i=>i>=0);m=m.map((x,i)=>{if(x!=null)return x;const q=id.find(j=>j>i),p=[...id].reverse().find(j=>j<i);return p==null?m[q]:q==null?m[p]:lerp(m[p],m[q],(i-p)/(q-p));});
  const R=8,o=m.map((_,i)=>{let t=0,w=0;for(let k=-R;k<=R;k++){const j=clamp(i+k,0,m.length-1),g=Math.exp(-k*k/26);t+=m[j]*g;w+=g;}return t/w;}),i0=(()=>{for(let i=4;i+14<o.length;i++){const q=o.slice(i,i+14);if(Math.max(...q)-Math.min(...q)<.5)return i;}return 10;})(),st=o[i0+7];
  return t=>{const f=clamp((t-a)/(b-a))*(o.length-1),i=Math.floor(f),j=Math.min(i+1,o.length-1);return(o[i]+(o[j]-o[i])*(f-i)-st)*(i>=i0?1:0);};}

// the headline of a word: its height and its right end, in the word's own units
export function headline(B){const n=new Map();for(const b of B.boxes){const k=b.y.toFixed(4);n.set(k,(n.get(k)||0)+1);}let y=0,m=0;for(const[k,c]of n)if(c>m){m=c;y=+k;}return{y,x:Math.max(...B.boxes.filter(b=>Math.abs(b.y-y)<1e-3).map(b=>b.x))};}
