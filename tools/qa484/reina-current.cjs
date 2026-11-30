'use strict';
// Current observation adapters. Authored historical fixtures remain byte-for-byte intact.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const names={costume:'tools/reina-royal-uniform/verify.cjs',393:'tools/qa242/reina393-render-audit.cjs',394:'tools/qa242/reina394-render-audit.cjs',395:'tools/qa242/reina395-render-audit.cjs'};
const mode=process.argv[2],relative=names[mode];if(!relative)throw Error('Expected costume, 393, 394, or 395');
let source=fs.readFileSync(relative,'utf8');
const frozen={costume:'b64058e64efc71ae827228aa30fc05f72dc1550cb32a6988e34f45eb0e44a86a',393:'e841bf691d141f9bdad0b952ceaa4781fd79b2e18cbce041f89df3cb82dcbe7b',394:'a822a74556fe86969203b0dd3bbe17f211dc78268a7a785a4119b0f249fe21a8',395:'eca03f5f167ce84526f5206d27e003cd27c53ba3dbf4e068c993c27385588a57'};
if(require('node:crypto').createHash('sha256').update(source).digest('hex')!==frozen[mode])throw Error('Frozen historical Reina fixture changed: '+relative);
function replace(before,after){if(!source.includes(before))throw Error('Observation anchor changed: '+before);source=source.replace(before,after);}
if(mode==='costume'){
 replace('const view = sb.ReinaCostume;',`const view = sb.ReinaCostume;
  const nativeBlend=view.blendFrame;
  const blendEvidence={calls:0,alternate:0,cached:0};
  const seen=new WeakMap();
  view.blendFrame=function(actor,frame){
    const out=nativeBlend(actor,frame);blendEvidence.calls++;
    if(actor.costume==='royal-uniform'&&out!==frame){
      authoredDraws++;blendEvidence.alternate++;
      assert.equal(out.image.width,frame.image.width);
      assert.equal(out.image.height,frame.image.height);
      const pixels=out.image.getContext('2d').getImageData(0,0,out.image.width,out.image.height).data;
      assert.ok(pixels.some((v,i)=>i%4===3&&v>80),'actual alternate blend canvas contains visible pixels');
      const original=frame.image.getContext('2d').getImageData(0,0,frame.image.width,frame.image.height).data;
      assert.ok(pixels.some((v,i)=>v!==original[i]),'alternate blend pixels differ from the default source body');
      const previous=seen.get(frame.image);if(previous){assert.equal(previous,out,'cached alternate preserves exact authored canvas');blendEvidence.cached++;}
      seen.set(frame.image,out);
    }
    return out;
  };`);
 replace('const missing = results.flatMap(x=>x.unchanged);',`const missing = results.flatMap(x=>x.unchanged);
  assert.ok(blendEvidence.alternate>0&&blendEvidence.cached>0,'native roll exercises authored and cached alternate bodies');
  fs.writeFileSync((process.argv[2]||'/tmp/reina-uniform-results.json')+'.blend.json',JSON.stringify({passed:true,blendEvidence,pixelDifference:true,visibleAlpha:true,dimensionsPreserved:true,cacheIdentity:true,runtimeChanged:false},null,2)+'\\n');
  console.log('Current blend observation',JSON.stringify(blendEvidence));`);
}else if(mode==='393'){
 replace("{publishedDowntown:true}","{publishedDowntown:true,nativeFlint394:true}");
 replace('g.downtown345=true;','g.downtown345=g.nightshade348=true;');
 replace('const draw=c.drawImage.bind(c),knives=sb.StandardKnife363.draws;c.drawImage=function(...a){mat=c.getTransform();return draw(...a)};',"let actualKnifePaints=0;const draw=c.drawImage.bind(c);c.drawImage=function(...a){mat=c.getTransform();if(a[1]===57&&a[2]===164&&a[3]===68&&a[4]===28&&a[7]===32)actualKnifePaints++;return draw(...a)};");
 replace("A.ok(sb.StandardKnife363.draws>knives,'Carried knife must be painted after body');","A.equal(actualKnifePaints,1,'Current retained Kevin blade crop is actually painted once');");
 replace("A.equal(e.pipe393.owner,'shared high-resolution metal pipe');","A.equal(e.weaponVisualGrip.weapon,'pipe');A.equal(e.weaponVisualGrip.length,56);A.ok(!e.pipe393,'native Flint owner suppresses generic second pipe');");
}else if(mode==='394'){
 replace('const throwFrames=new Set(),chainPhases=new Set();','const throwFrames=new Set(),chainPhases=new Set();const measuredPipeOutlines=[];');
 replace('const pipeWidths=[],round=c.roundRect.bind(c);','const pipeWidths=[],pipeOutlines=[],round=c.roundRect.bind(c);');
 replace('if(w===72&&h===8)pipeWidths.push(Math.hypot(m.a*w,m.b*w));',"if((x===-18&&y===-4&&w===72&&h===8)||(x===-5&&y===-3&&w===61&&h===6)){pipeWidths.push(Math.hypot(m.a*w,m.b*w));const outline={x,y,w,h,worldWidth:Math.hypot(m.a*w,m.b*w)};pipeOutlines.push(outline);measuredPipeOutlines.push(outline);}");
 replace("A.ok(Math.abs(pipeWidths[0]-72*N.Forest125.scale({type:'flint'}))<1e-5,'Actual pipe raster transform must preserve world length');", "const expectedOutline=name==='native-flint-pipe'?61:72;A.equal(pipeOutlines[0].w,expectedOutline,'Current actual pipe outline geometry');A.ok(Math.abs(pipeWidths[0]-expectedOutline*N.Forest125.scale({type:'flint'}))<1e-5,'Actual pipe raster transform preserves current approved world outline');");
 replace("A.ok(e.weaponVisual351,'Actual native Flint prop owner must render');", "A.equal(e.weaponVisualGrip.weapon,'pipe');A.equal(e.weaponVisualGrip.length,56,'current native grip-to-tip segment');A.ok(Math.abs(Math.hypot(e.weaponVisualGrip.tip[0]-e.weaponVisualGrip.visualHand[0],e.weaponVisualGrip.tip[1]-e.weaponVisualGrip.visualHand[1])-56)<1e-5,'actual native hand-to-tip geometry');");
 replace('pipeSamples,projectileSamples,nativePipeSamples});','pipeSamples,projectileSamples,nativePipeSamples,measuredPipeOutlines});');
}else if(mode==='395'){
 replace('const state=JSON.stringify([p.x','const nativeHipDraws=new Set(),nativeFlintDraws=new Set();const state=JSON.stringify([p.x');
 replace('sb.PolishedSprites.draw(c,f,g.time,k);',`{
   const originalDraw=c.drawImage,hipImages=new Map(sb.ReinaView354.prepared.filter(q=>q.id.startsWith('native-hip/')).map(q=>[q.image,Number(q.id.split('/')[1])]));
   c.drawImage=function(image,...args){if(f===p&&p.act?.hip118&&hipImages.has(image))nativeHipDraws.add(hipImages.get(image));if(f===e&&e?.type==='flint'&&image.src===sb.FlintArmed351.image){for(const [i,fr]of sb.FlintArmed351.frames.entries())if(fr.rect.every((v,n)=>v===args[n]))nativeFlintDraws.add(i);}return originalDraw.call(this,image,...args);};
   try{sb.PolishedSprites.draw(c,f,g.time,k);}finally{c.drawImage=originalDraw;}
  }`);
 replace('if(e?.exhaustion395&&e.act?.t>=e.act?.recoveryStart211){',"if(e?.weaponVisualGrip?.phase==='recovery'&&e.act?.t>=e.act?.recoveryStart211){A.ok([6,7].includes(e.weaponVisualGrip.index),'current connected recovery body');A.ok(nativeFlintDraws.has(e.weaponVisualGrip.index),'actual authored Flint recovery canvas is painted');");
 replace('if(p.throwArt395&&p.act?.hip118)throwFrames.add(p.throwArt395.frame);',"if(p.hipPose118&&p.act?.hip118){A.equal(p.hipPose118.index,p.act.debug118.index);A.ok(nativeHipDraws.has(p.hipPose118.index),'actual painted native hip body follows paired sample clock');throwFrames.add(p.hipPose118.index);}");
}
// 394 retains its actual raster width, current native pipe owner and projectile checks.
if(mode!=='costume')source=source.replaceAll(mode==='395'?'reports-reina395':'reports'+mode,'reports484/reina'+mode);
if(mode==='394'){
 const runtime=require('../qa242/reina389-render-runtime.cjs'),load=runtime.renderLoad;
 runtime.renderLoad=async(...args)=>{const result=await load(...args);await require('./reina-roll-probe.cjs')(result);return result;};
}
process.argv.splice(1,2,path.resolve(relative));
console.log('QA484 current Reina observation adapter '+mode+'; historical fixture unchanged');
const fixture=new Module(path.resolve(relative),module);fixture.filename=path.resolve(relative);fixture.paths=Module._nodeModulePaths(path.dirname(fixture.filename));fixture._compile(source,fixture.filename);
