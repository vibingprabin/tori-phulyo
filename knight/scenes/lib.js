// Khat: the things of the film. Everything is a pure function of film seconds.
import {THREE,stuff,rng,clamp,lerp,smooth,fbm,vn,EDGE_} from './k.js';
import {meshVox,cubeMat,col} from '/voxkit/src/vox.js';import {ash} from '/voxkit/src/world.js';import {moon} from '/voxkit/src/town.js';import {figure,cloth,chain,REST} from '/voxkit/src/act.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=V(),S3=V();
export const put=(m,i,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{M4.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S3.set(sx,sy,sz));m.setMatrixAt(i,M4);};
export const glowMat=(o={})=>cubeMat({u:{gp:{value:o.power??1.5}},roughness:o.rough??.7,metalness:o.metal??0,body:`if(vR>2.){glow=col*gp*(vR-2.);col*=mix(1.,.35,clamp((vR-2.)*1.6,0.,1.));}`});
// n cubes that are placed one by one
export function inst(n,mat,colour,{glow=0,shadow=true}={}){const g=new THREE.BoxGeometry(1,1,1),r=rng(n+5);g.setAttribute('color',new THREE.Float32BufferAttribute(Array(72).fill(1),3));g.setAttribute('rnd',new THREE.InstancedBufferAttribute(new Float32Array([...Array(n)].map((_,i)=>glow?2+(typeof glow==='function'?glow(i):glow):r())),1));const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;m.castShadow=shadow&&!glow;m.receiveShadow=!glow;for(let i=0;i<n;i++){m.setColorAt(i,col(typeof colour==='function'?colour(i,r()):colour));put(m,i,0,-999,0,0,0,0);}return m;}
export const mesh=(cells,h,mat,o={})=>{const m=new THREE.Mesh(meshVox(cells,h,o),mat||cubeMat({roughness:.85}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m;};

// ---------------- flowers: thousands of them, in tiles, blooming along a front, swaying, ringing on a beat
const PETAL=[['#2f6cff','#4f8dff','#79aaff'],['#38b6ff','#6fd2ff','#a8e8ff'],['#9cc4ff','#cfe2ff','#f2f7ff'],['#4a54e8','#6a74ff','#98a0ff']];
function flowerGeo(lod,v){const r=rng(31+v*7+lod),L=[],p=PETAL[v],pk=()=>p[r()*3|0],g=(x,y,z,c,k=.55)=>L.push([x,y,z,col(c),2+k*(.75+.5*r())]),s=(x,y,z,c)=>L.push([x,y,z,col(c),r()]);
  if(lod===0){const h=8+(v%3)*2,lean=v%2?1:0;for(let y=0;y<h;y++)s(y>h*.6?lean:0,y,0,r()<.5?'#14324a':'#1b4258');s(1,3,0,'#1d4a5a');s(2,4,0,'#235565');s(-1,4,0,'#1d4a5a');s(-2,5,0,'#235565');s(0,2,1,'#17404f');s(0,3,2,'#235565');
    const x=lean;g(x,h,0,'#eaf6ff',1.5);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){g(x+a,h,b,p[0],.35);g(x+a*2,h+1,b*2,pk(),.6);if(v!==1)g(x+a*3,h+1,b*3,p[2],.9);}for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])g(x+a,h,b,pk(),.45);if(v===2)for(const[a,b]of[[2,1],[1,2],[-2,1],[-1,2],[2,-1],[1,-2],[-2,-1],[-1,-2]])g(x+a,h+1,b,p[1],.55);return meshVox(L,.022,{seed:v+2});}
  if(lod===1){s(0,0,0,'#14324a');s(0,1,0,'#1b4258');s(0,2,0,'#1b4258');g(0,3,0,'#dff1ff',1.0);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])g(a,3,b,pk(),.62);return meshVox(L,.058,{seed:v+2});}
  g(0,1,0,'#cfe6ff',.9);g(1,1,0,p[1],.6);g(-1,1,0,p[0],.55);g(0,1,1,p[1],.55);s(0,0,0,'#102a40');return meshVox(L,.13,{seed:v+2});}
