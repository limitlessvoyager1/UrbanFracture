'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),{load}=require('../qa242/runtime.cjs');
const defaultPrerequisites=require('../fighter-render/prerequisites.cjs');
async function renderLoad(seed=290,baseline=false,baseline297=false,flags={},options={}){
 const prerequisites=options.prerequisites||defaultPrerequisites;
 const {createCanvas,Image}=prerequisites.requireCanvas(),files=prerequisites.selectScripts(),r=(options.runtimeLoad||load)(seed,flags),sb=r.sb,waiting=[],images=[],errors=[],owners=[];
 const sourceInputs554=new Map(files.map(file=>[file,fs.readFileSync(path.join(prerequisites.root,'dist',file))])),rendererSourcePins554=Object.fromEntries([...sourceInputs554].map(([file,bytes])=>[file,crypto.createHash('sha256').update(bytes).digest('hex')]));
 const nativeData=()=>JSON.stringify({heroes:r.N.HEROES,forest:r.N.Forest177.config,gunner:r.N.GunnerTactics173.profiles,niko:r.N.Niko185.config,broxton:r.N.Broxton179.config,director:r.N.Director148.config});
 // Pure authored data is needed by the native Nightshade controller declarations.
 // Execute it once and verify that it did not change combat before installing natives.
 const dataDescriptors=Object.getOwnPropertyDescriptors(r.N.Brawler.prototype),dataBefore=nativeData(),nativeKeys=Object.keys(r.N).join('\0');
 const preRenderDataFiles=['nightshade-art344.js','nightshade-art349.js','nightshade-blitz352-data.js','broxton-chokeslam497-data.js','grab-contact497-data.js'];
 const reusedPreRenderDataFiles=[];
 for(const file of preRenderDataFiles){
  if(!files.includes(file))throw Error('Native render prerequisite is not declared in manifest: '+file);
  if(r.files.includes(file)){reusedPreRenderDataFiles.push(file);continue;}
  vm.runInContext((sourceInputs554.get(file)||fs.readFileSync(path.join(prerequisites.root,'dist',file))).toString('utf8'),sb,{filename:file});
  const after=Object.getOwnPropertyDescriptors(r.N.Brawler.prototype);
  if(Object.keys(after).length!==Object.keys(dataDescriptors).length||Object.entries(dataDescriptors).some(([key,d])=>Object.keys(d).some(k=>d[k]!==after[key]?.[k]))||nativeData()!==dataBefore||Object.keys(r.N).join('\0')!==nativeKeys)throw Error('Pure render data modified native combat: '+file);
 }
 // These actual shipping controllers must precede the final combat snapshot.
 // No renderer may refresh that snapshot or alter gameplay after this phase.
 const nativePreRenderFiles=[];
 if(!r.N.Downtown345)for(const file of ['downtown-rooms350.js','downtown345.js']){
  vm.runInContext((sourceInputs554.get(file)||fs.readFileSync(path.join(prerequisites.root,'dist',file))).toString('utf8'),sb,{filename:file});
  nativePreRenderFiles.push(file);
 }
 for(const file of ['nightshade-drone351.js','nightshade-finish350.js','nightshade-combat349.js','nightshade-repair353.js','nightshade-video493-combat.js','defense496.js','nightshade-counters496.js','enemy-feedback497.js','broxton497.js'])if(!r.files.includes(file)){
  vm.runInContext((sourceInputs554.get(file)||fs.readFileSync(path.join(prerequisites.root,'dist',file))).toString('utf8'),sb,{filename:file});
  nativePreRenderFiles.push(file);
 }
 const nativeDescriptors=Object.getOwnPropertyDescriptors(r.N.Brawler.prototype),beforeData=nativeData();
 sb.window=sb;sb.reactionRosterBaseline290=baseline;sb.attackBaseline297=baseline297;
 // Scene helpers required by mixed scene/fighter modules; no general UI controllers.
 sb.NeonGovernmentView182={scene(){}};sb.SlumsView203={hud(){}};sb.SlumsView202={scene(){}};sb.CasinoView192={scene(){},foreground(){}};sb.UrbanEnvironmentView156={foreground(){}};
 sb.crypto=require('node:crypto').webcrypto;sb.fetch=async url=>{const clean=String(url).split('?')[0];if(!/^assets\/gunner505\/[a-z0-9-]+\.webp$/.test(clean)&&clean!=='assets/martial542/poses.json')throw Error('Fixture fetch outside declared Gunner assets: '+clean);const bytes=fs.readFileSync(path.join(prerequisites.root,'dist',clean));return {ok:true,json:async()=>JSON.parse(bytes.toString('utf8')),arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};};
sb.Image=class extends Image{
  addEventListener(type,fn){(this.browserListeners??=new Map());const rows=this.browserListeners.get(type)||[];rows.push(fn);this.browserListeners.set(type,rows);}
  removeEventListener(type,fn){this.browserListeners?.set(type,(this.browserListeners.get(type)||[]).filter(q=>q!==fn));}
  dispatchBrowserEvent(type){let stopped=false;const event={type,target:this,currentTarget:this,stopImmediatePropagation(){stopped=true;}};for(const fn of this.browserListeners?.get(type)||[]){fn.call(this,event);if(stopped)break;}return !stopped;}

  get src(){return this.renderSource;}
  set src(value){
   const source=typeof value==='string'?value.split('?')[0]:value,receipt={source:typeof source==='string'?source:'[buffer]',status:'loading'};this.renderSource=value;images.push(receipt);
   const callback=this.onload,errorCallback=this.onerror;
   const done=new Promise(resolve=>{
    const failed=error=>{receipt.status='unavailable';receipt.reason=String(error?.message||error);errors.push(receipt);try{errorCallback?.call(this,error);}finally{resolve();}};
    super.onload=()=>{receipt.status='passed';receipt.width=this.width;receipt.height=this.height;try{if(this.dispatchBrowserEvent("load"))callback?.call(this);}catch(error){receipt.status='failed';receipt.reason=error.message;errors.push(receipt);}finally{resolve();}};
    super.onerror=failed;
    try{super.src=typeof source==='string'&&!source.startsWith('data:')?fs.readFileSync(path.resolve(prerequisites.root,'dist',source)):source;}catch(error){failed(error);}
   });waiting.push(done);
  }
 };
 sb.document={createElement(kind){if(kind==='canvas')return createCanvas(300,150);return{style:{},append(){},addEventListener(){},querySelector(){return null}};},querySelector(){return null;},getElementById(){return null;},addEventListener(){}};
 sb.setTimeout=()=>0;sb.setInterval=()=>0;sb.requestAnimationFrame=()=>0;sb.addEventListener=()=>{};sb.matchMedia=()=>({matches:false});
 const observedReady=new WeakSet();
 function observeReady(file){const ready=sb.PolishedSprites?.ready;if(ready&&typeof ready.catch==='function'&&!observedReady.has(ready)){observedReady.add(ready);ready.catch(error=>errors.push({source:file+' readiness',status:errors.some(e=>e.status==='unavailable')?'unavailable':'failed',reason:error.message}));}}
 for(const file of files){if(preRenderDataFiles.includes(file))continue;const previous=sb.PolishedSprites?.draw;if(prerequisites.execute)prerequisites.execute(file,sb,sourceInputs554.get(file).toString('utf8'));else vm.runInContext((sourceInputs554.get(file)||fs.readFileSync(path.join(prerequisites.root,'dist',file))).toString('utf8'),sb,{filename:file});observeReady(file);checkErrors();if(prerequisites.manifest.drawOwners.includes(file)){const contract=prerequisites.manifest.dispatcherOwners564?.[file];if(contract){if(typeof sb[contract]?.draw!=='function')throw Error('Explicit current dispatcher did not attach: '+file+' -> '+contract);}else if(typeof sb.PolishedSprites?.draw!=='function'||sb.PolishedSprites.draw===previous)throw Error('Fighter draw owner did not attach: '+file);owners.push(file);}}
 async function drain(){let n=0;while(n<waiting.length){const current=waiting.slice(n);n=waiting.length;await Promise.all(current);}}
 function checkErrors(){if(errors.length){const error=Error('Renderer images not ready: '+errors.map(e=>e.source+': '+e.reason).join('; '));error.renderStatus=errors.some(e=>e.status==='failed')?'failed':'unavailable';error.exitCode=error.renderStatus==='unavailable'?2:1;error.images=errors;throw error;}}
 async function waitForRenderReady(){
  let totalTimer,readyTimer,cancelled=false;
  const timeout=label=>{const pending=images.filter(i=>i.status==='loading').map(i=>i.source),error=Error('Fighter renderer '+label+' timed out; pending '+pending.length+': '+pending.slice(0,12).join(', '));error.renderStatus='unavailable';error.exitCode=2;error.images=images;return error;};
  try{await Promise.race([(async()=>{await drain();if(cancelled)return;checkErrors();try{await Promise.race([sb.PolishedSprites.ready,new Promise((_,reject)=>{readyTimer=setTimeout(()=>reject(timeout('readiness')),120000);})]);}finally{clearTimeout(readyTimer);}if(cancelled)return;await drain();if(!cancelled)checkErrors();})(),new Promise((_,reject)=>{totalTimer=setTimeout(()=>reject(timeout('total image drain/readiness')),300000);})]);}finally{cancelled=true;clearTimeout(totalTimer);clearTimeout(readyTimer);}
 }
 await waitForRenderReady();
 const afterDescriptors=Object.getOwnPropertyDescriptors(r.N.Brawler.prototype);
 if(Object.keys(nativeDescriptors).length!==Object.keys(afterDescriptors).length||Object.entries(nativeDescriptors).some(([key,d])=>Object.keys(d).some(k=>d[k]!==afterDescriptors[key]?.[k]))||nativeData()!==beforeData)throw Error('Fighter renderer bootstrap modified native combat prototype or configuration');
 const coverageGaps=[{files:['nightshade-fire348.js','nightshade-world350.js'],scope:'Advanced Nightshade world/fire simulation and rendering require full shipping tests; mixed world/controller code is not loaded by this fighter fixture.'}];
 const renderMetadata={files,owners,images,rendererSourcePins554,preRenderDataFiles,reusedPreRenderDataFiles,nativePreRenderFiles,coverageGaps,combatPreserved:true,get ready(){return images.every(i=>i.status==='passed');},canvas:prerequisites.canvasCheck()};
 async function ensureRenderModules(extra){for(const file of extra){if(files.includes(file))continue;const source=fs.readFileSync(path.join(prerequisites.root,'dist',file),'utf8');if(/PolishedSprites/.test(source)&&/\.draw\s*=/.test(source))throw Error('Additional fighter owner must be reviewed in manifest: '+file);vm.runInContext(source,sb,{filename:file});observeReady(file);checkErrors();files.push(file);}await waitForRenderReady();}
 return{...r,createCanvas,renderMetadata,waitForRenderReady,ensureRenderModules};
}
module.exports={renderLoad};
if(require.main===module)renderLoad().then(({renderMetadata:m})=>console.log('loaded current renderer',JSON.stringify({modules:m.files.length,owners:m.owners.length,images:m.images.length}))).catch(error=>{console.error(error);process.exitCode=error.exitCode||1;});
