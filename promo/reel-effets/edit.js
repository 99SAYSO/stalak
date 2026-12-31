// rend le snippet de la voiture avec le vrai moteur d'effets, plein écran. node edit.js <pas> [workers i/n]
const {chromium}=require('playwright'),fs=require('fs');const STEP=+process.argv[2]||1,[WI,WN]=(process.argv[3]||'0/1').split('/').map(Number),OUT=process.env.OUT||'/tmp/w/e/';fs.mkdirSync(OUT,{recursive:true});
const B=60/165,S0=1.25,TOUR=13,E=(type,w0,t,k,next)=>({type,style:type!=='glisse',w0:w0*B,t:t*B,u:B,k,next});   // 0 = voiture, 1 = parking
const cuts=[[0,2,0],[2,4,1],[4,8,0],[8,10,1],[10,12,0],[12,14,1],[14,16,0],[16,18,1],[18,20,0],[20,22,1],[22,24,0]].map(([a,b,k])=>({a:a*B,b:b*B,k}));
const fx=[E('glisse',4,8,0,1),E('nuit',8,10,1),E('clones',12,14,1),E('relief',16,18,1),E('feu',18,20,0),E('billets',22,24,0)];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:400,height:800}});p.on('console',m=>{if(!/GL Driver|TensorFlow|ReadPixels|XNNPACK|Graph|INFO|landmark_proj|inference_feedback|404/.test(m.text()))console.log(m.text().slice(0,300))});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8794/fr/?t');await p.waitForFunction(()=>window.Sortie&&window.Styles&&window.Montage,null,{timeout:30000});
await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='zz';document.body.append(i)});await p.setInputFiles('#zz',['/tmp/w/k2.mp4','/tmp/w/k1.mp4']);
await p.exposeFunction('sauve',(f,d)=>fs.writeFileSync(OUT+'e'+String(f).padStart(4,'0')+'.jpg',Buffer.from(d.split(',')[1],'base64')));
const r=await p.evaluate(async([cuts,fx,S0,TOUR,L,STEP,WI,WN])=>{Styles.force=true;Ralenti.force=true;const fl=document.getElementById('zz').files,F=[];for(let i=0;i<2;i++){const sp=await Lecteur.open('x'+i,fl[i]);if(!sp)return 'illisible '+i;F.push({id:'t'+i,sp,mir:false,at:q=>(q+S0+1e-6)%TOUR})}
 const film=Sortie.film({P:{cuts,fx,L},F,L,a:0,fx:true,frame:[1080,1920]});await film.prepare(()=>{});const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d',{alpha:false}),rd={};for(const T of F)rd[T.id]=new Lecteur.Reader(T.sp);
 const pic=async(k,t)=>{const T=F.find(x=>x.id===k),f=await rd[k].frameAt(t);return Object.assign(Object.create(T.sp),{img:f})};const N=Math.round(L*30),a=Math.floor(N*WI/WN),z=Math.floor(N*(WI+1)/WN);
 for(let f=a;f<z;f+=STEP){await film.draw(f,{g,w:1080,h:1920,pic});await sauve(f,c.toDataURL('image/jpeg',.96))}return N},[cuts,fx,S0,TOUR,24*B,STEP,WI,WN]);console.log('images',r);await b.close()})().catch(e=>{console.log('ECHEC',e.message.slice(0,500));process.exit(1)});
