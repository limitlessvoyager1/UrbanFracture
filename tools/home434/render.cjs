'use strict';const fs=require('fs'),vm=require('vm'),A=require('assert/strict'),path=require('path'),crypto=require('crypto');const keep=setInterval(()=>{},1000);
(async()=>{const {N,sb}=require('../qa242/runtime.cjs').load(434),{createCanvas,Image}=require('../fighter-render/prerequisites.cjs').requireCanvas();
 sb.Image=class extends Image{set src(value){super.src=fs.readFileSync(path.resolve('dist',value.split('?')[0]));}};
 sb.document={createElement(k){if(k==='canvas')return createCanvas(300,150);throw Error('Unexpected DOM '+k);}};sb.matchMedia=()=>({matches:false});
 for(const name of ['home-view338.js','home339-data.js','home433-seating.js','home-view339.js','home433-data.js','home433-view.js','home434-data.js','home434-view.js'])vm.runInContext(fs.readFileSync('dist/'+name,'utf8'),sb,{filename:name});
 A(await sb.HomeView339.ready);A(await sb.HomeView338.ensure());const out='reports434/visual';fs.mkdirSync(out,{recursive:true});
 const g=new N.Brawler();g.selectHero('reina');g.homeVisit327={mission:'434-render'};N.Home338.begin(g);const s=g.homeNav338,p=g.player;let environment={hour:12,rain:0,snow:0,cloud:0,fog:0,windMph:8,temperatureF:65,wetness:0,snowCover:0};g.environment156.effective=()=>environment;
 const captures=[];function shot(name,area,x,y,floor=0){s.area=area;s.floor=floor;Object.assign(p,{x,y,walk:s.stair!=null?1:0,running:false,costume:'pheasant-kimono',dir:1});s.camera=area==='balcony'?{x:0,y:240}:{x:Math.max(0,Math.min(2060,x-480)),y:Math.min(600,y-415)};const cv=createCanvas(1920,1080);sb.HomeView338.draw(cv.getContext('2d'),g);fs.writeFileSync(out+'/'+name+'.png',cv.toBuffer('image/png'));captures.push(name);return cv;}
 shot('living','interior',900,945);s.seat339={phase:'seated',progress:1};shot('sofa-seated','interior',900,905);delete s.seat339;
 shot('bedroom-door','interior',2500,421,1);shot('gym-window-weights','interior',480,420,1);
 for(const u of [0,.18,.4,.55,.73,.94,1]){s.stair=u;p.walkPhase=u;const q=N.Home434.stairPoint(u);shot('stairs-'+u,'interior',q.x,q.y,u===1?1:0);}s.stair=null;
 shot('balcony-floor','balcony',470,735,1);
 for(const u of [.2,.45,.7,1]){s.balconySeat433=true;s.chair434={phase:u===1?'seated':'lowering',progress:u};shot('chair-'+u,'balcony',720,735,1);}delete s.balconySeat433;delete s.chair434;
 const frames=[],gallery=createCanvas(8*240,6*280),gc=gallery.getContext('2d');gc.fillStyle='#36434e';gc.fillRect(0,0,gallery.width,gallery.height);let row=0;
 for(const costume of ['default','pheasant-kimono','pheasant-kimono-blue'])for(const running of [false,true]){const bounds=[];for(let i=0;i<8;i++){
  Object.assign(p,{costume,x:120,y:255,walk:1,running,walkPhase:i/8,dir:1});const cv=createCanvas(240,280),c=cv.getContext('2d');sb.HomeView338.actor(c,g);const a=c.getImageData(0,0,240,280).data;let lo=280,hi=0,left=240,right=0;
  for(let n=3;n<a.length;n+=4)if(a[n]>96){const y=Math.floor((n-3)/4/240),x=(n-3)/4%240;lo=Math.min(lo,y);hi=Math.max(hi,y);left=Math.min(left,x);right=Math.max(right,x);}
  A(lo>0&&left>0&&right<239&&hi<279,'unclipped full body');if(!running)A(Math.abs(lo-39)<=2,'level registered walk head');bounds.push({top:lo,bottom:hi,left,right});gc.drawImage(cv,i*240,row*280);frames.push({costume,running,frame:i,bounds:bounds.at(-1)});
 }if(!running)A(Math.max(...bounds.map(v=>v.top))-Math.min(...bounds.map(v=>v.top))<=2,'no uneven whole-body head bounce');row++;}
 fs.writeFileSync(out+'/walk-run-frames.png',gallery.toBuffer('image/png'));
 const specialized=[];
 for(const costume of ['default','pheasant-kimono','pheasant-kimono-blue'])for(const dir of [-1,1])for(let i=0;i<4;i++){
  s.stair=.4;Object.assign(p,{costume,dir,x:120,y:255,walk:1,running:false,walkPhase:i/4});const cv=createCanvas(240,280),c=cv.getContext('2d');sb.HomeView338.actor(c,g);const a=c.getImageData(0,0,240,280).data;let visible=0;for(let j=3;j<a.length;j+=4)if(a[j]>96)visible++;A(visible>3000,'visible connected stair body');specialized.push({costume,dir,stairs:i,visible});
 }s.stair=null;
 const seatGallery=createCanvas(1600,900),sg=seatGallery.getContext('2d');sg.fillStyle='#36434e';sg.fillRect(0,0,1600,900);
 for(const [row,costume]of ['default','pheasant-kimono','pheasant-kimono-blue'].entries())for(const [i,u]of [.2,.45,.7,1].entries()){
  s.chair434={phase:'lowering',progress:u};s.balconySeat433=true;Object.assign(p,{costume,walk:0,running:false,x:720,y:735});const cv=createCanvas(400,300),c=cv.getContext('2d');c.translate(200-790,150-621);sb.HomeView338.actor(c,g);const a=c.getImageData(0,0,400,300).data;let visible=0;for(let j=3;j<a.length;j+=4)if(a[j]>96)visible++;A(visible>3000,'visible supported seating pose');specialized.push({costume,seat:i,visible});sg.drawImage(cv,i*400,row*300);
 }delete s.chair434;delete s.balconySeat433;fs.writeFileSync(out+'/three-costume-seat-poses.png',seatGallery.toBuffer('image/png'));
 const weather=[];for(const [name,e]of [['day',{hour:12}],['night',{hour:23}],['rain',{hour:17,rain:1}],['snow',{hour:8,snow:1,temperatureF:20,snowCover:1}]]){environment={hour:12,rain:0,snow:0,cloud:0,fog:0,windMph:8,temperatureF:65,wetness:0,snowCover:0,...e};const before=JSON.stringify(environment),cv=shot('balcony-'+name,'balcony',470,735,1);A.equal(JSON.stringify(environment),before,'render does not mutate weather');weather.push(crypto.createHash('sha256').update(cv.toBuffer('image/png')).digest('hex'));}A.equal(new Set(weather).size,4);
 const occlusion=[];for(const hour of [12,23]){environment={...environment,hour,rain:0,snow:0,snowCover:0};const cv=shot('weights-'+hour,'interior',480,420,1),c=cv.getContext('2d');const x=Math.round(624*2700/2172*2),y=Math.round((-265+320*2700/2172-s.camera.y)*2);occlusion.push([...c.getImageData(x,y,1,1).data]);}A.deepEqual(occlusion[0],occlusion[1],'weight plate is not overwritten by time-changing window');
 fs.writeFileSync('reports434/render-checks.json',JSON.stringify({passed:true,frames,specialized,captures,weatherStates:4,plateOcclusionPixels:occlusion,backingResolution:[1920,1080],manual:'Art, physical controller and complete browser traversal remain manual.'},null,2));console.log('PASS434 render',frames.length+specialized.length,'walk/run/stair/seating poses, 2x backing, four weather states and weight occlusion');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>clearInterval(keep));
