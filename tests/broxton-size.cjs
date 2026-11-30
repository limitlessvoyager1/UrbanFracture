'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const {N,context} = require('./broxton497-runtime.cjs')();

const execute = (name) => vm.runInContext(
  fs.readFileSync(path.join(__dirname,'../dist',name),'utf8'),
  context,
  {filename:name},
);

test('Broxton uses one actor scale for both costumes and the paired contact geometry', () => {
  const shared = N.Broxton179.bodyPolicy;
  assert.equal(shared.size,1.05);
  const axes = [shared.size*shared.buildWidth, shared.size*shared.height];
  assert.equal(N.Broxton497.config.width,axes[0]);
  assert.equal(N.Broxton497.config.height,axes[1]);

  const ctx = {
    depth:0,
    scale(x,y){this.axes=[x,y];},
    save(){this.depth++;},
    restore(){this.depth--;},
  };
  let draws = 0;
  context.PolishedSprites={ready:Promise.resolve(),draw(c,actor){
    assert.deepEqual(c.axes,actor.type==='broxton'?axes:[1,1]);
    assert.equal(c.depth,actor.type==='broxton'?1:0);
    draws++;
    return true;
  }};
  context.Image=class {};
  context.document={createElement(){return {getContext(){return {};}};}};
  execute('backup-view365.js');
  assert.equal(context.SyndicateBackupView365.bodyPolicy,shared);

  for (const outfit of ['default','burgundy-hood']) {
    for (const action of [null,'broxCombo179','broxRush179','broxGrapple179','ironWill179']) {
      const actor={type:'broxton',broxtonCostume:outfit,act:action&&{name:action}};
      context.PolishedSprites.draw(ctx,actor,0,1);
      assert.equal(ctx.depth,0);
    }
  }
  ctx.axes=[1,1];
  context.PolishedSprites.draw(ctx,{type:'reina'},0,1);
  assert.equal(draws,11);
});

test('Both front-grab outfits use the reference scale for the body and hand contact',()=>{
  const B=N.Broxton497;
  for(const [costume,sourceHeight] of [['default',611],['burgundy-hood',624]]){
    const p={x:180,broxtonCostume:costume};
    const g={zone:0};
    const a={t:B.config.frames[4]/60,dir179:-1,groundY:330,noHop497:true};
    const frame=B.gripPose(p,4);
    assert.ok(Math.abs(frame.scale*sourceHeight-N.Broxton179.bodyPolicy.standingHeight)<1e-8);
    const paintedScale=frame.scale*B.paintScale(g,p);
    for(const [i,hand] of B.handPoints(g,p,a).entries()){
      const [x,y]=frame.hands[i];
      assert.ok(Math.abs(hand.x-(p.x-(x-frame.ax)*paintedScale*B.config.width))<1e-8);
      assert.ok(Math.abs(hand.y-(a.groundY+(y-frame.ay)*paintedScale*B.config.height))<1e-8);
    }
  }
});

async function loadBroxtonArt(){
  execute('broxton-reactions513-data.js');
  const loaded=[];
  context.PolishedSprites={ready:Promise.resolve(),draw(){return 'fallback';}};
  context.Image=class {
    set src(src){this.path=src;this.naturalWidth=512;loaded.push(()=>this.onload());}
  };
  execute('broxton-view497.js');
  for(const load of loaded)load();
  await context.PolishedSprites.ready;
}

test('chain-free reactions use the reference size and preserve paired rendering',async()=>{
  await loadBroxtonArt();
  assert.equal(context.BroxtonView497.targetHeight,N.Broxton179.bodyPolicy.standingHeight);

  const art=context.BroxtonReactions513Data;
  for(const [key,costume] of [['navy','default'],['burgundy','burgundy-hood']]){
    const f={type:'broxton',hp:125,stun:.25,hitFlash:.1,broxtonCostume:costume};
    const p=art.frames[key][0],sameScale=art.frames[key].every(q=>q.scale===p.scale);
    assert.ok(sameScale);
    const ctx={save(){},restore(){},drawImage(im,...args){
      assert.equal(im.path,art.src);
      assert.equal(args[0],p.rect[0]);
      assert.equal(args[1],p.rect[1]);
      assert.equal(args[5],-p.anchor[1]*p.scale);
    }};
    assert.equal(context.PolishedSprites.draw(ctx,f,0),true);
    f.pairVisual={};
    assert.equal(context.PolishedSprites.draw(ctx,f,0),'fallback');
  }
});

test('Broxton uses matching recovery and combat art without overriding paired poses',async()=>{
  await loadBroxtonArt();
  const art=context.BroxtonReactions513Data;
  const cases=[
    [{down:1,downAge:.1,downTotal:1.4},'recovery',0],
    [{down:1,downAge:.12,downTotal:1.4,noBounce:true},'recovery',1],
    [{down:.4,downAge:1,downTotal:1.4},'recovery',2],
    [{down:.19,downAge:1.21,downTotal:1.4},'recovery',3],
    [{down:.04,downAge:1.36,downTotal:1.4},'combat',3],
    [{hp:0,down:.04,downAge:1.36,downTotal:1.4},'recovery',1],
    [{blocking:true},'combat',0],
    [{act:{name:'broxCombo179',combo:3,t:.30}},'combat',1],
    [{jump:.4},'combat',2],
  ];
  for(const [key,costume] of [['navy','default'],['burgundy','burgundy-hood']]){
    for(const [fields,atlas,index] of cases){
      const actor={type:'broxton',hp:125,broxtonCostume:costume,...fields};
      const expected=art[atlas].frames[key][index];
      let rendered=0;
      const ctx={save(){},restore(){},drawImage(im,...args){
        assert.equal(im.path,art[atlas].src);
        assert.deepEqual(args.slice(0,4),Array.from(expected.rect));
        assert.equal(args[5]+args[7],0);
        rendered++;
      }};
      assert.equal(context.PolishedSprites.draw(ctx,actor,0),true);
      assert.equal(rendered,1);
      assert.equal(context.PolishedSprites.draw(ctx,{...actor,pairVisual:{}},0),'fallback');
    }
  }
});

