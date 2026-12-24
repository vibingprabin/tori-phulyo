// legs, every frame: length of thigh and shin, gap at the hip, bend direction of the knee (forward part, rig units), foot below ground, planted foot missing its mark
(()=>{const Q=window.seq,R=window.boyRig,k=R.k,o={},mx=(n,v,f)=>{if(!o[n]||v>o[n][0])o[n]=[+v.toFixed(3),f];},strip=[];
 for(let f=(window.LEG0||684);f<=808;f++){const P=Q.boy(f);R.pose(P);R.legs.forEach((L,i)=>{const t=L.knee.distanceTo(L.hip),s=L.end.distanceTo(L.knee);mx('thighErr',Math.abs(t-k.thigh),f);mx('shinErr',Math.abs(s-k.shin),f);mx('hipGap',L.hip.distanceTo({x:(i?-1:1)*3.5,y:0,z:0}),f);
   const u=L.end.clone().sub(L.hip),w=L.knee.clone().sub(L.hip),l=u.length(),fw=w.clone().addScaledVector(u,-w.dot(u)/l/l);mx('kneeBack',-fw.z,f);mx('reach',l,f);mx('footMiss',L.want?L.want.distanceTo(L.end)*R.v:0,f);mx('footBehindHip',-L.end.z,f);mx('hipToFootShort',-l,f);});
  const b=window.clip.body(R,false);mx('bodyDepth',b.up||0,f);}
 return o;})()
