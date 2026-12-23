const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');
cp.execSync(`rm -rf /tmp/w/site && cp -r /home/user/stalak/public /tmp/w/site && python3 -c "import sys;sys.path.insert(0,'/home/user/stalak/tests/ui');from _probe import add_probe;add_probe('/tmp/w/site')"`);
const mt={'.mjs':'text/javascript','.js':'text/javascript','.wasm':'application/wasm','.html':'text/html','.jpg':'image/jpeg','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.mp4':'video/mp4','.mp3':'audio/mpeg'};
const sv=http.createServer((q,r)=>{let f=path.join('/tmp/w/site',decodeURI(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),x=await b.newContext({...devices['iPhone 13'],locale:'fr-FR'});
 await x.addInitScript(()=>{localStorage.setItem('stalak:tuto','1');localStorage.setItem('stalak:onbdone','1')});await x.route('**/api/**',r=>r.fulfill({status:204,body:''}));
 const g=await x.newPage();const errs=[];g.on('pageerror',e=>errs.push(e.message.slice(0,300)));const got=[];g.on('request',r=>{if(/voit/.test(r.url()))got.push(r.url().split('/').pop())});
 const q=process.argv[2]||'?voit';
 await g.goto(`http://127.0.0.1:${sv.address().port}/fr/${q}`);await g.waitForFunction(()=>window.__ev&&window.MP4Box);
 await g.evaluate(()=>{__ev("document.querySelector('#demoBtn').click()")});
 await g.waitForFunction(()=>__ev('S.step===4&&S.takes.length===3&&S.cuts.length>0'),null,{timeout:60000});
 const C="S.cuts.map(c=>[+c.t0.toFixed(2),+c.t1.toFixed(2),S.takes.indexOf(c.take)+1])";
 console.log('start',JSON.stringify(await g.evaluate(c=>__ev(c),C)));
 if(q==='?voit'){await g.waitForTimeout(2500);await g.screenshot({path:'/tmp/w/s1.png'});
 await g.evaluate(()=>__ev('S.playing')).then(p=>console.log('playing',p));await g.evaluate(()=>__ev('stop(true)'));
 await g.waitForFunction(()=>__ev("!VOIT.busy&&!VOIT.dirty&&voitTakes().every(t=>t.voit&&!voitMissing(t).length)||VOIT.st==='no'"),null,{timeout:90000}).catch(e=>console.log('TIMEOUT'));
 await g.waitForTimeout(900);console.log('seen',JSON.stringify(await g.evaluate(c=>__ev(c),C)),await g.evaluate(()=>[__ev('VOIT.st'),document.querySelector('#voitBtn').textContent]));await g.screenshot({path:'/tmp/w/s2.png'});
 const o=await g.evaluate(()=>{const f=c=>c.map(c=>[+c.t0.toFixed(3),+c.t1.toFixed(3),__ev('S.takes').indexOf(c.take)+1]);const t=performance.now();const r={avant:[],apres:[]};for(const p of['normal','pose','nerveux']){__ev(`S.pace='${p}'`);for(let s=1;s<=60;s++){r.avant.push(f(__ev(`generate(${s})`)))} const t0=performance.now();for(let s=1;s<=60;s++)r.apres.push(f(__ev(`generate(${s},true)`)));r['ms_'+p]=(performance.now()-t0)/60}__ev("S.pace='normal'");r.q=__ev("S.takes.map(t=>[...voitQ(t)].map(x=>+x.toFixed(2)))");return r});
 fs.writeFileSync('/tmp/w/js.json',JSON.stringify(o));console.log('ms',o.ms_normal,o.ms_pose,o.ms_nerveux);
 await g.evaluate(()=>document.querySelector('#voitBtn').click());console.log('off',JSON.stringify(await g.evaluate(c=>__ev(c),C)),await g.evaluate(()=>document.querySelector('#voitBtn').textContent));
 await g.evaluate(()=>document.querySelector('#voitBtn').click());console.log('on ',JSON.stringify(await g.evaluate(c=>__ev(c),C)));}
 else{await g.waitForTimeout(5000);console.log('btn',await g.evaluate(()=>!!document.querySelector('#voitBtn')))}
 console.log('loaded',got,'errs',errs);console.log((await g.evaluate(()=>__ev('DIAG'))).filter(l=>/voit/.test(l)));await b.close();sv.close()});
