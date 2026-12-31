// rend la case AFTER avec le vrai moteur d'effets de l'appli. node apres.js <pas>  (pas=1: toutes les images)
const {chromium}=require('playwright'),fs=require('fs');const STEP=+process.argv[2]||1,OUT=process.env.OUT||'/tmp/w/f/';
const B=60/157,S0=16*B,TOUR=32*B,E=(type,w0,t,k,next)=>({type,style:type!=='glisse',w0:w0*B,t:t*B,u:B,k,next});
const cuts=[[0,2,2],[2,4,1],[4,8,2],[8,10,1],[10,12,2],[12,14,1],[14,16,2],[16,18,0],[18,20,2],[20,22,1],[22,24,2]].map(([a,b,k])=>({a:a*B,b:b*B,k}));
const fx=[E('nuit',2,4,1),E('glisse',4,8,2,1),E('relief',10,12,2),E('clones',14,16,2),E('eclat',18,20,2),E('billets',22,24,2)];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:400,height:800}});p.on('console',m=>{if(!/GL Driver|TensorFlow|ReadPixels|XNNPACK|Graph|INFO|landmark_proj|inference_feedback|404/.test(m.text()))console.log(m.text().slice(0,300))});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8794/fr/?t');await p.waitForFunction(()=>window.Sortie&&window.Styles&&window.Montage,null,{timeout:30000});
await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='zz';document.body.append(i)});await p.setInputFiles('#zz',['/tmp/w/c1.mp4','/tmp/w/c2.mp4','/tmp/w/c3.mp4']);
await p.exposeFunction('sauve',(f,d)=>fs.writeFileSync(OUT+'a'+String(f).padStart(4,'0')+'.jpg',Buffer.from(d.split(',')[1],'base64')));
const r=await p.evaluate(async([cuts,fx,S0,TOUR,L,STEP])=>{Styles.force=true;Ralenti.force=true;const fl=document.getElementById('zz').files,F=[];for(let i=0;i<3;i++){const sp=await Lecteur.open('x'+i,fl[i]);if(!sp)return 'illisible '+i;F.push({id:'t'+i,sp,mir:false,at:q=>(q+S0+1e-6)%TOUR})}
 const film=Sortie.film({P:{cuts,fx,L},F,L,a:0,fx:true,frame:[1080,886]});await film.prepare(()=>{});const c=document.createElement('canvas');c.width=1080;c.height=886;const g=c.getContext('2d',{alpha:false}),rd={};for(const T of F)rd[T.id]=new Lecteur.Reader(T.sp);
 const pic=async(k,t)=>{const T=F.find(x=>x.id===k),f=await rd[k].frameAt(t);return Object.assign(Object.create(T.sp),{img:f})};const N=Math.round(L*30);
 for(let f=0;f<N;f+=STEP){await film.draw(f,{g,w:1080,h:886,pic});await sauve(f,c.toDataURL('image/jpeg',.96))}return N},[cuts,fx,S0,TOUR,24*B,STEP]);console.log('images',r);await b.close()})().catch(e=>{console.log('ECHEC',e.message.slice(0,500));process.exit(1)});
