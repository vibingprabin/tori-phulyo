// The treadmill. One scene per lap, the same four beats every time, only bigger. The camera is the guitar: it holds with the held notes,
// drops a step on each step down, FALLS with the stone on the whammy dive and shoots up the next hill on the rocket back.
import {THREE,fbm,clamp,smooth,lerp,rng,gtr,key,pulse,shake,secOf,music,n1} from '../kit.js';import {ash,rocks,sculpture,hit,dust,burst,setStone,MID} from '../world.js';import {makeMan} from '../man.js';import {path,push,stand} from '../act.js';
const FH=[1.45,2.9,6.0,12.5];
export const lap=i=>{const f=FH[i],Z=Math.max(f,2.0),off=4*i,seed=i*31+5,TOPR=.62*f+1.5,SL=.62,DP=2.6*Z+2;
  const h=(x,z)=>{const d=Math.sqrt(x*x+z*z*.75+.01),q=d-TOPR,c=-SL*(Math.sqrt(q*q+1.2+.05*Z*Z)+q)*.5,fl=-DP+.05*Z*fbm(x/Z*.5,z/Z*.5,4,seed),k=.6*Z,a=Math.max(c,fl)+Math.max(0,k-Math.abs(c-fl))**2/(4*k);
    return a+.05*Z*fbm(x/Z*1.3,z/Z*1.3,4,seed+3)*smooth(.6,1.6,d/TOPR)+.05*fbm(x*.9,z*.9,3,seed+9);};
  const wrap=b=>b>70?b-144:b;
  // where he stands and what his palm meets (worked out once from the real shape)
  let G0=null;const geo=()=>{if(G0)return G0;const T=sculpture();T.scale.setScalar(f/1.2);const y0=h(0,0)-.03*f;T.position.set(0,y0,0);T.rotation.y=-.25;const yaw=Math.PI/2+[-.30,-.12,.25,.52][i],d=[Math.sin(yaw),0,Math.cos(yaw)],aim=[-.13*f,0,.02*f],q=[aim[0]-d[0]*(.45*f+.5),aim[2]-d[2]*(.45*f+.5)],ty=h(...q)+Math.min(1.36,.60*f);const c=hit(T,[aim[0]-d[0]*3*f,ty,aim[2]-d[2]*3*f],d)||[new THREE.Vector3(aim[0],ty,aim[2]),new THREE.Vector3(-d[0],0,-d[2])];
    const P=path(h,[c[0].x-d[0]*.58-d[2]*-.16*1,c[0].z-d[2]*.58+(-d[0])*-.16*-1],yaw),e=P.at(0);return G0={y0,yaw,d,tp:c[0],tn:c[1].clone().negate(),P,gy:e[1],e};};
  return{in:i?off-1.62:0,out:off+2.38,rig:{f:11,d:.95,hand:.25,kick:0,bank:0},lap:i,h,
    build(){const g=new THREE.Group();g.add(ash(h,{at:[-.6*Z,.4*Z],near:3.2*Z+4}));
      const R0=rng(seed);g.add(rocks(h,420,r=>{const a=r()*6.28,d=(1.0+3.4*Math.pow(r(),.7))*(TOPR+.4*Z),x=Math.cos(a)*d,z=Math.sin(a)*d,s=.04+(.05+.07*Z)*Math.pow(r(),6);return(z>0&&z<2.2*Z&&s>.12&&Math.abs(x+.3*Z)<1.5*Z)||(Math.abs(z)<1.2&&s>.08)?[0,0,0]:[x,z,s];},{seed}));
      g.add(rocks(h,120,r=>[(r()-.5)*40*Z,-6*Z-r()*30*Z,Z*(.2+1.3*r()*r())],{seed:seed+1}));
      const F=sculpture(),st=sculpture(),man=makeMan();F.material.userData.wantsEnv=st.material.userData.wantsEnv=true;
      const{y0,tp,tn,P}=geo();F.scale.setScalar(f/1.2);F.position.set(0,y0,0);F.rotation.y=-.25;F.set({k:0});g.add(F,st,man);
      const sr=.62+.10*i,sc=sr/.385,S0=secOf(off+.001)-(i?0:0),tb=secOf(off+2.38),bot=[TOPR+DP/SL*.8,0];
      const D=dust([...burst(S0-.90,[P.at(-2.4)[0],P.at(-2.4)[1],P.at(-2.4)[2]],{n:12,s0:.2,s1:1.3,k:.35,seed}),...burst(S0+.004,tp.toArray(),{n:8,v:.8,up:.5,s0:.05,s1:.5,k:.22,seed:seed+1}),
        ...burst(secOf(off+1.5),[0,h(0,0),.2*f],{n:16,v:.5*f,up:.1*f,s0:.12*f,s1:.7*f,k:.42,seed:seed+2,spread:.7*f}),...burst(secOf(off+2.2),[TOPR+.4*Z,h(TOPR+.4*Z,0),0],{n:22,v:1.2*Z,up:.8*Z,s0:.3*Z,s1:1.9*Z,k:.7,seed:seed+3,spread:Z,dir:[2*Z,0,0]})]);g.add(D);
      return{group:g,update(b0,S){const b=wrap(b0),p=b-off,sec=i?secOf(b):secOf(b0)-(b0>70?79.4667:0);
        // the flame: alive, one shade colder on each step down, a stone on the second, gone on the dive
        const cold=p<.45?0:key(p,[[.45,0],[.62,.42,'o'],[1.42,.58],[1.62,1,'o'],[3,1]]),k=key(p,[[-2,0],[.48,0],[.95,.38,'o'],[1.42,.50],[1.80,1,'o'],[3,1]]);
        if(p<1.8){F.scale.setScalar(f/1.2);F.position.set(0,y0,0);F.rotation.set(0,-.25,0);F.set({k,cold,heat:p<0?.10+.05*music.guitar(b0):.10+1.1*pulse(p,0,3)*(1-cold)});}
        else{const q=clamp((p-1.95)/.43),e=Math.pow(q,2.4),x=e*(TOPR+DP/SL*.85),r=.385*f/1.2,c=[x,h(x,0)+r*.96,0];setStone(F,p<1.95?[0,y0+MID*f/1.2,0]:[x,lerp(y0+MID*f/1.2,c[1],Math.min(1,q*4)),0],[1,0,0],x/r*.9,f/1.2);F.set({k:1,cold:1});}
        // the old stone, pushed to the crest and left there
        const END=-2.55-.12*Z,arr=key(p,[[-1.7,END-3],[-.95,END-1.5,'l'],[-.48,END,'o'],[4,END]]),pushing=p<-.46,sx=arr+sr+.86,Q=P,sp=Q.at(sx,-(1.5+.25*sr)*smooth(-.56,-.22,p));
        setStone(st,[sp[0],sp[1]+sr*.93,sp[2]],Q.d,sx/sr,sc,1.3);st.set({k:1,cold:1});
        if(pushing)push(man,Q,arr,st,{t:sec,strain:1,stride:.85});
        else{const s=key(p,[[-.48,END],[-.04,0,'s'],[.50,0],[1.05,-[.12,.85,1.0,1.7][i],'o'],[4,-[.12,.85,1.0,1.7][i]]]),kk=key(p,[[-.45,0],[0,1,'s'],[.50,1],[.95,0],[4,0]]),sm=smooth(-.3,.12,p)*(1-smooth(.5,.8,p)),sd=smooth(.7,1.5,p);stand(man,P,s,{t:sec,touch:[tp,tn],k:kk,run:.8*(1-smooth(-.3,-.05,p)),look:[0,y0+f*(p<.6?.75:p<1.9?.45:.1)+(p<.3?.4:0),0],smile:sm,sad:sd,slump:.9*smooth(1.45,1.75,p),jaw:.2*sm});}
        D.set(sec,1);const a=.35+.0*i;
        Object.assign(S,{sun:[-5,5.0-.4*i,5.5],sunK:3.0,soft:.03,shadow:Math.min(30,1.9*Z+3.5),shadowAt:p<1.95?[-.25*Z,.3*Z,0]:[clamp((p-1.95)/.43)**2*4*Z,-.6*Z,0],lens:.006*Z,shutter:.62,cl:.5,fog:.006/Z+.0008,lamp:[tp.x-.35,tp.y+.25,tp.z+.6],lampK:(1-cold)*(p>-.1?7*f**.8*pulse(p,0,2.2)+.8:0)*(i>2?1.2:1),lampR:.12*f,lampC:'#ffb35c',ex:1.0});}};},
    cam(b0){const b=wrap(b0),p=b-off,m=.30*(gtr(b0)-.72),mz=Math.max(2.1,.95*f),A=(P,T,fov=36)=>[...P,...T,fov];
      // six places, all measured in "Z", so every lap is framed alike and only the man shrinks
      const{tp,e,gy,d}=geo(),X=tp.x,zt=tp.z,q=Z-2,E=-2.55-.12*Z,pu=k=>[e[0]+d[0]*k,h(e[0]+d[0]*k,e[2]+d[2]*k),e[2]+d[2]*k],a0=pu(E-1.2),a1=pu(E);
      const SHX=[.02,.10,.42,1.4][i],LX=[0,.60,1.0,1.7][i],kf=[[-1.65,A([-3.2*Z,-DP+.3*Z,3.4*Z],[-1.2*Z,-DP+1.2*Z,0],50)],[-1.38,A([.9*Z,.16*Z,3.2*Z],[0,.50*f,0],40),'o'],[-.92,A([.7*Z,.20*Z,3.0*Z],[0,.52*f,0],38),'l'],
        [-.74,A([a0[0]+1.3,a0[1]+.75,a0[2]+3.6+.12*Z],[a0[0]+.75,a0[1]+.80,a0[2]],40),'s'],[-.50,A([a1[0]+1.6,a1[1]+.95,a1[2]+3.5+.2*Z],[a1[0]+.9,a1[1]+.95,a1[2]],40),'o'],[-.05,A([X-SHX+.75+.22*q,gy+1.30,zt+2.15+.50*q],[X-SHX-.12+.10*q,gy+1.10+.12*q,zt],38),'s'],
        [.43,A([X-SHX+.62+.22*q,gy+1.34,zt+1.9+.47*q],[X-SHX-.12+.10*q,gy+1.14+.13*q,zt],36),'l'],[.52,A([X-LX*.7-SHX+.55+.45*q,gy+.95,zt+2.9+.95*q],[X-LX*.7-SHX+.10+.22*q,gy+.86+.17*q,zt],38),'s'],[1.42,A([X-LX-SHX+.50+.45*q,gy+.92,zt+3.0+1.0*q],[X-LX-SHX+.12+.22*q,gy+.84+.17*q,zt],38),'l'],
        [1.52,A([X-LX-SHX+.45+.55*q,gy+.50,zt+3.5+1.25*q],[X-LX-SHX+.22+.26*q,gy+.72+.10*q,zt],42),'s'],[2.12,A([X-LX-SHX+.50+.6*q,gy+.48,zt+3.6+1.3*q],[X-LX-SHX+.30+.28*q,gy+.68+.09*q,zt],42),'l'],[2.40,A([TOPR+1.7*Z,-DP+.55*Z,3.0*Z],[TOPR+2.6*Z,-DP+.1*Z,0],54),'i']];
      const c=key(p,kf),ro=(p>.5?.03:0)+(p>1.5?.05:0)+.5*pulse(p,2.0,9)*0+(p>2.12?.35*((p-2.12)/.26)**2:0)-(p<-1.38?.3*((-1.38-p)/.25):0),j=.012*Z*(shake(p,0,6,5)+shake(p,.5,6,5)+shake(p,1.5,6,5));
      // never under the ground, wherever the spring carries it
      {let m=-1e9;for(const[a,z]of[[0,0],[.35*Z,0],[-.35*Z,0],[0,.35*Z],[0,-.35*Z]])m=Math.max(m,h(c[0]+a,c[2]+z));const lo=m+.16*Z,k=.12*Z,dd=lo-c[1];c[1]+=dd>k?dd:dd>-k?(dd+k)**2/(4*k):0;}
      return{p:[c[0],c[1]+j,c[2]],t:[c[3],c[4]+j*.6,c[5]],fov:c[6]-2.5*pulse(p,0,5),roll:ro};}};};