export function flowerMat(){const u={uT:{value:0},uCx:{value:0},uCz:{value:0},uR:{value:1e5},uW:{value:3},uWind:{value:.9},uRing:{value:-99},uPow:{value:1.6},uPale:{value:0},uTint:{value:0}};
  const m=cubeMat({u,roughness:.75,body:`if(vR>2.){vec3 c2=mix(col,vec3(1.,.88,.66)*dot(col,vec3(.3,.5,.2))*1.5,uPale);float rg=exp(-pow((vD-uRing)*.8,2.));glow=c2*uPow*(vR-2.)*(1.+rg*3.+vFr*2.5);col=c2*.4;}`}),f=m.onBeforeCompile;
  m.onBeforeCompile=s=>{f(s);s.vertexShader='uniform float uT,uCx,uCz,uR,uW,uWind;varying float vD;varying float vFr;\n'+s.vertexShader.replace('vR=rnd;vU=uv;',`vR=rnd;vU=uv;
    #ifdef USE_INSTANCING
    {vec3 ip=instanceMatrix[3].xyz;vec3 w0=(modelMatrix*vec4(ip,1.)).xyz;float d=length(w0.xz-vec2(uCx,uCz));float jit=fract(sin(dot(ip.xz,vec2(12.9,78.2)))*437.5);float g=clamp((uR-d)/uW-jit*.35,0.,1.);vD=d;vFr=g*(1.-g)*3.;float gs=g*g*(3.-2.*g)+.35*sin(g*3.14159)*g;transformed*=gs;
    float h=max(transformed.y,0.),ph=ip.x*1.7+ip.z*2.3;transformed.x+=(sin(uT*1.7+ph*.3+w0.x*.45)+.35*sin(uT*3.9+ph))*h*h*uWind;transformed.z+=cos(uT*1.3+ph*.5+w0.z*.4)*h*h*uWind*.6;}
    #else
    vD=0.;vFr=0.;
    #endif`);s.fragmentShader='varying float vD;varying float vFr;\n'+s.fragmentShader;};
  m.customProgramCacheKey=()=>'khatflower';m.userData.u=u;return m;}
const GEO={};const geo=(l,v)=>GEO[l+'.'+v]||(GEO[l+'.'+v]=flowerGeo(l,v));
// bands: [[lod, rMin, rMax, spacing, size]] around the points of `path` (the places the camera and people are)
export function field(mat,{path=[[0,0]],bands,height=()=>0,mask=()=>1,seed=4,bounds=[-160,160,-260,40],tile=9,big=[]}){const G=new THREE.Group(),r=rng(seed),T=new Map(),tint=[[1,1,1],[.82,.9,1.05],[1.15,1.08,1],[.7,.8,1.1],[.95,1.1,1.1]];
  const near=(x,z)=>{let d=1e9;for(const p of path){const q=Math.hypot(x-p[0],z-p[1]);if(q<d)d=q;}return d;};
  for(const[lod,r0,r1,sp,size=1]of bands){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of path){x0=Math.min(x0,p[0]-r1);x1=Math.max(x1,p[0]+r1);z0=Math.min(z0,p[1]-r1);z1=Math.max(z1,p[1]+r1);}x0=Math.max(x0,bounds[0]);x1=Math.min(x1,bounds[1]);z0=Math.max(z0,bounds[2]);z1=Math.min(z1,bounds[3]);
    for(let x=x0;x<x1;x+=sp)for(let z=z0;z<z1;z+=sp){const px=x+(r()-.5)*sp*1.1,pz=z+(r()-.5)*sp*1.1,d=near(px,pz),a=r(),b=r(),c=r();if(d<r0||d>=r1)continue;const patch=fbm(px*.13,pz*.13,3,seed+9);if(a>mask(px,pz)*(.72+patch*1.1))continue;const v=clamp(Math.floor((fbm(px*.06,pz*.06,3,seed+3)*1.6+.5)*4+(b-.5)*1.3),0,3);const k=lod+'|'+v+'|'+Math.floor(px/(tile*(lod+1)))+'|'+Math.floor(pz/(tile*(lod+1)));if(!T.has(k))T.set(k,[]);T.get(k).push([px,height(px,pz),pz,size*(.7+.6*c),b*6.28,tint[c*5|0]]);}}
  for(const[bx,bz,n,rad,sz]of big)for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*rad,px=bx+Math.cos(a)*d,pz=bz+Math.sin(a)*d,k='0|'+(r()*2|0)+'|big'+bx+'|'+bz;if(!T.has(k))T.set(k,[]);T.get(k).push([px,height(px,pz)-.02,pz,sz*(.35+.7*r()),r()*6.28,[1,1,1]]);}
  const c=new THREE.Color();for(const[k,L]of T){const[lod,v]=k.split('|').map(Number),m=new THREE.InstancedMesh(geo(lod,v),mat,L.length);L.forEach((p,i)=>{put(m,i,p[0],p[1],p[2],p[3],p[3],p[3],0,p[4],0);m.setColorAt(i,c.setRGB(...p[5]));});m.castShadow=false;m.receiveShadow=true;m.computeBoundingSphere();m.boundingSphere.radius+=1;G.add(m);}
  return G;}

