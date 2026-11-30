'use strict';
// Synthetic core-state source/style inventory, NOT animation or gameplay certification.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.resolve(process.argv[2]||''),published=process.argv.includes('--published'),cw=published?320:240,ch=published?380:300;
if(!process.argv[2])throw Error('Supply an output directory.');process.chdir(root);fs.mkdirSync(out,{recursive:true});
const C=require('../fighter-render/prerequisites.cjs').requireCanvas(),ctxProto=C.createCanvas(1,1).getContext('2d').constructor.prototype;
const original=ctxProto.drawImage,lineage=new WeakMap();
ctxProto.drawImage=function(source,...args){const refs=new Set(lineage.get(this.canvas)||[]);for(const name of lineage.get(source)||[])refs.add(name);if(source.renderSource)refs.add(source.renderSource);lineage.set(this.canvas,refs);return original.call(this,source,...args);};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const r=published?await require('./published-render.cjs').load(499):await require('../fighter-render/load.cjs').renderLoad(499),{N,sb}=r;
 const states=['idle','walk','block','hurt','down','get-up'],records=[];
 const allEntities=[...Object.keys(N.HEROES).map(type=>({type,kind:'hero'})),...Object.keys(N.ENEMY_NAMES).map(type=>({type,kind:'enemy'})),{type:'gunner125',kind:'companion'}];
 const typeArgument=process.argv.find(q=>q.startsWith('--types=')),selected=typeArgument?typeArgument.slice(8).split(','):null;
 if(selected)for(const type of selected)A(allEntities.some(q=>q.type===type),'unknown requested actor '+type);
 const entities=selected?allEntities.filter(q=>selected.includes(q.type)):allEntities;
 for(const entity of entities)for(const dir of published?[1,-1]:[1]){
  const canvas=C.createCanvas(cw*3,ch*2),c=canvas.getContext('2d');c.fillStyle='#29343c';c.fillRect(0,0,canvas.width,canvas.height);
  const entityStates=entity.kind==='companion'?['idle','walk','guard','stunned','recovering','bite']:states;
  for(let index=0;index<entityStates.length;index++){
   const g=new N.Brawler();if(entity.kind==='hero')g.selectHero(entity.type);else g.selectHero('forest');g.time=2;
   if(published){g.downtown345=true;g.enemies=[];}
   const pcbi=published&&entity.kind==='enemy'&&N.PCBI316?.isId(entity.type);
   // PCBI's authored practice/spawn owner initializes pcbi316; generic deployEnemy
   // predates that owner and is not a valid PCBI initialization route.
   const f=entity.kind==='hero'?g.player:entity.kind==='companion'?(N.Forest125.makeDog(g),g.gunner125):pcbi?N.PCBI316.spawn(g,entity.type,480,500,{practice:true}):published?g.deployEnemy({type:entity.type,x:500,y:480}):N.actor(entity.type,500,480);
   A(f,'authored actor initialization returned an actor');if(pcbi)A.equal(f.pcbi316?.id,entity.type,'authored PCBI practice spawn initializes its identity');
   Object.assign(f,{x:500,y:480,prevX:500,prevY:480,dir,fade:1,act:null,hold:null,heldBy:null,pairVisual:null,down:0,downAge:0,downTotal:1.8,flight:null,jump:0,stun:0,shock:0,walk:0,blocking:false,guarding:0,dormant:false,inv:0,wakeInv:0});
   const state=entityStates[index];
   if(state==='walk')Object.assign(f,{walk:1,walkPhase:.375,gaitPhase127:.375,gaitRun127:false,gait281:{phase:.375},phase:.375,state:'walk'});
   if(state==='block')Object.assign(f,entity.kind==='hero'?{blocking:true}:entity.kind==='companion'?{state:'guard'}:{guarding:.2});
   if(state==='hurt')Object.assign(f,{stun:.2,hitFlash:.05});
   if(entity.kind==='companion'){
    if(state==='guard'||state==='bite')f.state=state;
    if(state==='stunned'||state==='recovering'){const ai=N.Companion126.init(g);ai.state=state==='stunned'?'Stunned':'Recovering';ai.stunStart=1.9;ai.stunUntil=1.8;}
   }
   if(state==='down'||state==='get-up')Object.assign(f,{down:state==='down'?1.3:.12,downAge:state==='down'?.5:1.68,downTotal:1.8,noBounce:true,landed:true,knocked:true,fallFrom:500,fallTo:500});
   const fields=['x','y','hp','down','downAge','downTotal','stun','shock','walk','blocking','guarding','dir','weapon'];
   const before=JSON.stringify(Object.fromEntries(fields.map(key=>[key,f[key]])));
   const col=index%3,row=Math.floor(index/3),randomBefore=r.randomState();c.save();
   if(published)c.translate(col*cw+cw/2-(f.x-g.camera),row*ch+ch-22-f.y);
   else{c.translate(col*cw+cw/2,row*ch+ch-22);c.scale(1.46515635*(entity.type==='enforcer'?1.15:entity.type==='broxton'?1.05:1),1.46515635*(entity.type==='enforcer'?1.15:entity.type==='broxton'?1.05:1));}
   lineage.set(canvas,new Set());let error=null;
   let imageDraws=0;const prior=c.drawImage;c.drawImage=function(...args){imageDraws++;return prior.apply(this,args);};
   let errorStack=null;try{if(published)r.fighterContext(g,c).drawActor(f);else sb.PolishedSprites.draw(c,f,2,1);}catch(e){error=e.message;errorStack=e.stack;}finally{c.drawImage=prior;}
   const sources=[...lineage.get(canvas)||[]];c.restore();
   const pixels=c.getImageData(col*cw,row*ch,cw,ch).data;let paintedPixels=0;
   for(let k=0;k<pixels.length;k+=4)if(pixels[k]!==41||pixels[k+1]!==52||pixels[k+2]!==60)paintedPixels++;
   if(!paintedPixels||!imageDraws)error=error||'No fighter image paint: shadow alone or an unsupported fallback is not passing coverage.';
   c.fillStyle='#e5edf1';c.font='14px sans-serif';c.fillText(state,col*cw+12,row*ch+20);
   const after=JSON.stringify(Object.fromEntries(fields.map(key=>[key,f[key]])));
   records.push({...entity,dir,state,initialization:pcbi?'authored PCBI316 practice spawn; not scripted encounter certification':entity.kind==='enemy'&&published?'actual deployEnemy hooks':'hero selection or base actor fixture',weapon:f.weapon??null,sources,error,errorStack,paintedPixels,imageDraws,nativeCoreFieldsPreserved:before===after,combatRngPreserved:randomBefore===r.randomState(),decision:error?'unsupported-render-route':'needs-visual-review'});
  }
  const bytes=canvas.toBuffer('image/png');fs.writeFileSync(path.join(out,entity.kind+'-'+entity.type+(published?'-'+dir:'')+'.png'),bytes);
 }
 const report={scope:published?'Published-entrypoint actual game360 drawActor,25 named identities, six synthetic core states, both facings. Excludes full game loop, story variants, weapons and actual action lifecycles; not animation certification.':'Base dist/index.html core-body diagnostic only; not the published playtest adapter.',publishedMetadata:published?r.renderMetadata.published:null,sourceIndexSHA256:sha(fs.readFileSync(published?'dist/downtown360.html':'dist/index.html')),records,allAnimationCertified:false};
 fs.writeFileSync(path.join(out,'inventory.json'),JSON.stringify(report,null,2)+'\n');
 const failures=records.filter(q=>q.error||!q.nativeCoreFieldsPreserved||!q.combatRngPreserved);console.log(JSON.stringify({identities:entities.length,states:records.length,errors:failures,output:out,decision:'needs-visual-review'}));
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{ctxProto.drawImage=original;});
