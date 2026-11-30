'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const {renderLoad} = require('../fighter-render/load.cjs');

async function main() {
  const tracksuit = process.argv.includes('--tracksuit');
  const {N,sb,createCanvas,ensureRenderModules} = await renderLoad(398);
  const sprites = sb.PolishedSprites;
  const labels = new Map();
  let costumeFrames;
  if (tracksuit) {
    await ensureRenderModules(['nova-tracksuit-data.js','nova-costume.js']);
    assert.equal(await sb.NovaCostume.ready,true);
    costumeFrames = sb.NovaCostume.frame;
    const expected = {
      ...sprites.novaFrames333,
      exploding:sb.NeonNovaView128.frames(),
      shock:sb.NeonReactionsView130.sheets.shock.frames
    };
    delete expected.leroy102;
    delete expected.leroyGround106;
    const player = {type:'nova',novaCostume:'tracksuit'};
    let count = 0;
    for (const [sheet,frames] of Object.entries(expected)) for (const [index,native] of frames.entries()) {
      const alternative = costumeFrames(player,native.image,sheet,index);
      assert.notEqual(alternative,native.image,sheet + ':' + index + ' costume is available');
      assert.equal(alternative.width,native.image.width);
      assert.equal(alternative.height,native.image.height);
      assert.equal(costumeFrames({type:'nova'},native.image,sheet,index),native.image);
      count++;
    }
    assert.equal(Object.keys(sb.NovaTracksuitFrames).length,count);
  }
  for (const [sheet, frames] of Object.entries(sprites.novaFrames333)) {
    frames.forEach((frame,index) => {
      if (frame?.image) labels.set(frame.image, sheet + ':' + index);
    });
  }
  const canvas = createCanvas(320,320);
  const ctx = canvas.getContext('2d');
  const nativeDraw = ctx.drawImage.bind(ctx);
  let alternativeDraws = 0;
  if (tracksuit) {
    sb.NovaCostume.frame = (actor,original,sheet,index) => {
      const variant = costumeFrames(actor,original,sheet,index);
      assert.notEqual(variant,original,'selected costume falls back for '+sheet+':'+index);
      labels.set(variant,sheet+':'+index);
      alternativeDraws++;
      return variant;
    };
  }
  let drawn;
  ctx.drawImage = (image,...geometry) => {
    drawn.push(labels.get(image) || image.renderSource || 'derived image');
    nativeDraw(image,...geometry);
  };
  function sample(g) {
    const p = g.player;
    const at = 280 - Math.min(190,N.Plane304.height(g,p)*.65);
    const before = [g.time,p.x,p.y,p.hp,p.defense,p.act?.t];
    drawn = [];
    alternativeDraws = 0;
    ctx.resetTransform();
    ctx.clearRect(0,0,320,320);
    ctx.save();
    ctx.translate(155,at);
    ctx.scale(p.dir*.88,.88);
    assert.ok(sprites.draw(ctx,p,g.time,.88),'canonical sprite draw must handle Nova');
    ctx.restore();
    if (tracksuit) assert.ok(alternativeDraws,'costume is drawn for '+(p.act?.name||'movement'));
    const pixels = ctx.getImageData(0,0,320,320).data;
    let visible = 0;
    for(let i=3;i<pixels.length;i+=4) visible += pixels[i] > 80;
    assert.ok(visible>250,'no blank or missing Nova frame: '+(p.act?.name || 'movement'));
    assert.deepEqual([g.time,p.x,p.y,p.hp,p.defense,p.act?.t],before,'render does not advance gameplay');
    return {source:drawn.join('|'), sha:crypto.createHash('sha256').update(pixels).digest('hex')};
  }
  function setup(dir, rear = false) {
    const g = new N.Brawler();
    g.selectHero('nova');
    g.playing = true;
    g.ai = g.reinforce = () => {};
    g.enemies = [];
    g.pending = [];
    g.props = [];
    g.encounter222 = null;
    g.encounters222Enabled = false;
    Object.assign(g.player,{x:460,y:480,dir,inv:0,wakeInv:0,cd:0,defense:100});
    if (tracksuit) g.player.novaCostume = 'tracksuit';
    const v=N.actor('thug',g.player.x+dir*40,480);
    Object.assign(v,{hp:1000,maxHp:1000,inv:0,wakeInv:0,dir:rear?dir:-dir});
    return {g,p:g.player,v};
  }
  const go = dir => dir===1?{right:true}:{left:true};
  const scenarios = [];
  for (const dt of [1/60,1/120]) for (const dir of [1,-1]) {
    for (const run of [false,true]) {
      const {g,p}=setup(dir);
      const expected = run ? [4,5,6,7] : [0,1,2,3];
      const frames=[];
      for(let i=0;i<60;i++){
        g.tick(dt,{...go(dir),run});
        if(!p.walk) continue;
        assert.equal(!!p.running,run);
        const frame=sample(g);
        const index=Number(frame.source.match(/gait97:(\d)/)?.[1]);
        assert.ok(expected.includes(index),'render selects proper gait band');
        if(frames.length && frames.at(-1).index!==index){
          assert.equal(index,expected[(expected.indexOf(frames.at(-1).index)+1)%4],
            'no walk/run phase skips in native playback');
        }
        frames.push({index,...frame});
      }
      assert.equal(new Set(frames.map(f=>f.index)).size,4);
      assert.equal(new Set(frames.map(f=>f.sha)).size,4,'all four gait frames are visually distinct');
      scenarios.push({case:run?'run':'walk',direction:dir,hz:1/dt,frames});
    }

    const cases = [
      ['combo',({g,v})=>{g.enemies=[v];g.command('attack',{});}],
      ['novaBlitz',({g,v})=>{
        g.tick(dt,go(dir));
        g.tick(dt,{});
        g.tick(dt,go(dir));
        v.x=g.player.x+dir*65;
        g.enemies=[v];
        g.command('attack',go(dir));
      }],
      ['novaDropkick',({g})=>{g.command('jump',go(dir));for(let i=0;i<8;i++)g.tick(1/60,{});g.command('attack',{});}],
      ['novaNeutralKick',({g})=>{g.command('jump',{});for(let i=0;i<8;i++)g.tick(1/60,{});g.command('attack',{});}],
      ['novaCannon',({g})=>{g.command('jump',{});g.command('attack',{down:true});}],
      ['novaClear',({g})=>g.command('special',{})],
      ['novaRush',({g,v})=>{g.enemies=[v];g.command('special',go(dir));}],
      ['novaKnee','attack',false,{}],
      ['novaDDT','attack',false,go(dir)],
      ['novaBelly','attack',false,go(-dir)],
      ['novaFace','attack',true,go(dir)],
      ['novaFranken','attack',true,go(-dir)],
      ['novaExploding128','special',false,{}]
    ];
    for(const [name,launch,rear,input] of cases){
      const q=setup(dir,rear),{g,p,v}=q;
      if(typeof launch==='function') launch(q);
      else {
        g.enemies=[v];
        assert.ok(g.acquireGrab(v,rear,false,true),'legitimate '+name+' grab');
        p.cd=0;
        g.command(launch,input);
      }
      assert.equal(p.act?.name,name,'normal command admits '+name);
      const action=p.act;
      const frames=[];
      const start=g.time;
      for(let i=0;p.act===action&&i<500;i++){
        frames.push({t:action.t,...sample(g)});
        g.tick(dt,{});
      }
      assert.ok(frames.length>6 && p.act!==action,name+' reaches recovery');
      assert.ok(g.time>start,name+' advances native clock');
      if(name==='novaExploding128'){
        assert.ok(action.impacted128,'Exploding Nova reached its actual impact');
      }
      scenarios.push({case:name,direction:dir,hz:1/dt,frames});
    }

    const {g,p,v} = setup(dir);
    g.enemies=[v];
    g.attackInput(true,{});
    g.attackInput(false,{});
    for(let hit=1;hit<=5;hit++){
      assert.equal(p.act?.name,'combo');
      assert.equal(p.act.combo,hit,'combo preserves all five hit stages in order');
      const action=p.act,frames=[];
      if(hit<5){
        g.attackInput(true,{});
        g.attackInput(false,{});
      }
      for(let i=0;p.act===action&&i<100;i++){
        frames.push({t:action.t,...sample(g)});
        g.tick(dt,{});
      }
      assert.ok(frames.length>6 && p.act!==action,'combo stage renders before advancing');
      scenarios.push({case:'combo chain '+hit,direction:dir,hz:1/dt,frames});
    }
    assert.ok(p.novaComboReadyAt>g.time,'fifth hit preserves cooldown');
  }
  if (tracksuit) {
    const baseline = JSON.parse(fs.readFileSync('reports398/frame-audit.json','utf8'));
    const cadence = sequence => sequence.map(({case:name,direction,hz,frames}) => ({
      name,direction,hz,frames:frames.map(({index,t})=>({index,t}))
    }));
    assert.deepEqual(cadence(scenarios),cadence(baseline.scenarios),'default and tracksuit cadence match');
  }
  fs.mkdirSync('reports398',{recursive:true});
  fs.writeFileSync(tracksuit ? 'reports398/tracksuit-frame-audit.json' : 'reports398/frame-audit.json', JSON.stringify({
    scope:tracksuit ? 'Tracksuit artwork rendered through native Nova paths'
      : 'Existing native Nova sprite and combat paths, verified before art replacement',
    scenarios, renderedFrames:scenarios.reduce((sum,c)=>sum+c.frames.length,0)
  },null,2)+'\n');
  console.log('PASS Nova frame review:',scenarios.length,'native sequences');
}

main().catch(error=>{console.error(error);process.exitCode=1;});
