import * as THREE from 'three';
// Numeric contact test: points of the moving body against the real ground cubes (highest cube of every column).
export function makeClip(scenes){const grids=[];const M=new THREE.Matrix4();
  for(const sc of scenes){const g=sc.children.find(m=>m.isInstancedMesh&&(!m.name||/Ground/.test(m.name))),a=g.instanceMatrix.array,by=new Map();
    for(let i=0;i<g.userData.n;i++){const s=a[i*16],k=s.toFixed(3);if(!by.has(k))by.set(k,{s,x0:a[i*16+12],z0:a[i*16+14],m:new Map()});const e=by.get(k),x=Math.round((a[i*16+12]-e.x0)/s),z=Math.round((a[i*16+14]-e.z0)/s),t=a[i*16+13]+s/2,id=x*100000+z;if(!(e.m.get(id)>=t))e.m.set(id,t);}grids.push(...by.values());}
  const top=(x,z)=>{let t=-99;for(const e of grids){const v=e.m.get(Math.round((x-e.x0)/e.s)*100000+Math.round((z-e.z0)/e.s));if(v>t)t=v;}return t;};
  // depth of one point: the shorter way out, up or sideways
  function depth(x,y,z){const t=top(x,z),v=t-y;if(v<=0)return null;let s=9;for(let d=.05;d<Math.min(v,1.2);d+=.05){if(top(x,z-d)<=y){s=d;break;}if(top(x+d,z)<=y||top(x-d,z)<=y||top(x,z+d)<=y){s=Math.min(s,d);break;}}return{v,s,d:Math.min(v,s)};}
  // gap = lowest clearance to the ground straight below (negative = inside); up, back = how far to lift or push out of a riser
  function points(q,lim=99){let gap=9,up=0,back=0,worst=0,at=-1;for(let i=0;i<q.length;i+=3){const x=q[i],y=q[i+1],z=q[i+2],t=top(x,z);if(t<lim&&y-t<gap)gap=y-t;if(y<t-.003){const e=depth(x,y,z);if(!e)continue;if(e.d>worst){worst=e.d;at=i/3;}if(e.v<=e.s+.25)up=Math.max(up,e.v);else back=Math.max(back,e.s);}}return{gap,up,back,worst,at};}
  // all cube corners of every visible body mesh (full=true) or cube centres pushed down by half a cube
  function bodyPoints(rig,full=false,owner=null){const q=[],v=new THREE.Vector3(),I=new THREE.Matrix4();for(const m of rig.all){if(!m.visible)continue;const a=m.instanceMatrix.array,n=Math.min(m.count,m.userData.n);const e=m.matrix.elements;
      for(let i=0;i<n;i++){if(!full){const o=i*16,x=a[o+12],y=a[o+13],z=a[o+14];q.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13]-.022,e[2]*x+e[6]*y+e[10]*z+e[14]);owner?.push(m);}
        else{I.fromArray(a,i*16);for(let c=0;c<8;c++){v.set((c&1)-.5,((c>>1)&1)-.5,((c>>2)&1)-.5).applyMatrix4(I).applyMatrix4(m.matrix);q.push(v.x,v.y,v.z);owner?.push(m);}}}}return q;}
  return{top,depth,points,bodyPoints,body:(rig,full,lim)=>points(bodyPoints(rig,full),lim)};}
