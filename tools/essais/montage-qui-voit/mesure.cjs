const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const mt={'.mjs':'text/javascript','.js':'text/javascript','.wasm':'application/wasm','.html':'text/html','.jpg':'image/jpeg'};
const sv=http.createServer((q,r)=>{const f=path.join('/tmp/w/mp',decodeURI(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),g=await b.newPage();g.on('pageerror',e=>console.log('ERR',e.message));g.setDefaultTimeout(550000);
 await g.goto(`http://127.0.0.1:${sv.address().port}/page2.html`);await g.waitForFunction('window.ready');
 const c=Object.fromEntries([1,2,3].map(k=>[k,fs.readdirSync('f/'+k).length]));
 for(const [n,d] of [['normal',null],['dark',.3]]){const r=await g.evaluate(([c,d])=>run(c,d),[c,d]);fs.writeFileSync(`f2_${n}.json`,JSON.stringify(r.out));console.log(n,r.tm,Object.entries(r.out).map(([k,v])=>[k,(v.filter(z=>z.box).length/v.length).toFixed(2)]).join(' '))}
 await b.close();sv.close()});
