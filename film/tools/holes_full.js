// hole test at the size of the page (run with w=1080 h=1920): [frame, cyan pixels, enclosed sky pixels, first positions]
(()=>{const bad=[];let cy=0,sh=[0,0];for(let f=762;f<=1070;f++){const d=window.holes(f);cy=Math.max(cy,d.cyan);if(d.shut>sh[0])sh=[d.shut,f];if(d.cyan||d.shut)bad.push([f,d.cyan,d.shut,d.at]);}return{maxCyan:cy,maxEnclosed:sh,frames:bad.length,bad};})()
