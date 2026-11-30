'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const {renderLoad}=require('../tools/qa242/reina389-render-runtime.cjs');
const digest=c=>crypto.createHash('sha256').update(c.toBuffer('image/png')).digest('hex');

(async()=>{
 const {N,sb,createCanvas,ensureRenderModules}=await renderLoad(432,false,false,{publishedDowntown:true,nativeFlint394:true});
 await ensureRenderModules(['reina-pheasant432-data.js','reina-pheasant432.js','reina-uniform-data.js','reina-costume.js']);
 const P=sb.ReinaPheasant432,R=sb.ReinaCostume;
 assert(await P.ready);
 assert(await R.ready);
 const g=new N.Brawler();
 g.selectHero('reina');
 g.downtown345=g.nightshade348=true;
 sb.DowntownRuntime345=g;
 const p=g.player;
 Object.assign(p,{x:170,y:205,dir:1});
 const homeState={elapsed:0};
 function home(costume,walk=false,phase=0,seat=false){
  const cv=createCanvas(340,240),c=cv.getContext('2d');
  Object.assign(p,{walk:walk?1:0,walkPhase:phase,costume});
  homeState.seat339=seat?{progress:1}:null;
  assert(P.home(c,{...g,player:p,homeNav338:homeState}));
  return digest(cv);
 }
 const idle=home('default');
 assert.equal(idle,home('royal-uniform'));
 assert.equal(idle,home('pheasant-kimono'));
 assert.notEqual(idle,home('default',false,0,true));
 const blue='pheasant-kimono-blue';
 assert(P.supports(blue));
 assert.notEqual(idle,home(blue));
 assert.notEqual(home('default',false,0,true),home(blue,false,0,true));
 R.selectPlayer(actor=>actor===p&&blue);
 assert.equal(home('default'),home(blue));
 R.selectPlayer(()=>false);
 const stride=sb.ReinaPheasant432Data.walk.length;
 assert.equal(stride,8);
 const walk=Array.from({length:stride},(_,i)=>home('default',true,(i+.25)/stride));
 assert.equal(new Set(walk).size,stride);
 const blueWalk=Array.from({length:stride},(_,i)=>home(blue,true,(i+.25)/stride));
 assert.equal(new Set(blueWalk).size,stride);
 assert(blueWalk.every((frame,i)=>frame!==walk[i]));
 assert.equal(N.Home338.walkSpeed(p),150);
 assert.notEqual(N.Home338.walkSpeed(N.actor('orion',0,0)),150);
 assert(!P.home(createCanvas(2,2).getContext('2d'),{player:N.actor('nova',0,0),homeNav338:{}}));

 g.player=p;
 p.walk=0;
 function render(outfit){
  const cv=createCanvas(380,260),c=cv.getContext('2d');
  p.costume=outfit;
  const before=[p.x,p.y,p.hp,p.defense,p.act?.t,g.time];
  const k=N.Forest125.scale(p);
  c.translate(190,219);
  c.scale(p.dir*k,k);
  R.scope(c,p,()=>sb.PolishedSprites.draw(c,p,g.time,k));
  assert.deepEqual([p.x,p.y,p.hp,p.defense,p.act?.t,g.time],before);
  return cv;
 }
 const original=render('royal-uniform'),kimono=render('pheasant-kimono'),blueKimono=render(blue);
 assert.notEqual(digest(original),digest(kimono),'the black embroidered battle material renders');
 const rgba=cv=>cv.getContext('2d').getImageData(0,0,380,260).data;
 const bounds=data=>{
  let minX=380,minY=260,maxX=0,maxY=0;
  for(let i=0;i<380*260;i++)if(data[i*4+3]>100){
   const x=i%380,y=Math.floor(i/380);
   minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
  }
  return [minX,minY,maxX,maxY];
 };
 assert.deepEqual(bounds(rgba(original)),bounds(rgba(kimono)),'silhouette and contact anchors preserve the native scabbard');
 assert.notEqual(digest(kimono),digest(blueKimono),'blue hair changes the battle art');
 assert.deepEqual(bounds(rgba(kimono)),bounds(rgba(blueKimono)),'both hair colors retain the same pose');
 assert.equal(digest(render('pheasant-kimono')),digest(kimono),'battle variant caches are independent');
 const atlas=new Set(),blueAtlas=new Set();
 for(const dir of [-1,1]){
  p.dir=dir;
  g.playing=true;
  g.command('attack',{});
  for(let step=0;step<22;step++){
   atlas.add(digest(render('pheasant-kimono')));
   blueAtlas.add(digest(render(blue)));
   g.tick(1/60,{});
  }
 }
 assert(atlas.size>=5&&blueAtlas.size>=5);
 const portraits=['royal-uniform','pheasant-kimono',blue].map(outfit=>{
  const cv=createCanvas(128,128);
  p.costume=outfit;
  assert(R.portrait(cv.getContext('2d'),p,0,0,128));
  return digest(cv);
 });
 assert.equal(new Set(portraits).size,3);
 assert(fs.readFileSync('dist/downtown360.html','utf8').includes('value="pheasant-kimono"'));
 assert(fs.readFileSync('dist/downtown360.html','utf8').includes('value="'+blue+'"'));
 console.log('PASS Reina alternate home, seated poses, eight-frame gait, native battle framing, and selectable portrait');
})().catch(e=>{console.error(e);process.exitCode=1;});
