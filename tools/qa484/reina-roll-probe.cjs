'use strict';
const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict');
module.exports=async function probe({N,sb,createCanvas}){
 const dir='reports484/reina-roll';fs.mkdirSync(dir,{recursive:true});
 for(const file of ['reina-uniform-data.js','reina-costume.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
 A.equal(await sb.ReinaCostume.ready,true);
 const view=sb.ReinaCostume,blend=view.blendFrame,rows=[];let alternate=0,cached=0;const seen=new WeakSet();
 view.blendFrame=function(f,frame){const out=blend(f,frame);if(f.costume==='royal-uniform'){A.notEqual(out,frame,'native roll resolves the authored alternate body');alternate++;if(seen.has(out.image))cached++;seen.add(out.image);}return out;};
 try{for(const facing of [-1,1]){
  const g=new N.Brawler();g.selectHero('reina');N.Practice282.setup(g,{id:'thug',scene284:'restaurant'});g.ai=g.reinforce=g.reinforceFinancial=()=>{};g.enemies=[];g.pending=[];g.props=[];g.items=[];g.encounters222Enabled=false;
  const p=g.player;Object.assign(p,{x:380,y:475,dir:facing,defense:100,inv:0,cd:0});g.knockDown(p,1,1.45,true);for(let i=0;i<40;i++)g.tick(1/60,{});g.command('dodge',{[facing===1?'right':'left']:true});
  const cv=createCanvas(440,350),c=cv.getContext('2d');let samples=0;
  const state=()=>JSON.stringify([g.time,p.x,p.y,p.hp,p.defense,p.act?.name,p.act?.t,p.down,p.downAge]);
  for(let tick=0;tick<45;tick++){
   if(tick%3===0&&p.act?.name==='roll'){
    const before=state(),images=[];
    for(const costume of ['default','royal-uniform']){c.resetTransform();c.clearRect(0,0,440,350);c.translate(220,215);c.scale(p.dir,1);p.costume=costume;view.scope(c,p,()=>sb.PolishedSprites.draw(c,p,g.time,N.Forest125.scale(p)));images.push(c.getImageData(0,0,440,350).data);A.equal(state(),before,'costume rendering preserves native roll simulation');if([0,6,12,18].includes(tick))fs.writeFileSync(dir+'/'+facing+'-'+tick+'-'+costume+'.png',cv.toBuffer('image/png'));}
    A.ok(images[1].some((v,i)=>i%4===3&&v>80),'alternate roll has visible body pixels');A.ok(images[1].some((v,i)=>v!==images[0][i]),'actual default and alternate roll raster differs');samples++;
   }g.tick(1/60,{});
  }A.ok(samples>0);rows.push({facing,samples});
 }}finally{view.blendFrame=blend;}
 A.ok(alternate>0&&cached>0);const evidence={passed:true,rows,alternate,cached,runtimeChanged:false,actualPixels:true,simulationPreserved:true};fs.writeFileSync(dir+'/evidence.json',JSON.stringify(evidence,null,2)+'\n');console.log('QA484 focused actual roll',JSON.stringify(evidence));
};