test('Shoulder Charge starts and finishes on the locomotion idle frame',async()=>{
  const loaded=[];
  context.PolishedSprites={ready:Promise.resolve(),draw(){return false;}};
  context.Image=class {
    set src(src){this.path=src;this.naturalWidth=512;loaded.push(()=>this.onload());}
  };
  execute('broxton-shoulder179-data.js');
  execute('broxton-shoulder179.js');
  for(const load of loaded)load();
  await context.PolishedSprites.ready;
  const view=context.BroxtonShoulderView179;
  const draws=[];
  const canvas={drawImage(im){draws.push(im.path);}};
  context.BroxtonGait359={idle(c,actor,time){
    assert.equal(c,canvas);
    assert.equal(time,4);
    draws.push(actor.broxtonCostume);
    return true;
  }};
  for(const [costume,atlas] of [['default','navy'],['burgundy-hood','burgundy']]){
    for(const [frame,expected] of [[0,costume],[23,'assets/broxton-shoulder/'+atlas+'.webp'],[55,costume]]){
      const f={type:'broxton',broxtonCostume:costume,act:{t:frame/60}};
      assert.ok(view.draw(canvas,f,4));
      assert.equal(draws.pop(),expected);
      assert.equal(f.shoulderRender179,N.BroxtonShoulder179.pose(f,frame).index);
    }
  }
  delete context.BroxtonGait359;
});

test('Marcus keeps the modern restrained pose during Broxton’s grab startup',async()=>{
  const loaded=[];
  context.PolishedSprites={ready:Promise.resolve(),draw(){return 'fallback';}};
  context.Image=class {
    set src(src){this.naturalWidth=512;loaded.push(()=>this.onload());}
  };
  const ordinary=f=>f.heldBy?.hold?.victim===f&&!f.heldBy.hold.counter&&!f.pairVisual;
  context.GrabView245={ordinary};
  const oldView=N.GrabView497;
  const draws=[];
  N.GrabView497={drawVictim(c,f,options){draws.push([f,options]);return true;}};
  try {
    execute('broxton-chokeslam497-view.js');
    for(const load of loaded)load();
    await context.PolishedSprites.ready;
    const actor={type:'broxton',act:{name:'grabStart'}};
    const victim={type:'thug',heldBy:actor};
    actor.hold={victim};
    assert.equal(context.PolishedSprites.draw({},victim,4),true);
    assert.equal(draws.length,1);
    assert.equal(draws[0][0],victim);
    assert.equal(draws[0][1].ordinary,true);
    actor.hold.counter=true;
    assert.equal(context.PolishedSprites.draw({},victim,4),'fallback');
    actor.hold.counter=false;
    actor.type='reina';
    assert.equal(context.PolishedSprites.draw({},victim,4),'fallback');
  } finally {
    N.GrabView497=oldView;
    delete context.GrabView245;
  }
});

test('Running Cross uses Marcus’s current restrained and grounded art',async()=>{
  const loaded=[];
  context.PolishedSprites={ready:Promise.resolve(),draw(){return 'legacy';}};
  context.Image=class{
    set src(src){this.naturalWidth=512;loaded.push(()=>this.onload());}
  };
  const oldView=N.GrabView497;
  const priorArt=context.DowntownArt345;
  const priorView=context.DowntownView348;
  const grounded={rect:[464,432,224,62],scale:.64,ax:112,ay:61};
  const image={naturalWidth:720};
  context.DowntownArt345={enemies:{thug:{sheet:'marcus',start:0}},frames:{marcus:{14:grounded}}};
  context.DowntownView348={images:{marcus:image}};
  let restrainedDraws=0;
  N.GrabView497={eligible:f=>!f.specialized,
    drawVictim(c,f,options){assert.equal(options.ordinary,true);restrainedDraws++;return true;}
  };
  try{
    execute('broxton-chokeslam497-view.js');
    for(const load of loaded)load();
    await context.PolishedSprites.ready;
    const owner={type:'broxton'},victim={type:'thug',heldBy:owner};
    const action=owner.act={name:'counterHold248',kind248:'kick',counter248:true,victim};
    let groundedDraws=0;
    const canvas={save(){},restore(){},drawImage(im,...args){
      assert.equal(im,image);
      assert.deepEqual(args.slice(0,4),grounded.rect);
      groundedDraws++;
    }};
    const paint=()=>context.PolishedSprites.draw(canvas,victim,4);
    assert.equal(paint(),true);
    action.name='counterMove248';
    victim.pairVisual={owner,action};
    assert.equal(paint(),true);
    victim.groundedCounter248=true;
    assert.equal(paint(),true);
    assert.equal(groundedDraws,1);
    assert.equal(restrainedDraws,2);
    action.kind248='punch';
    assert.equal(paint(),'legacy');
    action.kind248='kick';
    victim.specialized=true;
    assert.equal(paint(),'legacy');
  }finally{
    N.GrabView497=oldView;
    context.DowntownArt345=priorArt;
    context.DowntownView348=priorView;
  }
});