// ---------------- land, mountains, moon, trees
export function ground(h,{pal,at=[0,0],near=24,far=420,c=.3,snow=0}={}){const m=ash(h,{at,near,far,c,pal:pal.map(col)});if(snow){const A=m.instanceMatrix.array,K=m.instanceColor.array,W=col('#a9c4ff');for(let i=0;i<A.length/16;i++){const top=A[i*16+13]+A[i*16+5]/2,k=smooth(snow,snow+9,top+4*vn(A[i*16+12]*.2,A[i*16+14]*.2,5));K[i*3]=lerp(K[i*3],W.r,k);K[i*3+1]=lerp(K[i*3+1],W.g,k);K[i*3+2]=lerp(K[i*3+2],W.b,k);}}return m;}
export function theMoon(R=30,c=1.1){const G=moon(R,c);G.children[0].material.fog=false;return G;}
export function pines(list){const L=[],r=rng(12);for(let j=0;j<22;j++){const w=j<3?0:Math.max(0,Math.round((22-j)*.28+(j%3===0?1.2:0)));for(let x=-w;x<=w;x++)for(let z=-w;z<=w;z++)if(Math.abs(x)+Math.abs(z)<=w+.5&&(Math.abs(x)+Math.abs(z)>=w-1||j>19))L.push([x,j,z,col(r()<.5?'#0a1630':'#0d1d3c')]);if(j<3)L.push([0,j,0,col('#141026')]);}
  const g=meshVox(L,.34,{seed:3}),m=new THREE.InstancedMesh(g,cubeMat({roughness:.95}),list.length);list.forEach((p,i)=>put(m,i,p[0],p[1],p[2],p[3],p[3],p[3],0,i,0));m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();return m;}
// broken walls, arches and standing stones
export function ruin(kind,seed=1){const r=rng(seed),L=[],C=['#3a4474','#2e3860','#46528a','#283052'],c=()=>col(C[r()*4|0]);
  if(kind==='arch'){for(let x=-14;x<=14;x++)for(let y=0;y<30;y++)for(let z=-1;z<=1;z++){const pil=Math.abs(x)>=9&&y<18,arc=y>=18&&Math.hypot(x,y-18)<=14&&Math.hypot(x,y-18)>=9;if((pil||arc)&&r()>(y>22?.22:.03))L.push([x,y,z,c()]);}}
  else if(kind==='stone'){for(let y=0;y<16;y++){const w=3-y*.14;for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++)if(Math.abs(x)<w+r()*.8&&Math.abs(z)<w*.6+r()*.6)L.push([x,y,z,c()]);}}
  else{for(let x=-10;x<=10;x++){const h=4+Math.floor(8*Math.max(0,fbm(x*.21,seed,3,2)+.4));for(let y=0;y<h;y++)for(let z=0;z<2;z++)if(r()>.04)L.push([x,y,z,c()]);}}
  return mesh(L,.22,cubeMat({roughness:.95}),{seed});}
