// 49.75-50.75 Twelve frames. A chalk hopscotch in a street between tall houses; ON 50 the ground splits through it and the fire runs away from us.
import {THREE,C,paper,rect,disc,group,text,flame,sparks,embers,smooth,out,spring,ring,pulse,clamp,rng,noise,lerp,unlit,mat,PER} from '../kit.js';
const HIT=50,N=26,Z0=15,DZ=2.9;
const cz=b=>lerp(13.5,3.5,(b-49.75)/1);
export default{in:49.75,out:50.75,rig:{f:3.2,d:.6,hand:1,kick:2.2,carry:.2},
 cam:b=>{const z=cz(b);return{p:[.2,8.2-2.2*smooth(49.75,50.7,b),z+3],t:[0,2.4,z-13],roll:.05*smooth(49.95,50.2,b),fov:48};},
 build(){const g=new THREE.Group(),r=rng(86);
  // chalk drawing, mapped on the ground: x -5..5, z -25..15
  const c=document.createElement('canvas');c.width=512;c.height=2048;const q=c.getContext('2d'),X=x=>(x+5)*51.2,Z=z=>(z+25)*51.2;q.fillStyle='#4a4c63';q.fillRect(0,0,512,2048);for(let i=0;i<5000;i++){q.fillStyle=r()>.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.08)';q.fillRect(r()*512,r()*2048,2+r()*5,2+r()*5);}
  q.strokeStyle=q.fillStyle='#f6f0df';q.lineWidth=11;q.textAlign='center';q.textBaseline='middle';q.font='100px Impact';let z=8;const box=(x,n)=>{q.strokeRect(X(x),Z(z),2.7*51.2,2.7*51.2);q.fillText(n,X(x+1.35),Z(z+1.4));};let n=1;for(const two of[0,0,1,0,1,0,1]){if(two){box(-2.7,n++);box(0,n++);}else box(-1.35,n++);z-=2.7;}q.beginPath();q.arc(X(0),Z(z+2.7),2.0*51.2,Math.PI,0);q.stroke();
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;tx.wrapS=tx.wrapT=THREE.ClampToEdgeWrapping;const top=new THREE.MeshStandardMaterial({map:tx,roughness:.95,side:THREE.DoubleSide}),wall=new THREE.MeshStandardMaterial({color:'#7a3a24',roughness:1,side:THREE.DoubleSide});
  const cx=i=>i===0?-.5:(i%2?1:-1)*(.55+.75*Math.abs(Math.sin(i*2.7)))*(1-.35*i/N),slabs=[];
  for(let i=0;i<N;i++)for(const k of[-1,1]){const za=Z0-i*DZ,zb=za-DZ,xa=cx(i),xb=cx(i+1),xo=k*16,H=1.7,V=[[xo,0,za],[xa,0,za],[xb,0,zb],[xo,0,zb]],uv=([x,,z])=>[(x+5)/10,1-(z+25)/40],tri=(ps)=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(ps.flat(),3));G.setAttribute('uv',new THREE.Float32BufferAttribute(ps.flatMap(uv),2));G.computeVertexNormals();return G;};
    const o=k<0?[0,1,2,0,2,3]:[0,2,1,0,3,2],T=new THREE.Mesh(tri(o.map(j=>V[j])),top),dn=p=>[p[0]+k*.35,-H,p[2]],a=V[1],d=V[2],W=new THREE.Mesh(tri([a,dn(a),d,d,dn(a),dn(d)]),wall),e=V[0],W2=new THREE.Mesh(tri([a,e,dn(a),e,[e[0],-H,e[2]],dn(a)]),wall);for(const m of[T,W,W2]){m.receiveShadow=true;}const p=group([T,W,W2]);g.add(p);slabs.push({p,k,i,za});}
  const own=group([]);slabs[0].p.children[0].userData.own=[tx];
  const bed=new THREE.Mesh(new THREE.PlaneGeometry(14,64),unlit('#ff5a10',1.7));bed.rotation.x=-Math.PI/2;bed.position.set(0,-2.2,-17);bed.userData.own=[];g.add(bed);const core=new THREE.Mesh(new THREE.PlaneGeometry(1.0,64),unlit('#ffd060',2.6));core.rotation.x=-Math.PI/2;core.position.set(0,-2.0,-17);core.userData.own=[];g.add(core);
  // houses, cut like a toy theatre, each row farther away. The first one on the left is number 1986
  g.add(rect(200,120,'#6272b4',{z:-85,y:30}));const HC=['#2b3566','#34407a','#3f4d8c','#4b5a9c'],houses=[];
  for(let i=0;i<9;i++)for(const k of[-1,1]){const w=11,h=17+r()*9+i*1.2,z=5-i*8,h0=group([],{x:k*(4.9+w/2+.3*(i%2)),y:-.1,z}),col=HC[Math.min(3,i>>1)];h0.add(paper(`M${-w*50} 0V${-h*100}H${w*50}V0Z`,col,{depth:.4}),paper(`M${-w*50-45} ${-h*100}H${w*50+45}V${-h*100-70}H${-w*50-45}Z`,col,{depth:.6,z:-.05}));
   for(let y=3;y<h-2;y+=3.3)for(let x=0;x<3;x++){const lit=r()<.16&&i<6;h0.add(rect(1.35,2.0,lit?'#ecd9a0':'#1a2148',{x:-k*(w/2-1.35-x*2.5),y,z:.46,depth:.03,glow:lit?.5:0}));}
   if(i===1&&k<0)h0.add(rect(1.5,.62,C.cream,{x:w/2-1.35,y:5.0,z:.55}),text('1986',{h:.42,x:w/2-1.35,y:5.0,z:.65}));g.add(h0);houses.push({h0,k,i});}
  const fls=[0,1,2,3,4].map(i=>{const f=flame(30+i);g.add(f);return f;}),run=flame(21),sp=sparks({at:HIT,n:46,v:10,up:19,g:14,size:.032,seed:4}),em=embers(60,{w:12,h:20,d:30,size:.06,rise:5});g.add(run,sp,em);
  return{group:g,update(b,S){const t=b*PER,head=lerp(12,-46,Math.pow(clamp((b-49.62)/1.1),.8));
    slabs.forEach(({p,k,i,za})=>{const at=HIT-.17+i*.016,hair=.10*smooth(0,3,za-head),o=hair+(1.35+.75*Math.abs(Math.sin(i*1.9)))*(1-.45*i/N)*spring(b,at-.03,{f:1.5,d:.42}),rk=ring(b,at,{f:2.4,d:3});p.position.set(k*o,.0+.35*rk*(1+.5*Math.sin(i*2.3)),0);p.rotation.z=-k*(.035*spring(b,at,{f:1.2,d:.4})*(1+.25*Math.sin(i*3.1)));p.rotation.z*=-1;});
    houses.forEach(({h0,k,i})=>{const at=HIT+.03+i*.03,q=spring(b,at,{f:1.2,d:.35});h0.rotation.z=-k*.075*q;h0.position.y=-.1+.5*Math.abs(ring(b,at,{f:1.5,d:3}));});
    const up=smooth(HIT-.02,HIT+.25,b);fls.forEach((f,i)=>f.set(b,{x:.35*Math.sin(i*2.1),y:-2.3,z:-1-i*8,s:up*(1.5+.4*(i%2)+i*.25)+.001,k:1+.3*noise(t*6+i),lean:.2*Math.sin(i*2)}));
    run.set(b,{x:.2,y:-.4,z:head,s:2.2+.055*Math.max(0,-head),k:1.15,lean:0});sp.set(b,{x:0,y:.3,z:3});em.set(b,up);em.position.set(0,8,-6);
    Object.assign(S,{bg:'#6272b4',key:[-7,14,8],keyK:1.3,keyC:'#a9bdf5',amb:1.05,ambC:'#9fb0e6',ground:'#6a3a3a',fire:[0,1.2+1.2*up,cz(b)-8],fireK:.8+2.2*up*(.85+.15*noise(t*12)),lens:.03,shadow:22,shutter:.45,flash:.16*pulse(b,HIT,8),flashC:'#ffcf80'});}};}};
