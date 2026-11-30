'use strict';

const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),published=require('../tools/forest499/published-render.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const canonical=s=>s.replaceAll('\r\n','\n');

// Reuse the coordinator's ready renderer. Merely requiring this test never boots Canvas.
async function run(r){
 A(r?.fighterContext&&r?.randomState,'pass the actual ready published-render instance');
 A(r.renderMetadata.ready,'published asset/readiness barrier passed');
 const {N,sb}=r,view=sb.GrabView245;
 A.equal(typeof view?.financialPainPose,'function');
 const production=fs.readFileSync(path.join(root,'dist/grab-view245.js'),'utf8');
 A.equal(hash(canonical(view.financialPainPose.toString())),hash(canonical(published.authoredFunction(production,'financialPainPose'))),'executed helper is actual applied source, not candidate injection');
 for(const file of['sprites.js','grab-view245.js'])A.equal(r.renderMetadata.published.rendererSourcePins[file],hash(fs.readFileSync(path.join(root,'dist',file))),'compiled renderer source pin '+file);
 const pain=view.finance[3],fallback=sb.PolishedSprites.sheets.security.frames[3],scale=sb.FinancialHeld245Data.scales[1];
 A(pain?.image?.width>0&&pain.image.height>0,'existing prepared blue recoil image is decoded');
 A.equal(pain.image.renderSource,'assets/sprites/financial-held245-3.webp');
 A.equal(scale,.3116129032258065);
 A(Math.abs(view.finance[2].h*scale-336*.46)<1e-9,'shared held-family normal stature matches authored standing security');
 A.equal(pain.y+pain.h,0,'authored source soles are registered to local floor');

 const out=path.resolve(root,'../../../outputs/Forest499/security-production');fs.mkdirSync(out,{recursive:true});
 const rows=[],residualRows=[],negativeRows=[],api=view.financialPainPose,apiDescriptor=Object.getOwnPropertyDescriptor(view,'financialPainPose');
 // These four historical receipts are read by views/diagnostics/playback only.
 // No Native controller consumes them. Keep every other field, including unknown
 // future fields and all actual action/recovery clocks, in the strict comparison.
 const presentationReceipts=new Set(['hitReactionVisual298','_viewTime248','continuityVisual296','contactRender302']);
 function snapshot(g,e){return JSON.stringify({time:g.time,camera:g.camera,events:g.events.length,actor:Object.fromEntries(Object.entries(e).filter(([k])=>!presentationReceipts.has(k)))});}
 function fixture(dir,recovering){
  const g=new N.Brawler();A(g.selectHero('forest'));
  Object.assign(g,{playing:true,enemies:[],pending:[],items:[],props:[]});
  const e=g.deployEnemy({type:'security',x:650,y:480});
  Object.assign(e,{dir,activeAt:0,inv:0,wakeInv:0,wakeArmor:0,wetness:0});g.enemies=[e];
  Object.assign(g.player,{x:e.x+dir*250,y:e.y,inv:999});
  // Native Otis armor otherwise correctly prevents ordinary hitstun. Admit its
  // actual vulnerable winded window rather than forcing damage or injecting stun.
  g.enemyAct(e,'winded',1.65,99);A.equal(e.act?.name,'winded');
  e.recovering=recovering; // pre-existing punishable-recovery condition under test
  const hp=e.hp;A(g.damage(e,5,-dir,false,{attacker:g.player}));
  A(e.hp<hp&&e.stun>0&&!e.down,'actual nonforced Native damage generated standing hurt');
  A.equal(e.dir,dir,'actual post-hit facing');
  if(recovering)A(e.recovering>0,'Native hurt overlaps the existing recovery timer');
  return{g,e};
 }
 function paint(g,e,expected,name){
  const c=r.createCanvas(480,540),ctx=c.getContext('2d'),calls=[],returns=[],before=snapshot(g,e),rng=r.randomState();
  ctx.fillStyle='#29343c';ctx.fillRect(0,0,c.width,c.height);
  // Keep actual drawActor world/root/visual1.10 policy; only move its viewport.
  ctx.translate(240-(e.x-g.camera),515-e.y);
  const prototype=Object.getPrototypeOf(ctx),oldImage=prototype.drawImage,oldDraw=sb.PolishedSprites.draw,origins=new WeakMap();
  prototype.drawImage=function(im,...a){const roots=new Set(im===expected?[expected]:origins.get(im)||[]);calls.push({image:im,roots});origins.set(this.canvas,new Set([...(origins.get(this.canvas)||[]),...roots]));return oldImage.call(this,im,...a);};
  sb.PolishedSprites.draw=function(...a){const result=oldDraw.apply(this,a);returns.push({actor:a[1],result});return result;};
  try{r.fighterContext(g,ctx).drawActor(e);}finally{prototype.drawImage=oldImage;sb.PolishedSprites.draw=oldDraw;}
  A(returns.some(q=>q.actor===e&&q.result===true),'actual game360 paint route returned true for the original actor');
  A.equal(snapshot(g,e),before,'paint preserves every Native actor field and clock');
  A.equal(r.randomState(),rng,'paint does not advance Native RNG');
  if(calls.filter(q=>q.image===expected).length!==1)fs.writeFileSync(path.join(out,'failed-body-route.json'),JSON.stringify({name,expected:{source:expected.renderSource,width:expected.width,height:expected.height},calls:calls.map(q=>({source:q.image.renderSource,width:q.image.width,height:q.image.height,roots:[...q.roots].map(x=>x.renderSource)})),actor:e},null,2));
  A.equal(calls.filter(q=>q.image===expected).length,1,'exact prepared correct-family body image used once');
  A(!calls.some(q=>q.image.width===263&&q.image.height===233),'masked financialTech3 robber canvas must not paint');
  A(calls.every(q=>q.roots.has(expected)),'additional image paints must carry this same body, never a second actor image');
  let blue=0;const bytes=ctx.getImageData(0,0,c.width,c.height).data;
  for(let i=0;i<bytes.length;i+=4)if(bytes[i+3]>100&&bytes[i+2]>70&&bytes[i+2]>bytes[i]*1.2&&bytes[i+2]>bytes[i+1]*1.1)blue++;
  A(blue>300,'real blue uniform pixels, not blank/shadow-only paint');
  if(name)fs.writeFileSync(path.join(out,name+'.png'),c.toBuffer('image/png'));
  return{blue,sourceBodyPaints:1,compositeCarriers:calls.length-1,images:calls.map(({image:im})=>({source:im.renderSource||null,width:im.width,height:im.height})),returnedTrue:true,nativePreserved:true,rngPreserved:true};
 }

 let helperCalls=0;
 view.financialPainPose=function(f){helperCalls++;return api.call(this,f);};
 try{
  for(const hz of[30,60,120])for(const dir of[1,-1])for(const recovering of[0,.3]){
   const{g,e}=fixture(dir,recovering);g.tick(1/hz,{});
   A(e.stun>0&&!e.down,'Native hurt remains active after the actual '+hz+'Hz tick');
   if(recovering)A(e.recovering>0,'positive recovery overlap after tick');
   const before=JSON.stringify(e),q=api(e);A.equal(q.frame,pain);A.equal(q.scale,scale);A.equal(JSON.stringify(e),before,'pure API does not tag or mutate actor');
   A.equal(sb.EnemyReactions290.classify(e,g.time)?.phase,'medium','actual clean hit retains authored mesh reaction');
   const count=helperCalls,result=paint(g,e,sb.PolishedSprites.sheets.security.frames[0].image,'clean-hurt-'+hz+'-'+dir+'-recovery-'+!!recovering);
   A.equal(helperCalls,count,'higher-priority clean reaction captures blue idle, without bypassing its existing owner');
   rows.push({hz,dir,recovering:e.recovering,stun:e.stun,owner:'EnemyReactions290 blue idle mesh',visualScale:sb.NightshadeWorld348.visualFighterScale(e,g),...result});
   // Deliberate presentation-state fixture: absence of a clean-reaction receipt
   // exercises the lower financial fallback. This is not a claimed Native timeline.
   const residual={...e,reaction274:null};g.enemies=[residual];
   A.equal(sb.EnemyReactions290.classify(residual,g.time),null);
   const lowerCount=helperCalls,lower=paint(g,residual,pain.image,'residual-hurt-'+hz+'-'+dir+'-recovery-'+!!recovering);
   A(helperCalls>lowerCount,'residual stun reaches actual financial pain mapping');
   residualRows.push({hz,dir,recovering:residual.recovering,scope:'presentation fixture without clean reaction receipt',...lower});
  }
 }finally{Object.defineProperty(view,'financialPainPose',apiDescriptor);}

 const{g,e}=fixture(1,.3);
 const negatives=[
  ['other-enforcer',{type:'enforcer'}],['other-robber',{type:'robber'}],['dead',{hp:0}],['not-hurt',{stun:0}],
  ['down',{down:1}],['flight',{flight:{}}],['jump',{jump:.1}],['held',{heldBy:{}}],['holder',{hold:{}}],
  ['paired',{pairVisual:{}}],['held-prop',{heldWeapon248:{kind:'pipe'}}],['pcbi-hidden',{pcbiAboard316:true}],
  ['worker',{worker233:true}],['prison',{prisonGuard224:true}],['casino',{casinoSecurity192:true}],
  ['route-truck',{routeTruck197:true}],['lab',{labWorker166:true}],['baylor',{baylor237:true}],['colt',{colt204:true}],['scientist',{scientist166:true}]
 ];
 for(const[name,extra]of negatives){const f={...e,...extra},before=JSON.stringify(f),rng=r.randomState();A.equal(api(f),null,name+' must retain its own actor/state owner');A.equal(JSON.stringify(f),before);A.equal(r.randomState(),rng);negativeRows.push(name);}
 A.equal(negativeRows.length,20);
 // Same actual compiled drawActor and sprites path: availability fixtures change
 // only the API/cache readiness, never renderer source or actor identity tags.
 const fallbackRows=[];
 for(const dir of[1,-1]){
  const{g,e}=fixture(dir,.3);e.reaction274=null;
  A.equal(sb.EnemyReactions290.classify(e,g.time),null,'readiness fixture explicitly exercises lower-owner path');
  try{delete view.financialPainPose;fallbackRows.push({dir,kind:'missing-api',...paint(g,e,fallback.image,'fallback-missing-api-'+dir)});}finally{Object.defineProperty(view,'financialPainPose',apiDescriptor);}
  try{view.finance[3]=undefined;A.equal(api(e),null);fallbackRows.push({dir,kind:'cache-unready',...paint(g,e,fallback.image,'fallback-unready-'+dir)});}finally{view.finance[3]=pain;}
 }
 const report={scope:'Production modules only, actual published game360 drawActor. Native deploy/winded/nonforced damage and30/60/120Hz tick verify clean blue mesh reactions. Explicit presentation fixtures without clean reaction receipts verify residual stun and missing API/cache fallback; not Native reachability claims. Original overconstrained exact-pain failure retained separately. Not full game-loop/art/NPC-spawn certification.',published:r.renderMetadata.published,sourcePins:{sprites:hash(fs.readFileSync(path.join(root,'dist/sprites.js'))),grab245:hash(fs.readFileSync(path.join(root,'dist/grab-view245.js')))},rows,residualRows,negativeRows,fallbackRows,allowedPresentationReceipts:[...presentationReceipts]};
 fs.writeFileSync(path.join(out,'security499-hurt.json'),JSON.stringify(report,null,2));
 console.log('PASS security499 production hurt',rows.length,'Native clean cases;',residualRows.length,'explicit residual fixtures;',negativeRows.length,'pure API negatives;',fallbackRows.length,'correct blue fallbacks');
 return report;
}

module.exports=run;module.exports.run=run;
if(require.main===module)published.load(499).then(run).catch(error=>{console.error(error);process.exitCode=1;});
