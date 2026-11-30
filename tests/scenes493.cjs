'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
async function preload(){
 const requested=[],sb={WrestlingArena:{},NeonCombat:{},PolishedSprites:{ready:Promise.resolve()},Image:class{set src(s){this.srcPath=s;requested.push(this);}}};sb.globalThis=sb;vm.createContext(sb);vm.runInContext(fs.readFileSync('dist/wrestling-arena-view.js','utf8'),sb);
 A.equal(requested.length,6);A(requested.some(i=>i.srcPath.endsWith('/street.avif')));A(!sb.WrestlingArenaView.isReady('street'));
 const header=requested.find(i=>i.srcPath.endsWith('/street.avif'));header.naturalWidth=1500;header.naturalHeight=540;A(!sb.WrestlingArenaView.isReady('street'),'known header dimensions cannot bypass actual image onload');
 let complete=false;sb.PolishedSprites.ready.then(()=>complete=true);await Promise.resolve();A(!complete,'startup waits for real decoded backgrounds');
 for(const image of requested){image.naturalWidth=1500;image.naturalHeight=540;image.onload();}await sb.PolishedSprites.ready;A(sb.WrestlingArenaView.isReady('street'));
}
function transition(){
 const {N,context}=require('./enemy-rework-runtime.cjs')(),g=new N.Brawler(),arena=N.WrestlingArena;
 A(context.NeonScenes71.start(g,'hotel-alley'));const parentEnemies=g.enemies,world=g.environment156,hero=g.player;
 Object.assign(hero,{x:arena.junction,prevX:arena.junction,y:497,prevY:497,stun:0,inv:5});
 const previous=context.WrestlingArenaView;let decoded=false;context.WrestlingArenaView={isReady:()=>decoded};
 try{
  for(let i=0;i<90;i++)g.tick(1/60,{down:true});
  A.equal(g.zone,4);A.equal(g.transition.phase,'out');A.equal(g.transitionAlpha,1);A.equal(g.enemies,parentEnemies);A.equal(g.player,hero);A.equal(g.environment156,world);
  decoded=true;for(let i=0;i<30;i++)g.tick(1/60,{});
  A(arena.active(g));A.equal(arena.level(g).key,'street');A.equal(g.transition,null);A.equal(g.transitionAlpha,0);A.equal(g.player,hero);A.equal(g.environment156,world);
 }finally{context.WrestlingArenaView=previous;}
}
async function pixels(){
 const {renderLoad}=require('../tools/fighter-render/load.cjs'),f=await renderLoad(493),{N,sb,createCanvas}=f,g=new N.Brawler();
 g.selectHero('reina');sb.DowntownRuntime345=g;const canvas=createCanvas(440,400),c=canvas.getContext('2d');let poses=0;
 function draw(actor,time,downtown){g.downtown345=downtown;c.clearRect(0,0,440,400);c.save();c.translate(220,350);c.scale(actor.dir,1);sb.PolishedSprites.draw(c,actor,time,1);c.restore();const bytes=Buffer.from(c.getImageData(0,0,440,400).data);A(bytes.some((v,i)=>i%4===3&&v>100),'actual Native Marcus pixels remain visible');return bytes;}
 for(const dir of [-1,1])for(const state of [
  {},{stun:.5,reaction274:{at:0,duration:.5,kind:'medium',result:'clean'}},
  {flight:{style:'palm',t:.15,total:.45},fall287:{back:true,sourceDir:dir}},
  ...[.15,.45,1.12,1.3].map(age=>({down:1,downAge:age,downTotal:1.45,landed:age>.3,fall287:{back:true,sourceDir:dir}})),
  {recovering:.05,standingLock:.05,fall287:{back:true,sourceDir:dir},knockdown299:{stoodAt:0}}
 ]){
  const actor=N.actor('thug',500,480);Object.assign(actor,{dir,hp:60,maxHp:60,stun:0,down:0,act:null,weapon:null,heldWeapon248:null,hitFlash:0},state);
  const baseline=draw(actor,.03,false),current=draw(actor,.03,true);A.deepEqual(current,baseline,'Downtown retains actual Native Marcus identity through hurt/fall/rise/settle');poses++;
 }
 if(!N.FrankieFrames)vm.runInContext(fs.readFileSync('dist/frankie-frames.js','utf8'),sb);
 let frankiePoses=0;for(const dir of [-1,1])for(const time of [.10,.39,.80]){const actor=N.actor('biker',500,480);actor.dir=dir;actor.act={name:'chainLash',t:time,total:1.1,frankieTiming:N.FrankieFrames.timings.chainLash};A.deepEqual(draw(actor,time,true),draw(actor,time,false),'Frankie chain phases retain actual Native full-body renderer');frankiePoses++;}
 const combined='../../../outputs/SceneAudit493/combined';fs.mkdirSync(combined,{recursive:true});let sprayPoses=0;
 const shipping=fs.readFileSync('dist/game360.js','utf8'),mist=shipping.match(/for\(const spray of game\.effects\)if\(spray\.kind==='carmenSpray'\)\{[\s\S]*?\n\}\n(?=globalThis\.SyndicateBaseView)/)?.[0];A(mist,'actual shipping spray FX loop remains present');
 for(const dir of [-1,1])for(const raised of [false,true]){
  const actor=N.actor('cop',500,480);Object.assign(actor,{dir,hp:60,maxHp:60,stun:0,down:0,walk:0,act:{name:'carmenSpray',enemies210:true,t:raised?.4:0,hitAt:.4,total:1,dir210:dir}});
  const native=draw(actor,.4,false),current=draw(actor,.4,true);A.deepEqual(current,native,'Downtown retains native Carmen spray body and raised can');
  const canX=dir===1?284:149,can=c.getImageData(canX,258,7,5).data;
  if(raised)A(Array.from(can).some((v,i)=>i%4===0&&v===189&&can[i+1]===116&&can[i+2]===97&&can[i+3]===255),'native spray can has actual opaque pixels in correct facing');
  const before=Buffer.from(c.getImageData(0,0,440,400).data),game={camera:0,effects:[{kind:'carmenSpray',x:220+dir*64,y:258,dir,life:.115,total:.23}]},state=JSON.stringify(game);let circles=0;const arc=c.arc;c.arc=function(...args){circles++;return arc.apply(this,args);};try{vm.runInNewContext(mist,{ctx:c,game});}finally{c.arc=arc;}A.equal(circles,14,'actual shipping spray mist drawn');A.equal(JSON.stringify(game),state,'render preserves native effect clocks');A.notDeepEqual(Buffer.from(c.getImageData(0,0,440,400).data),before,'mist adds visible pixels');A.equal(c.globalAlpha,1,'mist restores alpha');fs.writeFileSync(combined+'/carmen-spray-'+dir+'-'+(raised?'raised':'windup')+'.png',canvas.toBuffer('image/png'));sprayPoses++;
 }
 A.equal(sprayPoses,4);
 const out='../../../outputs/SceneAudit493';fs.mkdirSync(out,{recursive:true});A(sb.NeonScenes71.start(g,'hotel-kitchen'));g.downtown345=true;
 const surface=createCanvas(960,540),pen=surface.getContext('2d'),im=sb.DowntownView348.images.oldKitchen;A.equal(im.naturalWidth,2172);A.equal(im.naturalHeight,724);
 const z=g.zoneDefinition,crop=sb.DowntownView348.fit(im,0,z.end-z.start,540,1);
 for(const [name,camera]of [['left',z.start],['right',z.end-960]]){g.camera=camera;A(sb.DowntownView348.scene(pen,g));fs.writeFileSync(out+'/kitchen-current-'+name+'.png',surface.toBuffer('image/png'));}
 await f.ensureRenderModules(['wrestling-arena.js','wrestling-arena-view.js']);const V=sb.WrestlingArenaView,{Image}=require('../tools/fighter-render/prerequisites.cjs').requireCanvas(),art={};
 for(const [key,path]of Object.entries({hotelBack:'hotel-back-alley66.webp',nightlifeExtra:'hotel-nightlife-extra73.webp',nightlifeAlt:'hotel-nightlife63.webp'})){const image=new Image();image.src=fs.readFileSync('dist/assets/'+path);await image.decode();art[key]=image;}
 A(sb.NeonScenes71.start(g,'hotel-alley'));g.downtown345=true;const nativeStart=g.zoneDefinition.start,nativeEnd=g.zoneDefinition.end,routeEnd=N.ZONES[4].end+N.HOTEL_NIGHTLIFE_EXTRA,junction=N.WrestlingArena.junction,plan=V.hotelRouteLayout(g,art),world=g.environment156.reproduction();
 A(Math.abs(plan.backWidth/540-art.hotelBack.naturalWidth/art.hotelBack.naturalHeight)<1e-12,'complete back plate uses natural aspect');
 A(plan.panels[1].x>plan.opening.right+40,'join occurs beyond the complete perspective opening');A.equal(plan.panels[2].x,nativeStart+2350);A.equal(plan.panels[2].x+plan.panels[2].width,routeEnd);
 for(const [name,camera]of [['left',nativeStart],['junction',junction-480],['join',plan.panels[1].x-480],['end',routeEnd-960]]){
  g.camera=camera;A(V.hotelRoute(pen,g,art));const bytes=pen.getImageData(0,0,960,540).data;A(bytes.every((v,i)=>i%4!==3||v===255),'no visible camera hole');fs.writeFileSync(out+'/hotel-route-current-'+name+'.png',surface.toBuffer('image/png'));
 }
 g.camera=nativeStart;V.hotelRoute(pen,g,art);const expected=createCanvas(960,540).getContext('2d');expected.imageSmoothingQuality='high';expected.drawImage(art.hotelBack,0,0,art.hotelBack.naturalWidth,art.hotelBack.naturalHeight,0,0,plan.backWidth,540);
 A.deepEqual(Buffer.from(pen.getImageData(0,430,960,110).data),Buffer.from(expected.getImageData(0,430,960,110).data),'authored bottom road remains part of the same perspective source');
 const bad=createCanvas(960,540).getContext('2d');bad.drawImage(art.hotelBack,0,0,art.hotelBack.naturalWidth,art.hotelBack.naturalHeight,0,-20,1250,720);A.notDeepEqual(Buffer.from(bad.getImageData(0,430,960,110).data),Buffer.from(expected.getImageData(0,430,960,110).data),'detector rejects the original bottom-cropping projection');
 A.equal(g.zoneDefinition.start,nativeStart);A.equal(g.zoneDefinition.end,nativeEnd);A.equal(N.WrestlingArena.junction,junction);A.deepEqual(g.environment156.reproduction(),world);
 for(const file of ['game.js','game360.js'])A(fs.readFileSync('dist/'+file,'utf8').includes('WrestlingArenaView?.hotelRoute?.(ctx,game,images)'),file+' shipping route uses corrected helper');
 console.log(JSON.stringify({suite:'scenes493',decodedPlatePreload:6,delayedNativeTransition:true,marcusActualCanvasPoses:poses,frankieActualCanvasPoses:frankiePoses,carmenSprayActualCanvasPoses:sprayPoses,kitchenDimensions:[2172,724],kitchenNativeCrop:crop,routeBackWidth:plan.backWidth,routeOpening:plan.opening,routeJoin:plan.panels[1].x,routeCameras:4,legacyCropNegative:true,nativeAnchorsPreserved:true}));
}
(async()=>{await preload();transition();await pixels();})().catch(e=>{console.error(e);process.exitCode=1;});
