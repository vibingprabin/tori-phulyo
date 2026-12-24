// draft.html, every 15th frame: [frame, sky pixels enclosed by terrain, sky pixels below the horizon with everything drawn, the same with bare terrain] at 270x480
(()=>{const o=[];for(let f=0;f<1760;f+=15){if(f>=550&&f<1071)continue;const h=window.holes(f);o.push([f,h.shut,h.low,h.lowTerrain]);}return JSON.stringify({bad:o.filter(a=>a[1]||a[2]||a[3]),n:o.length});})()
