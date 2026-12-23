const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const mt={'.mjs':'text/javascript','.js':'text/javascript','.wasm':'application/wasm','.html':'text/html','.jpg':'image/jpeg','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.mp4':'video/mp4','.mp3':'audio/mpeg'};
const sv=http.createServer((q,r)=>{let f=path.join('/tmp/w/site',decodeURI(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),x=await b.newContext({...devices['iPhone 13'],locale:'fr-FR'});
 await x.addInitScript(()=>{localStorage.setItem('stalak:tuto','1');localStorage.setItem('stalak:onbdone','1')});await x.route('**/api/**',r=>r.fulfill({status:204,body:''}));
 const g=await x.newPage();g.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
 await g.goto(`http://127.0.0.1:${sv.address().port}/fr/`);await g.waitForFunction(()=>window.__ev&&window.MP4Box);
 await g.evaluate(()=>{__ev("document.querySelector('#demoBtn').click()")});
 await g.waitForFunction(()=>__ev('S.step===4&&S.takes.length===3&&S.cuts.length>0'),null,{timeout:60000});await g.waitForTimeout(1500);
 const j=await g.evaluate(()=>{const c=()=>__ev("S.cuts.map(c=>[+c.t0.toFixed(3),+c.t1.toFixed(3),S.takes.indexOf(c.take)+1])");const o={first:{seed:__ev('S.seed'),pace:__ev('S.pace'),mode:__ev('S.mode'),best:__ev('S.bestTake'),seg:[__ev('S.segStart'),__ev('S.segEnd')],cuts:c()},seeds:[]};
  for(let s=1;s<=60;s++)o.seeds.push(__ev("generate("+s+").map(c=>[+c.t0.toFixed(3),+c.t1.toFixed(3),S.takes.indexOf(c.take)+1])"));o.beats=__ev('S.song.beats');return o});
 fs.writeFileSync('app.json',JSON.stringify(j));console.log(JSON.stringify(j.first),JSON.stringify(j.seeds.slice(0,4)));await b.close();sv.close()});
