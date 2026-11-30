'use strict';
const fs=require('fs'),vm=require('vm'),A=require('assert/strict'),path=require('path');
const keep=setInterval(()=>{},1000);
(async()=>{
 const {load}=require('../qa242/runtime.cjs'),{createCanvas,Image}=require('../fighter-render/prerequisites.cjs').requireCanvas(),{N,sb}=load(433);
 sb.Image=class extends Image{set src(src){super.src=fs.readFileSync(path.resolve('dist',src.split('?')[0]));}};
 sb.matchMedia=()=>({matches:false});
 for(const file of ['home-view338.js','home339-data.js','home433-seating.js','home-view339.js','home433-data.js','home433-view.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
 A(await sb.HomeView339.ready);A(await sb.HomeView338.ensure());
 const out='reports433/visual';fs.mkdirSync(out,{recursive:true});
 function make(){const g=new N.Brawler();g.selectHero('reina');g.homeVisit327={mission:'433-render'};g.homeTest334=true;N.Home338.begin(g);return g;}
 const g=make(),s=g.homeNav338;let environment={hour:12,rain:0,snow:0,cloud:.4,fog:0,windMph:8,temperatureF:65,wetness:0,snowCover:0};g.environment156.effective=()=>environment;
 const rows=[];
 for(const [id,area,x,y,floor]of [['foyer','interior',2440,915,0],['living','interior',1050,950,0],['office','interior',380,950,0],['bedroom','interior',2450,420,1],['training','interior',480,420,1],['stairs','interior',2860,700,0],['balcony','balcony',470,718,1],['balcony-seated','balcony',760,704,1],['outside','exterior',1400,760,0]]){
  s.area=area;s.floor=floor;Object.assign(g.player,{x,y,walk:0,dir:1});s.balconySeat433=id==='balcony-seated';if(s.balconySeat433)g.player.dir=-1;s.camera=area==='balcony'?{x:0,y:240}:{x:Math.max(0,Math.min(2060,x-480)),y:Math.min(600,y-415)};
  const cv=createCanvas(960,540);sb.HomeView338.draw(cv.getContext('2d'),g);fs.writeFileSync(out+'/'+id+'.png',cv.toBuffer('image/png'));rows.push(id);
 }
 s.area='balcony';s.camera={x:0,y:240};s.balconySeat433=false;Object.assign(g.player,{x:470,y:718});
 const states=[];for(const [name,e]of [['day',{hour:12}],['night',{hour:23}],['rain',{hour:17,rain:1,cloud:1,fog:.3,wetness:1}],['snow',{hour:8,snow:1,temperatureF:20,snowCover:1}]]){environment={hour:12,rain:0,snow:0,cloud:0,fog:0,windMph:8,temperatureF:65,wetness:0,snowCover:0,...e};const before=JSON.stringify(environment),cv=createCanvas(960,540);sb.HomeView338.draw(cv.getContext('2d'),g);A.equal(JSON.stringify(environment),before,'render never changes environment');const b=cv.toBuffer('image/png');fs.writeFileSync(out+'/balcony-'+name+'.png',b);states.push(require('crypto').createHash('sha256').update(b).digest('hex'));}A.equal(new Set(states).size,4,'four distinct weather/time renders');
 const frames=[];for(const costume of ['default','pheasant-kimono','pheasant-kimono-blue','royal-uniform'])for(const dir of [-1,1])for(let i=0;i<9;i++){
  Object.assign(g.player,{costume,dir,x:140,y:260,walk:i?1:0,walkPhase:i?(i-1)/8:0});const cv=createCanvas(280,280);sb.HomeView338.actor(cv.getContext('2d'),g);const d=cv.getContext('2d').getImageData(0,0,280,280).data;let lo=280,hi=0,l=280,r=0;for(let j=3;j<d.length;j+=4)if(d[j]>96){const y=Math.floor((j-3)/4/280),x=(j-3)/4%280;lo=Math.min(lo,y);hi=Math.max(hi,y);l=Math.min(l,x);r=Math.max(r,x);}A(lo>0&&l>0&&r<279,'unclipped '+costume+i);A(hi>=259&&hi<=267,'sole anchored');A(hi-lo>=210&&hi-lo<=225,'adult fixed frame scale');frames.push({costume,dir,frame:i,bounds:[l,lo,r,hi]});
 }
 fs.writeFileSync('reports433/render-checks.json',JSON.stringify({passed:true,rooms:rows,weatherStates:4,frames,limitation:'Native Canvas home render; independent art and physical-controller approval remain manual.'},null,2));console.log('PASS433 real canvas',frames.length,'adult frames, nine views, four live weather/time states');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>clearInterval(keep));
