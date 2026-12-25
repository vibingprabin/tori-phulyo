// 50.75-52.75 New York, 1984. A painted carriage; the flame runs ahead of the train. Nobody looks at anybody. ON 52 the lamps die.
import {THREE,C,paper,rect,disc,group,text,card,flame,embers,ease,out,smooth,spring,ring,pulse,clamp,rng,noise,lerp,unlit,mat,PER} from '../kit.js';
import {person,hero} from '../people.js';
const HIT=52,FL=-6.2,CE=5.6,WX=5.3,END=-9;
export default{in:50.75,out:52.75,rig:{f:2.2,d:.6,hand:1.6,kick:1.6,carry:.35,bank:.03},
 cam:b=>{const a=out(50.75,51.6,b,3),c=Math.pow(clamp((b-52.05)/.7),1.8);return{p:[.25*Math.sin(b*3.1),lerp(-.6,.3,a)+.6*c,lerp(22,18.6,a)-13.5*c],t:[0,lerp(.4,-.1,a)+.9*c,-8],roll:.05*Math.sin(b*2.4)-.03,fov:lerp(50,46,a)};},
 build(){const g=new THREE.Group(),r=rng(84),car=new THREE.Group();g.add(car);
  const TAG=['#e23f8f','#2fb7c9','#f4efe0','#7ac143','#8a4fc0','#15131a','#f0d93a'];
  const graf=(w,h,base,n,sd)=>card(w,h,(q,W,H)=>{const r=rng(sd);q.fillStyle=base;q.fillRect(0,0,W,H);q.lineCap=q.lineJoin='round';for(let i=0;i<n;i++){const x0=r()*W,s=H*(.35+.5*r()),y0=H*(.25+.5*r()),col=TAG[r()*7|0];const path=()=>{q.beginPath();let x=x0,y=y0;q.moveTo(x,y);for(let k=0;k<7;k++){const nx=x+s*(.12+.28*a[k*2]),ny=y0+(k%2?1:-1)*s*(.2+.35*a[k*2+1]);q.bezierCurveTo(x+s*.3,y,nx-s*.35,ny,nx,ny);x=nx;y=ny;}};const a=[...Array(14)].map(()=>r());if(i<n*.45){path();q.strokeStyle='#15131a';q.lineWidth=s*.30;q.stroke();q.strokeStyle=col;q.lineWidth=s*.20;q.stroke();}else{path();q.strokeStyle=col;q.lineWidth=5+r()*7;q.stroke();}}},{px:48});
  // walls: lower panel, upper panel, pillars; the openings between them are the windows
  for(const k of[-1,1]){const lo=graf(38,4.6,'#8fa39a',46,k+5);lo.position.set(k*WX,FL+2.3,4);lo.rotation.y=-k*Math.PI/2;const up=graf(38,1.9,'#b9bfae',30,k+9);up.position.set(k*WX,CE-.95,4);up.rotation.y=-k*Math.PI/2;car.add(lo,up);for(let i=0;i<8;i++){const p=graf(1.5,5.4,'#9aa99c',7,i*3+k+20);p.position.set(k*WX,1.0,-14+i*5.2);p.rotation.y=-k*Math.PI/2;car.add(p);}}
  const fl0=new THREE.Mesh(new THREE.PlaneGeometry(WX*2,38),mat('#4a4650'));fl0.rotation.x=-Math.PI/2;fl0.position.set(0,FL,4);fl0.receiveShadow=true;const ce=graf(WX*2,38,'#c9c7b4',26,77);ce.rotation.x=Math.PI/2;ce.position.set(0,CE,4);car.add(fl0,ce);
  // end wall with the door window. Car number 1984: that year crime fear and painted trains were at their peak
  const ew=[graf(3.6,11.8,'#a7b3a4',10,31),graf(3.6,11.8,'#a7b3a4',10,32),graf(3.4,5.0,'#8fa39a',7,33),graf(3.4,1.9,'#c9c7b4',3,34)];ew[0].position.set(-3.5,-.3,END);ew[1].position.set(3.5,-.3,END);ew[2].position.set(0,FL+2.5,END);ew[3].position.set(0,CE-.95,END);car.add(...ew,rect(2.2,.8,'#15131a',{y:CE-.95,z:END+.05}),text('1984',{h:.55,color:C.white,y:CE-.95,z:END+.16,glow:.5}));
  car.add(paper('M-195 -270H195V270H-195ZM-165 -240V240H165V-240Z','#2c3134',{y:1.25,z:END+.05,depth:.2}));
  const tubes=[];for(let i=0;i<5;i++)for(const k of[-1,1]){const m=rect(.55,3.6,unlit('#eaf6e2',1),{});m.rotation.x=Math.PI/2;m.position.set(k*1.55,CE-.12,12-i*5.6);m.userData.own=[];m.castShadow=false;car.add(m);tubes.push(m);}
  for(const k of[-1,1]){const rail=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,38,8),mat('#c9cfd2'));rail.rotation.x=Math.PI/2;rail.position.set(k*2.75,CE-.75,4);car.add(rail);}
  for(const[x,z]of[[-1.9,-5.5],[1.9,-5.5]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,CE-FL,8),mat('#c9cfd2'));p.position.set(x,(CE+FL)/2,z);p.castShadow=true;car.add(p);}
  // free straps, all on one swing
  const strap=()=>group([paper('M-9 0H9V120H-9Z','#2a2624'),paper('M0 118L34 176H-34ZM0 136L-18 167H18Z','#e9e2cf',{z:.02,depth:.09})]),free=[];for(let i=2;i<7;i++)for(const k of[-1,1]){if((k<0&&(i===1||i===3))||(k>0&&(i===2||i===4)))continue;const s=strap();s.position.set(k*2.75,CE-.78,10.2-i*3.3);s.scale.setScalar(1.15);car.add(s);free.push(s);}
  // passengers. side = which way they look away; arm = the one that holds
  const P=[
   {p:person({skin:'#8a5636',hair:'#1c1412',hairStyle:'curly',coat:'#6a2f55',shirt:'#e9d9b8',pants:'#2b2440'}),x:-2.2,z:7.0,s:1.55,k:-1,arm:0,ph:0},
   {p:person({skin:'#d9a57c',hair:'#4a3a30',hairStyle:'side',coat:'#2a4a52',shirt:C.white,tie:'#7a1f2a',pants:'#22343a'}),x:2.25,z:5.4,s:1.55,k:1,arm:1,ph:1},
   {p:person({skin:'#e3b48f',hair:'#c9c2b6',hairStyle:'bob',coat:'#7a6a3a',shirt:'#d8c9a8',pants:'#4a3f36'}),x:-2.35,z:1.0,s:1.5,k:-1,arm:0,ph:2},
   {p:hero(35),x:2.35,z:-1.8,s:1.5,k:1,arm:1,ph:3}];
  for(const o of P){o.st=group([paper('M-9 0H9V100H-9Z','#2a2624'),],{});car.add(o.p,o.st);}
  car.traverse(o=>{if(o.material?.map&&o.geometry.type==='PlaneGeometry')o.castShadow=false;});
  const eyeM=new THREE.MeshStandardMaterial({color:C.white,roughness:.9,emissive:new THREE.Color('#dfe8ff')});for(const o of P)for(const e of o.p.face.children)if(e.userData.pu){e.children[0].material=eyeM;}
  // tunnel outside: ribs and lamps streaming past, the flame ahead
  const tun=rect(60,40,'#07070c',{z:-90});g.add(tun);const ribs=[];for(let i=0;i<9;i++){const m=paper('M-900 900V-800H900V900H420V-60C420 -420 -420 -420 -420 -60V900Z',i%2?'#1a1822':'#232030',{depth:.8});g.add(m);ribs.push(m);}
  const lamps=[];for(let i=0;i<10;i++)for(const k of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.5),unlit('#cfe6ff',2));m.userData.own=[];m.rotation.y=-k*Math.PI/2;g.add(m);lamps.push([m,k,i]);}
  const fl=flame(22),em=embers(26,{w:8,h:10,d:16,size:.06,rise:.5});g.add(fl,em);const v=new THREE.Vector3();
  return{group:g,update(b,S){const t=b*PER,sway=.16*Math.sin(b*3.6)+.10*noise(t*6),dark=b>=HIT?1:0,jolt=ring(b,HIT,{f:1.7,d:2.6});
    const fk=(i)=>dark?0:(noise(t*26,2+i%2)>.28||(b>51.42&&b<51.52)?.18:1),on=dark?0:.55*fk(0)+.45*fk(1);tubes.forEach((m,i)=>m.material.color.set('#eaf6e2').multiplyScalar(.07+1.5*fk(i>>1)));
    car.rotation.z=.012*Math.sin(b*5)+.02*jolt;free.forEach((s,i)=>{s.rotation.z=1.5*sway+.55*jolt+.05*noise(t*3+i);});
    P.forEach((o,i)=>{const {p,k,arm,s,z}=o,lag=.16*Math.sin(b*3.6-.45)*.5+.18*jolt,x=o.x+lag*.5,y=FL+2.62*s,turn=ease(51.96+.03*i,52.2+.03*i,b),ex=lerp(k,-k,turn),up=arm?2.78:-2.78,ot=arm?-.10:.10;const A=[[ot-.05,.25],[ot+.05,-.25]];A[arm]=[up-lag*.7,arm?.22:-.22];
     p.set({x,y,z,s,lean:-lag*.45,rot:0,arms:A,legs:[[-.13,.03],[.13,-.03]],headX:lerp(k*1.0,k*.55,ease(52.1,52.45,b)),head:k*-.05,headY:-.15,look:[ex,-.15+.35*turn],wide:1+.18*turn,brow:.2+.8*turn,browTilt:.75,mouth:turn>.5?'oh':'flat',blink:Math.max(0,1-Math.abs(b-51.98-.03*i)/.05)});
     p.updateMatrixWorld(true);p.hand(arm).getWorldPosition(v);car.worldToLocal(v);const rx=k*2.75,ry=CE-.75,dx=v.x-rx,dy=v.y-ry,L=Math.hypot(dx,dy);o.st.position.set(rx,ry,z+.05);o.st.rotation.z=Math.atan2(dx,-dy);o.st.scale.y=L;});
    const run=t*95;ribs.forEach((m,i)=>{const q=((i*8+run)%72);m.position.set(0,1,-90+q);});lamps.forEach(([m,k,i])=>{const q=((i*9+run*1.0)%90);m.position.set(k*8.2,2.0,-68+q+(k>0?4:0));});
    eyeM.emissiveIntensity=dark?.28*smooth(52,52.06,b)*(1-.85*smooth(52.35,52.52,b)):.05;const near=smooth(51.9,52.7,b),fz=lerp(-19,-17,near)+1.5*Math.sin(b*3);fl.set(b,{x:.35*Math.sin(b*4.1)*(1-near),y:-1.0+.1*Math.sin(b*7),z:fz,s:2.3+.3*near,k:1.15,lean:.25*noise(t*5)});em.set(b,.7);em.position.set(0,0,-14);
    const swp=.5+.5*Math.sin(run*.7);Object.assign(S,{bg:'#07070c',key:[-2,12,9],keyK:.12+2.1*on,keyC:'#e9f5dd',amb:(dark?1.15:.42)+.85*on,ambC:dark?'#7f9ae6':'#c3d8d0',ground:dark?'#3a4470':'#b4b4b8',fire:[0,1.2,-6],fireK:lerp(.8,1.9,dark)+.25*noise(t*14),lens:.05,focus:14,shadow:14,vig:1.1});}};}};
