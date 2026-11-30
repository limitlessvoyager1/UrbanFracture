'use strict';const fs=require('fs'),vm=require('vm'),A=require('assert/strict'),{load}=require('../tools/qa242/runtime.cjs');const {N,sb}=load(285);let n=0;const ok=(v,m)=>{n++;A.ok(v,m)};sb.Image=class{set src(s){this.path=s;this.naturalWidth=128;this.naturalHeight=128;this.onload()}};sb.PolishedSprites={ready:Promise.resolve(),draw:()=>true};sb.document={createElement(){return{width:512,height:384,getContext(){return new Proxy({getImageData(){const data=new Uint8Array(512*384*4);for(let y=220;y<360;y++)for(let x=220;x<285;x++)data[(y*512+x)*4+3]=255;return{data}}},{get:(o,k)=>o[k]||(()=>{})})}}}};vm.runInContext(fs.readFileSync('dist/reverse-art285.js','utf8'),sb);vm.runInContext(fs.readFileSync('dist/reverse-ddt-view285.js','utf8'),sb);(async()=>{await sb.ReverseView285.ready;const q={h:140,head:[5,-125]},c=new Proxy({transform(...a){ok(a.every(Number.isFinite),'finite source affine mesh')}},{get:(o,k)=>o[k]||(()=>{})});for(let frame=0;frame<N.ReverseDDT285.config.frames;frame++){const a={t:frame/60},s=N.ReverseDDT285.sample(a),target=[20,-(s.grounded?14:108)],map=sb.ReverseView285.mapBody(q,s,target),head=map(...q.head);if(frame<44)ok(Math.abs(map(0,0)[1]+.5)<1e-8,'feet stay on ground during the headlock');ok(Math.abs(head[0]-target[0])<1e-8&&Math.abs(head[1]-target[1])<1e-8,'exact head anchor every frame');for(let y=-140;y<=0;y+=5)for(let x=-45;x<=45;x+=5)ok(map(x,y)[1]<=0,'no source body below ground');}
for(const frame of [82,90,94,107]){let transforms=0;const c2=new Proxy({transform(){transforms++;}},{get:(o,k)=>o[k]||(()=>{})}),a={t:frame/60},f={type:'niko',act:a,dir:1,x:400,y:480};f.reverse285={...N.ReverseDDT285.sample(a),action:a,head:{x:420,y:466},scale:1};sb.PolishedSprites.draw(c2,f,0,1);ok(transforms===0,'released hero uses undistorted recovery artwork');}
for(const type of Object.keys(N.ENEMY_NAMES)){const f=N.actor(type,450,480);f.dir=1;const b=sb.ReverseView285.capture(f);ok(b&&b.identity===type,'native identity retained '+type);const a={niko185:true,pair185:true,kind185:'reverse',t:68/60,dir185:1};f.reverse285={...N.ReverseDDT285.sample(a),action:a,head:{x:410,y:466},scale:1};f.pairVisual={action:a,sourceDir:1};sb.PolishedSprites.draw(c,f,1,1);ok(f.reverseRender285.bottom<=480,'opaque mesh above floor '+type);ok(f.reverseRender285.identity===type,'one matching enemy body '+type);}
console.log('PASS285 VIEW',n,'every 60Hz frame, native identities, affine meshes and floor constraints');})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
  await sb.PolishedSprites.ready;
  const c=new Proxy({drawImage(image){draws.push(image.path);}},{get:(o,k)=>o[k]||(()=>{})});
  const draws=[];
  for(const ordinary of [true,false]){
    for(const frame of [94,107,118,131]){
      draws.length=0;
      const a={t:frame/60};
      const f={type:'niko',act:a,x:400,y:480,dir:1};
      f.reverse285={...N.ReverseDDT285.sample(a),action:a,ordinary,scale:1};
      sb.PolishedSprites.draw(c,f,0,1);
      A.deepEqual(draws,['/assets/niko-reverse534/hold-roll.webp']);
    }
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
