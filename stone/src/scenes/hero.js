// The key picture: the great flame on its black hill, a man in red and his stone below it.
import {THREE,fbm,clamp,smooth,lerp,rng} from '../kit.js';import {ash,rocks,sculpture} from '../world.js';import {makeMan} from '../man.js';
const TOP=9.2,SL=.60;
export const h=(x,z)=>{const dx=x-3.2,dz=z+3.5,d=Math.hypot(dx,dz*.8),c=TOP-SL*Math.max(0,Math.sqrt((d-4.2)*(d-4.2)+2.2)*.5+(d-4.2)*.5)*1.0;const far=-9+3.2*fbm(x*.02,z*.02,4,3)+9*Math.exp(-((x+60)**2/900+(z+150)**2/1500))+14*Math.exp(-((x-70)**2/1600+(z+210)**2/2500));const k=2.2,a=Math.max(c,far)+Math.max(0,k-Math.abs(c-far))**2/(4*k);return a+.45*fbm(x*.16,z*.16,4,11)*smooth(2,7,d)+.10*fbm(x*.7,z*.7,3,21);};
export default{in:0,out:144,rig:{hand:0,kick:0},build(){const g=new THREE.Group();g.add(ash(h,{at:[-1,2],near:20}));
    g.add(rocks(h,700,r=>{const x=-14+r()*30,z=-9+r()*24,s=.05+.38*Math.pow(r(),9);return Math.hypot(x+2,z-2.2)<2.4&&s>.09?[0,0,0]:[x,z,s];},{seed:4}));
    g.add(rocks(h,26,r=>{const x=-7+r()*16,z=11+r()*6;return[x,z,.25+.9*r()*r()];},{seed:9}),rocks(h,160,r=>[-90+r()*200,-40-r()*120,1+3*r()*r()],{seed:12}));
    const F=sculpture();F.material.userData.wantsEnv=true;F.scale.setScalar(7.0);F.position.set(2.5,h(2.5,-3.6)-.30,-3.6);F.rotation.y=-.12;g.add(F);
    const st=sculpture();st.material.userData.wantsEnv=true;g.add(st);const man=makeMan();g.add(man);
    return{group:g,man,update(b,S){F.set({k:0,cold:0,heat:.12});
      const x=-3.35,z=1.6,up=Math.atan(SL*.93),dir=[Math.cos(.25),0,-Math.sin(.25)],yaw=Math.PI/2+.25,P=s=>[x+dir[0]*s,h(x+dir[0]*s,z+dir[2]*s),z+dir[2]*s];
      const R=.80;st.scale.setScalar(2.05);st.rotation.y=2.6;st.set({k:1,cold:1,heat:0});const c=P(1.30);st.position.set(c[0],c[1]-.12,c[2]);const C=[c[0],c[1]+R*.98,c[2]];
      const f1=P(-.28),f2=P(-.95),hp=P(-.36);const sd=[-dir[2],0,dir[0]]; // to his right
      const hand=(s,y)=>{const n=[dir[0]*.80+sd[0]*s*.42,y,dir[2]*.80+sd[2]*s*.42],l=Math.hypot(...n);return n.map(q=>q/l);};
      const mkH=(s,y)=>{const n=hand(s,y),r=R*1.0,o=[C[0]-n[0]*r,C[1]-n[1]*r,C[2]-n[2]*r],N=new THREE.Vector3(...n),d=new THREE.Vector3(0,1,0).addScaledVector(N,-N.y);d.normalize();const w=new THREE.Vector3(...o).addScaledVector(d,-.10).addScaledVector(N,-.035);return{p:w,n:N,d,curl:.12,spread:1,reach:1};};
      man.set({root:[hp[0],hp[1]+.80,hp[2]],yaw,lean:.62,spine:{bend:.18},head:{pitch:.30},hands:{L:mkH(1,-.02),R:mkH(-1,-.12)},feet:{L:{p:f1,pitch:-up*.8},R:{p:f2,pitch:.35,toe:.5}},face:{'eyebrows-left-down':.6,'eyebrows-right-down':.6,'eye-left-slit':.4,'eye-right-slit':.4}});
      Object.assign(S,{sun:[-7,5.2,6.5],sunK:2.9,shadow:17,shadowAt:[0,5,0],lens:.012,focus:null});}};},
  cut:1,cam:b=>b<8?{p:[-1.2,4.4,27.5],t:[.35,8.6,0],fov:37}:b<16?{p:[-4.3,7.2,6.2],t:[-3.1,6.75,1.4],fov:36}:{p:[-1.9,8.2,3.6],t:[-3.0,7.55,1.7],fov:24}};