// a torn war banner on a leaning pole
export function banner(){const G=new THREE.Group(),L=[];for(let y=0;y<46;y++)L.push([0,y,0,col('#241c2c')]);L.push([0,46,0,col('#8b93b8')]);G.add(mesh(L,.055));const n=12*20,c=inst(n,cubeMat({roughness:.9}),(i,q)=>q<.2?'#22285a':'#1a2048');G.add(c);G.set=(t,ph=0)=>{let k=0;for(let i=0;i<12;i++)for(let j=0;j<20;j++){const u=i/12,tear=j>13&&(Math.sin(i*2.7+ph*3)+1)*4>19-j;put(c,k++,.04+u*.66,2.45-j*.055-u*.12+.03*Math.sin(t*3+u*5+ph),Math.sin(t*4.2-u*6+j*.25+ph)*.14*u,tear?0:.058,tear?0:.058,.012,0,Math.cos(t*4.2-u*6+ph)*.5*u,0);}c.instanceMatrix.needsUpdate=true;};G.set(0);return G;}

// ---------------- small living things
export function motes(n,{box=[24,7,30],at=[0,0,0],size=.022,colour='#bfe4ff',power=1.6,speed=.25,up=.12,seed=3}={}){const r=rng(seed),H=[...Array(n)].map(()=>[r(),r(),r(),r(),r()]),m=inst(n,glowMat({power}),colour,{glow:.9});m.set=(t,c=at,k=1)=>{H.forEach((h,i)=>{const y=((h[1]+t*up*(.4+h[3])/box[1])%1+1)%1,x=(((h[0]+t*speed*.02*(h[4]-.5))%1)+1)%1,s=size*(.5+h[3])*k*Math.sin(Math.PI*y)*(.65+.35*Math.sin(t*(2+4*h[4])+i));put(m,i,c[0]+(x-.5)*box[0]+.35*Math.sin(t*.7+h[3]*30),c[1]+y*box[1],c[2]+(h[2]-.5)*box[2]+.35*Math.cos(t*.6+h[4]*30),s,s,s);});m.instanceMatrix.needsUpdate=true;return m;};return m;}
// petals torn loose and carried round a place
export function petals(n,{seed=8,colour=['#4f8dff','#9cc4ff','#e8f2ff','#6fd2ff'],size=.05,power=.8}={}){const r=rng(seed),H=[...Array(n)].map(()=>[r(),r(),r(),r(),r(),r()]),m=inst(n,glowMat({power}),(i)=>colour[i%colour.length],{glow:.55});
  // vortex: k 0..1 how much is in the air; c centre; rad, height, spin
  m.set=(t,c,{k=1,rad=8,ht=6,spin=.5,rise=.09,burst=0}={})=>{H.forEach((h,i)=>{if(h[5]>k){put(m,i,0,-99,0,0,0,0);return;}const y=((h[1]+t*rise*(.5+h[2]))%1+1)%1,a=h[0]*6.283+t*spin*(.6+h[3])+y*3,rr=rad*(.15+.85*Math.sqrt(h[4]))*(.55+.6*y)+burst*h[2]*6,s=size*(.55+h[3])*Math.min(1,Math.sin(Math.PI*y)*3);put(m,i,c[0]+Math.cos(a)*rr,c[1]+y*ht+.2*Math.sin(t*2+h[2]*20),c[2]+Math.sin(a)*rr,s,s*.22,s*.8,t*(1+h[2]*3)+h[0]*6,a,t*(h[3]*2));});m.instanceMatrix.needsUpdate=true;return m;};return m;}
// birds folded from letters
export function birds(n,{seed=5}={}){const r=rng(seed),H=[...Array(n)].map(()=>[r(),r(),r(),r()]),m=inst(n*9,glowMat({power:.55}),'#fff0d2',{glow:.6});m.set=(t,path,{k=1,spread=3,size=.09}={})=>{H.forEach((h,i)=>{const p=path(t-h[0]*1.6,h),f=Math.sin(t*(9+3*h[1])+h[2]*6)*.8,q=path(t-h[0]*1.6+.05,h),yaw=Math.atan2(q[0]-p[0],q[2]-p[2]),s=size*(.7+.6*h[3])*k,cy=Math.cos(yaw),sy=Math.sin(yaw),ox=(h[1]-.5)*spread,oy=(h[2]-.5)*spread*.6;const at=(j,x,y,z,a,b,c,rz=0)=>put(m,i*9+j,p[0]+ox+x*cy+z*sy,p[1]+oy+y,p[2]-x*sy+z*cy,a,b,c,0,yaw,rz);
    at(0,0,0,0,s*.5,s*.5,s*2.2);at(1,0,s*.3,s*1.4,s*.4,s*.4,s*.6);at(2,0,s*.4,-s*1.4,s*.3,s*.5,s*.7);for(let j=0;j<3;j++){const d=(j+.6)*s*1.05,w=s*(1.7-j*.45);at(3+j,d,Math.sin(f)*d*.9,0,s*1.1,s*.16,w,f);at(6+j,-d,Math.sin(f)*d*.9,0,s*1.1,s*.16,w,-f);}});m.instanceMatrix.needsUpdate=true;return m;};return m;}

