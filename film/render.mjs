// node render.mjs out.png [w=1080 h=1920 n=200 crop=px,py,size t=34]
import http from 'http';import fs from 'fs';import os from 'os';import path from 'path';import{fileURLToPath}from'url';import puppeteer from 'puppeteer-core';
const D=path.dirname(fileURLToPath(import.meta.url)),[out,...a]=process.argv.slice(2),free=()=>os.freemem()/2**30;
if(free()<1.2){console.log('ABORT: free RAM',free().toFixed(2));process.exit(2);}
const ty={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.includes('..')){s.writeHead(403).end();return;}const f=u.startsWith('/song/')?path.join(D,'..',u):path.join(D,u==='/'?'index.html':u);fs.readFile(f,(e,b)=>{if(e){s.writeHead(404).end();return;}s.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'}).end(b);});}).listen(0,'127.0.0.1');await new Promise(r=>srv.once('listening',r));
const prof=fs.mkdtempSync(path.join(D,'.profile-'));let low=free();const start=low,tm=setInterval(()=>{low=Math.min(low,free());},150);let b,code=0;const T0=Date.now();
const kill=setTimeout(()=>{console.log('TIMEOUT');b?.process()?.kill();process.exit(3);},+(process.env.LIMIT||240)*1000);
try{b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,userDataDir:prof,protocolTimeout:230000,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--no-first-run','--disable-extensions','--renderer-process-limit=1']});
  const p=await b.newPage();p.on('console',m=>{if(m.type()!=='log')console.log('['+m.type()+']',m.text().slice(0,600));});p.on('pageerror',e=>console.log('PAGEERR',e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/?${a.join('&')}`);await p.waitForFunction('window.ready',{timeout:30000});const r=await p.evaluate(()=>window.result);
  if(r.error){console.log(r.error);code=1;}else{fs.writeFileSync(out,Buffer.from(r.png.split(',')[1],'base64'));delete r.png;console.log(JSON.stringify(r));}}catch(e){console.log('FAIL',e.message);code=1;}
finally{await b?.close().catch(()=>{});clearInterval(tm);clearTimeout(kill);srv.close();try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:5,retryDelay:300});}catch{}console.log(`free RAM start ${start.toFixed(2)} low ${low.toFixed(2)} GB, ${((Date.now()-T0)/1000).toFixed(1)}s`);process.exit(code);}
