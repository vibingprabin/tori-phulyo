// The long climb. The guitar plays one higher note on every beat and slides back after each: he heaves on the note and slips on the slide.
import {THREE,fbm,clamp,smooth,lerp,rng,key,pulse,shake,secOf,music,n1} from '../kit.js';import {ash,rocks,sculpture,dust,burst,setStone} from '../world.js';import {makeMan} from '../man.js';import {path,push} from '../act.js';
const UP=.54,DN=.12,SR=1.02;                      // one step on every beat: left, right, left ...
export const h=(x,z)=>{const u=x+z*.10,k=clamp(u/16,-3,1.6),b=.52*u+(u>-20?.16*Math.max(0,u)**2/16:0);const top=30,c=u<34?b:0;const q=u-33,s=q>0?-0:0;const y=u<33?b:.52*33+.16*33*33/16+(1-Math.exp(-q*.9))*.9;return y+.55*fbm(x*.10,z*.10,4,7)+.10*fbm(x*.8,z*.8,3,9)-.010*Math.max(0,z-5)**2-.0016*z*z;};
export const step=b=>{let s=0,sl=0;for(let n=15;n<=26;n++){s+=UP*(1-(1-clamp((b-n+.10)/.50))**3);sl+=DN*smooth(n+.50,n+.88,b);}return[s-.95*2*UP,sl];};
const P=path(h,[0,0],Math.PI/2);
export const climb=(a,z,cam,o={})=>({in:a,out:z,rig:{f:3.4,d:.62,hand:.5,kick:.25,bank:.01,...(o.rig||{})},
  build(){const g=new THREE.Group();g.add(ash(h,{at:[o.at??5,o.wide?6:.6],near:o.wide?40:13}));
    g.add(rocks(h,520,r=>{const x=-14+r()*34,z=-12+r()*24,s=.04+.42*Math.pow(r(),7);return Math.abs(z-.2)<1.5+s*2||(z>-1&&z<9)?[0,0,0]:[x,z,s];},{seed:41}),rocks(h,130,r=>[-30+r()*62,-60+r()*48,.5+2.2*r()*r()],{seed:43}));
    const st=sculpture(),man=makeMan();st.material.userData.wantsEnv=true;g.add(st,man);let F=null;if(o.wide){F=sculpture();F.material.userData.wantsEnv=true;F.scale.setScalar(17);F.position.set(39,h(39,-3)-.4,-3);F.rotation.y=-.3;g.add(F);}
    const D=[];for(let n=15;n<=26;n++){const[s,l]=step(n+.6),q=P.at(s-l-.45,n%2?.12:-.12),w=P.at(s-l+1.45);D.push(...burst(secOf(n+.02),q,{n:7,v:.9,up:.6,s0:.06,s1:.75,k:.34,seed:n,dir:[-1.3,-.2,0]}),...burst(secOf(n+.55),w,{n:9,v:1.1,up:.5,s0:.10,s1:1.1,k:.36,seed:n+50,dir:[-.9,-.3,0],spread:.9}));}const du=dust(D);g.add(du);
    return{group:g,update(b,S){const[s,l]=step(b),t=secOf(b),f=((b%1)+1)%1,heave=pulse(b-Math.floor(b),0,2.2),slip=smooth(.48,.62,f)*(1-smooth(.85,1,f)),e=clamp((b-15)/11),c=P.at(s-l+SR+.62);
      setStone(st,[c[0],c[1]+SR*.93,c[2]],P.d,(s-l)/SR*.95,SR/.385,2.1);st.set({k:1,cold:1});
      push(man,P,s,st,{slide:l,strain:.62+.38*Math.max(heave,slip),t,stride:2*UP,lift:.17,off:-.20,low:.05+.05*slip,head:-.25*heave+.12*slip+(o.head||0),ash:.10+.28*e,cheek:o.cheek||0,face:{'mouth-open':.35*heave,'eye-left-closure':.7*slip,'eye-right-closure':.7*slip},hi:.05*Math.sin(b*3.1)});if(F)F.set({k:0,heat:.16+.3*music.guitar(b)});du.set(t);
      Object.assign(S,{sun:o.sun?(typeof o.sun==='function'?o.sun(b):o.sun):[-6,4.6,5.2],sunK:3.1,shadow:o.wide?34:5.5,shadowAt:o.wide?[18,10,0]:[c[0]-1,c[1]+.7,0],lens:o.lens??.02,shutter:.6,cl:.6,fog:.0035,...(o.S||{})});}};},
  cam(b){let m=0,w=0;for(let i=-6;i<=6;i++){const[s,l]=step(clamp(b+i/8,a-.8,z+.8));m+=s-l;w++;}const q=P.at(m/w),e=(b-a)/(z-a),f=((b%1)+1)%1,r=smooth(.5,.7,f)*(1-smooth(.85,1,f)),j=0;const c=cam(b,e);return{p:[q[0]+c.p[0],q[1]+c.p[1]+j,q[2]+c.p[2]],t:[q[0]+c.t[0],q[1]+c.t[1]+j,q[2]+c.t[2]],fov:c.fov,roll:c.roll||0};}});