// ---------------- words of the song, built from cubes
export function word(rows,{size=.1,colour='#fff1d0',power=1.5,depth=2,seed=2,edge=null}={}){const C=[];const H=rows.length,W=rows[0].length;rows.forEach((s,j)=>[...s].forEach((ch,i)=>{if(ch==='#')for(let d=0;d<depth;d++)C.push([(i-W/2)*size,(H-j)*size,-d*size,d]);}));
  const n=C.length,r=rng(seed),R=C.map(()=>[r(),r(),r(),r(),r()]),m=inst(n,glowMat({power}),(i,q)=>C[i][3]?(edge||'#7f9ee8'):colour,{glow:i=>C[i][3]?.12:.55});const G=new THREE.Group();G.add(m);G.wide=W*size;G.tall=H*size;G.cubes=n;
  // form 0..1 gathers from dust, burst 0..1 flies apart and falls; to(i,h) gives a place to fly into instead
  G.set=(t,{form=1,burst=0,to=null,rise=0,wave=.02}={})=>{m.visible=form>0&&burst<1;if(!m.visible)return G;C.forEach((c,i)=>{const h=R[i],f=clamp(form*1.5-h[0]*.5),e=1-(1-f)**3,b=clamp(burst*1.4-h[1]*.4);let x=c[0],y=c[1]+Math.sin(t*2.2+c[0]*3)*wave,z=c[2];x+=(h[0]-.5)*W*size*1.2*(1-e);y+=(h[1]-.2)*H*size*3*(1-e);z+=(h[2]-.5)*H*size*4*(1-e);let s=size*.96*Math.min(1,f*2),a=(1-e)*6;
    if(b>0){if(to){const q=to(i,h),u=b*b*(3-2*b);x=lerp(x,q[0],u)+Math.sin(u*Math.PI)*(h[2]-.5)*1.2;y=lerp(y,q[1],u)+Math.sin(u*Math.PI)*(.4+h[3]);z=lerp(z,q[2],u)+Math.sin(u*Math.PI)*(h[4]-.5)*1.2;s*=1-.65*u*u;}else{x+=(h[2]-.5)*b*3;y+=b*(1.2+2*h[3])-b*b*3.6;z+=(h[4]-.5)*b*3;s*=1-b;}a+=b*5*(h[3]-.5);}
    put(m,i,x,y+rise,z,s,s,s,a*h[2],a*h[3],a*h[4]);});m.instanceMatrix.needsUpdate=true;return G;};return G;}

