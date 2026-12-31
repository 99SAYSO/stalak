// images du DM (1), du retour au DM (2) et de la fin (3), 30 i/s. node dm.js <partie> <images>
const {chromium}=require('playwright'),fs=require('fs');const P=+process.argv[2],N=+process.argv[3];(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
await p.route('**/dm.html',r=>r.fulfill({body:fs.readFileSync(__dirname+'/dm.html'),contentType:'text/html'}));await p.goto('http://localhost:8794/dm.html');
if(P==3){const d=fs.readFileSync('/tmp/w/fond.jpg').toString('base64');await p.evaluate(d=>{document.getElementById('fin').style.backgroundImage=`url(data:image/jpeg;base64,${d})`},d)}
await p.evaluate(()=>document.fonts.load('80px Lil'));await p.evaluate(()=>document.fonts.ready);for(let f=0;f<N;f++){await p.evaluate(([P,t])=>draw(P,t),[P,(f+.001)/30]);await p.screenshot({path:`/tmp/w/d${P}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:96})}await b.close()})();
