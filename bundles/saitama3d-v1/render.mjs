// node render.mjs outdir a b  (frames inclusive) - three.js/WebGL scene via SwiftShader
import { chromium } from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const [,,outdir,A,B]=process.argv;fs.mkdirSync(outdir,{recursive:true});const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'web');
const MIME={'.js':'text/javascript','.html':'text/html','.ttf':'font/ttf','.png':'image/png','.fbx':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(s);}).listen(0);
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:1080,height:1920}});
pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForFunction(()=>window.ready||window.err,null,{timeout:180000});
const err=await pg.evaluate(()=>window.err);if(err){console.log('ERR',err);process.exit(1);}
const t0=Date.now();let n=0;
for(let f=+A;f<=+B;f++){const fn=path.join(outdir,`f${String(f).padStart(5,'0')}.jpg`);if(fs.existsSync(fn))continue;
 const d=await pg.evaluate((f)=>{window.renderAt(f);return document.getElementById('c').toDataURL('image/jpeg',0.94);},f);
 fs.writeFileSync(fn,Buffer.from(d.split(',')[1],'base64'));n++;if(n%30===0)console.log('frame',f,((Date.now()-t0)/n/1000).toFixed(2),'s/f');}
console.log(`done ${n} frames ${((Date.now()-t0)/Math.max(1,n)/1000).toFixed(3)} s/frame`);await b.close();srv.close();