// ---------------- the knight and his princess
const steel=['#8f9fca','#7788b6','#a9b8de'];
const attach=(F,bone,obj,w)=>{const g=F.man,b=g.B[g.ix[bone]],H=V();F.group.updateMatrixWorld(true);b.getWorldPosition(H);const s=b.getWorldScale(V());obj.position.set(w[0],w[1],w[2]).sub(H).divide(s);obj.scale.divide(s);b.add(obj);obj.traverse(o=>{if(o.isMesh)o.userData.who=F.name;});return obj;};
const rest=(F,bone)=>{F.group.updateMatrixWorld(true);return F.man.B[F.man.ix[bone]].getWorldPosition(V()).toArray();};
// hair lies flat instead of in loose flakes
function comb(F,clear=false){const m=new THREE.Matrix4(),p=V(),q=new THREE.Quaternion(),s=V(),I=new THREE.Quaternion();F.man.traverse(o=>{if(!o.isInstancedMesh||o.userData.part==='skirt')return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(p,q,s);q.slerp(I,.9);s.multiplyScalar(1.06);if(clear&&p.y<.0&&Math.abs(p.x)<.11)s.setScalar(0);m.compose(p,q,s);o.setMatrixAt(i,m);}o.instanceMatrix.needsUpdate=true;});}
export const plate=()=>cubeMat({roughness:.45,metalness:.45});
const shell=(nx,ny,nz,h,f,m,seed=4)=>{const L=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const x=i-(nx-1)/2,y=j-(ny-1)/2,z=k-(nz-1)/2,c=f(x,y,z,j);if(c)L.push([x,y,z,col(c)]);}return mesh(L,h,m,{seed});};
export function knight({name='him',helm=false}={}){const F=figure({shirt:['#4b5680','#3e486e'],legs:['#3d4568','#333a58'],sleeve:2,trouser:2,shoes:'#2a2f48',hairc:['#140f18','#241b26'],long:true,neat:true,headK:1.06,mous:'#1a1216',skin:['#c98a62','#b77a52']},name),m=plate(),r=rng(6),s=()=>steel[r()*3|0];
  // breast and back plate with a silver ridge
  attach(F,'spine02',shell(13,10,9,.033,(x,y,z)=>{const a=Math.abs(x)/6.4,b=Math.abs(z)/4.4;if(a*a+b*b>1.18||a*a+b*b<.5&&Math.abs(y)<4)return 0;if(y>3.6&&Math.abs(x)<3)return 0;return Math.abs(x)<.6&&z>2?'#dfe8ff':y<-3.6?'#c9a45c':s();},m),[0,1.295,-.005]);
  attach(F,'root',shell(11,3,8,.034,(x,y,z)=>{const a=Math.abs(x)/5.4,b=Math.abs(z)/3.9;return a*a+b*b>1.2||a*a+b*b<.45?0:Math.abs(x)<1&&z>2&&y===0?'#c9a45c':'#4a3426';},m),[0,1.02,0]);
  // tabard: two hanging cloths
  for(const zz of[.135,-.14])attach(F,'root',shell(7,11,1,.033,(x,y)=>Math.abs(x)===3||y===-5?'#8b9ac8':'#1c2458',cubeMat({roughness:.9})),[0,.83,zz]);
  for(const S of['L','R']){const sx=S==='L'?1:-1,sh=rest(F,'upperarm01.'+S),el=rest(F,'lowerarm01.'+S),wr=rest(F,'wrist.'+S),kn=rest(F,'lowerleg01.'+S),an=rest(F,'foot.'+S);
    attach(F,'upperarm01.'+S,shell(7,5,7,.031,(x,y,z)=>{const q=(x/3.4)**2+(y/2.6)**2+(z/3.4)**2;return q>1.15||q<.45||y<-1.5?0:y===-1?'#c9d6f5':s();},m,7),[sh[0]+sx*.012,sh[1]+.012,sh[2]]);
    const tube=(bone,a,b,r0,len,f)=>{const d=V(...b).sub(V(...a)),n=Math.round(d.length()*len/.028),g=shell(9,n,9,.028,(x,y,z,j)=>{const q=Math.hypot(x,z)*.028;return q>r0+.018||q<r0-.022?0:f(j,n);},m,9);g.quaternion.setFromUnitVectors(V(0,-1,0),d.clone().normalize());const mid=V(...a).lerp(V(...b),.5+(1-len)/2*.9);attach(F,bone,g,mid.toArray());};
    tube('lowerarm01.'+S,el,wr,.070,.85,(j,n)=>j===0||j===n-1?'#c9d6f5':s());tube('lowerleg01.'+S,kn,an,.082,.82,(j,n)=>j===n-1?'#c9d6f5':s());}
  if(helm)attach(F,'head',shell(15,9,15,.031,(x,y,z)=>{const q=(x/6.6)**2+((y+3)/7)**2+(z/6.8)**2;return q>1.1||q<.7||(z>3&&y<1)?0:y===-4?'#c9a45c':s();},m),[0,1.78,.0]);
  comb(F);F.plates=m;return F;}
export function princess({name='her'}={}){const F=figure({fem:true,shirt:['#cfdcff','#b9c9f5'],trim:'#eef4ff',legs:['#dbe4ff','#c6d2f5'],skirtC:['#8fadf5','#7b99e8'],hem:'#eef4ff',sleeve:1.5,trouser:2,shoes:'#8fa0d8',hairc:['#1a0f14','#2b1a20'],long:true,neat:true,headK:1.06,lip:'#b0665e',cheek:'#ea9a84',skin:['#dca07a','#cc8e68']},name),r=rng(16),L=[];
  for(let k=0;k<64;k++){const a=k/64*6.283,x=Math.round(Math.cos(a)*7.2),z=Math.round(Math.sin(a)*6.4),c=['#4f8dff','#9cc4ff','#eaf4ff','#38b6ff'][r()*4|0];L.push([x,0,z,col(c),2.35]);if(k%5===0){L.push([x,1,z,col('#eaf4ff'),2.7]);L.push([x+Math.sign(x),0,z,col(c),2.3]);}}
  const seen=new Set(),U=L.filter(c=>{const k=c[0]+','+c[1]+','+c[2];return !seen.has(k)&&seen.add(k);});const hb=rest(F,'head');attach(F,'head',mesh(U,.027,glowMat({power:.9})),[hb[0],hb[1]+.242,hb[2]+.02]);comb(F,true);return F;}
// a cape or veil from the shoulders. wind: how far it streams
export function cape(F,{len=1.2,wide=[.36,.62],colour=['#222c66','#1a2252','#2b377c'],edge='#8b9ac8',nu=15,nv=22}={}){const r=rng(9),m=cloth(nu,nv,(i,j)=>i===0||i===nu-1||j===nv-1?edge:colour[r()*colour.length|0],{thick:.022,grow:1.2,rough:.06});m.userData.who=F.name;
  m.set=(t,yaw,wind=.3,dir=null)=>{F.group.updateMatrixWorld(true);const a=F.joint('upperarm01.L'),b=F.joint('upperarm01.R'),up=F.joint('spine01'),f=V(Math.sin(yaw),0,Math.cos(yaw)),away=dir?V(...dir).normalize():f.clone().negate();return m.setP((i,j)=>{const u=i/(nu-1),v=j/(nv-1),top=a.clone().lerp(b,u).addScaledVector(f,-.135-.03*Math.sin(u*Math.PI));top.y=Math.max(a.y,b.y,up.y)+.035;const w=lerp(wide[0],wide[1],v)/wide[0],mid=a.clone().add(b).multiplyScalar(.5);top.x=mid.x+(top.x-mid.x)*w;top.z=mid.z+(top.z-mid.z)*w;
      const lift=clamp(wind*v,0,.95),d=V(0,-Math.cos(lift*1.45),0).addScaledVector(away,Math.sin(lift*1.45)+.10);d.normalize();const p=top.addScaledVector(d,v*len).addScaledVector(away,.03*v+(Math.sin(t*4.6-v*7+u*4)*.085+Math.sin(u*14+t*1.7)*.022)*v*(.35+wind));p.y+=Math.sin(t*3.8-v*6+u*5)*.06*v*wind;if(p.y<.04){p.addScaledVector(away,(.04-p.y)*.9);p.y=.04;}return p;});};return m;}
// the sword: origin at the tip, up the blade. plate steel, blue light down the middle
export function sword(){const G=new THREE.Group(),L=[],h=.022;for(let y=0;y<48;y++){const w=y<2?0:y<5?1:2;for(let x=-w;x<=w;x++)L.push([x,y,0,col(x===0&&y>6?'#cfe6ff':Math.abs(x)===w?'#e8efff':'#9fadd4'),x===0&&y>6?2.25:undefined]);}
  for(let x=-8;x<=8;x++)for(let y=48;y<50;y++)for(let z=-1;z<=1;z++)L.push([x,y,z,col(Math.abs(x)>6?'#e8efff':'#c9a45c')]);for(let y=50;y<60;y++)for(let x=-1;x<=0;x++)for(let z=-1;z<=0;z++)L.push([x+.0,y,z,col(y%2?'#2a1a22':'#3c2630')]);for(let x=-2;x<=2;x++)for(let y=60;y<64;y++)for(let z=-2;z<=2;z++)if(Math.abs(x)+Math.abs(z)+Math.abs(y-61.5)<4.5)L.push([x,y,z,col('#c9a45c')]);
  const m=mesh(L,h,glowMat({power:1.1,rough:.3,metal:.5}));m.userData.who='sword';G.add(m);G.guard=49*h;return G;}
// her ribbon: tied at `from`, streaming along dir
export function ribbon(n=54,len=.85,{power=1.8,size=.038}={}){const m=inst(n*2,glowMat({power}),(i)=>i%7===0?'#c8f8ff':'#14b8ff',{glow:.6});m.set=(t,from,{dir=[1,-.25,.2],wind=1,k=1}={})=>{const d=V(...dir).normalize(),side=V(0,1,0).cross(d).normalize();for(let s=0;s<2;s++)for(let i=0;i<n;i++){const u=i/(n-1),l=u*len*(s?.72:1)*k,w=Math.sin(t*5.2-u*9+s*2.4)*.11*u*wind,w2=Math.sin(t*3.4-u*6+s)*.07*u*wind,p=V(...from).addScaledVector(d,l).addScaledVector(side,w+(s?-.035:.035)*u);p.y+=w2-(1-clamp(wind))*u*u*len*.7-(s?.06*u:0);put(m,s*n+i,p.x,p.y,p.z,size*(1-u*.3),size*.3,size*(1-u*.35),Math.cos(t*5.2-u*9)*.7,0,Math.sin(t*3-u*7+s)*.6);}m.instanceMatrix.needsUpdate=true;return m;};return m;}
// a flower folded from a letter: open 0..1
export function paperFlower({size=1,seed=2,tones=['#9a92a8','#fff0d4','#f6e2bd'],tip=.55,body=.16,heart=1,power=1.0}={}){const G=new THREE.Group(),n=14*7,mat=glowMat({power}),r=rng(seed),m=inst(n,mat,(i,q)=>q<.14?tones[0]:q<.5?tones[1]:tones[2],{glow:i=>(i%7>=5?tip:body)}),core=mesh([[0,0,0,col('#ffd99a'),3.4],[1,0,0,col('#ffc870'),3],[-1,0,0,col('#ffc870'),3],[0,0,1,col('#ffc870'),3],[0,0,-1,col('#ffc870'),3],[0,1,0,col('#fff0c8'),3.6]],.006*size,glowMat({power:1.6})),stem=[];for(let y=-24;y<0;y++)stem.push([0,y,0,col(y%5?'#d9c9a6':'#b9a98c')]);stem.push([1,-12,0,col('#e8d8b4')],[2,-11,0,col('#f2e2c0')],[3,-10,0,col('#f2e2c0')],[2,-10,0,col('#e8d8b4')]);
  const st=mesh(stem,.0065*size);core.position.y=.004*size;G.add(m,core,st);G.set=(k,t=0)=>{let i=0;for(let p=0;p<14;p++){const inner=p>=8,a=p*(inner?6.283/6:6.283/8)+(inner?.4:0),open=clamp(k*1.25-(inner?.22:0)),e=open*open*(3-2*open),len=(inner?.052:.078)*size;let x=0,y=.004*size,ang=lerp(inner?.12:.22,inner?.75:1.38,e)+.04*Math.sin(t*3+p);for(let j=0;j<7;j++){const sg=len/6,w=size*.030*Math.sin(Math.PI*(j+.9)/7.6)*(inner?.8:1);x+=Math.sin(ang)*sg;y+=Math.cos(ang)*sg;P.set(Math.cos(a)*x,y,Math.sin(a)*x);E.set(ang,Math.PI/2-a,0,'YXZ');Q.setFromEuler(E);S3.set(w,sg*1.3,.0042*size);M4.compose(P,Q,S3);m.setMatrixAt(i++,M4);E.order='XYZ';ang+=(inner?-.05:.06)*e-.10*(1-e);}}m.instanceMatrix.needsUpdate=true;return G;};G.set(1);return G;}
