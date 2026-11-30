'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module');
const root=path.resolve(__dirname,'..'),repair='nightshade-video493-combat.js';
// Keep the published gameplay loader, then install the same real late native
// controllers used by the shipping fighter fixture. No alternative AI scheduler.
const loaderFile=path.join(__dirname,'enemy-rework-runtime.cjs'),loader=new Module(loaderFile);loader.filename=loaderFile;loader.paths=Module._nodeModulePaths(__dirname);const req=loader.require.bind(loader);
loader.require=id=>id==='node:fs'?{...fs,readFileSync(p,...args){if(path.basename(String(p))===repair)return typeof args[0]==='string'?'':Buffer.from('');return fs.readFileSync(p,...args);}}:req(id);
loader._compile(fs.readFileSync(loaderFile,'utf8'),loaderFile);
const {N,context}=loader.exports();
const late=['nightshade-art344.js','nightshade-art349.js','nightshade-blitz352-data.js','downtown-rooms350.js','downtown345.js','nightshade-drone351.js','nightshade-finish350.js','nightshade-combat349.js','nightshade-repair353.js'];
for(const p of late)vm.runInContext(fs.readFileSync(path.join(root,'dist',p),'utf8'),context,{filename:p});
vm.runInContext(fs.readFileSync(path.join(root,'dist',repair),'utf8'),context,{filename:repair});
const R=N.NightshadeVideo493;
function roll(value){vm.runInContext('globalThis.rollCalls493=0;Math.random=()=>{rollCalls493++;return '+value+';}',context);}
function fixture(hero='nightshade',type='thug',distance=44,dir=1){
 const g=new N.Brawler();g.selectHero(hero);g.playing=true;g.downtown345=true;g.enemies=[];g.pending=[];g.props=[];g.items=[];g.encounters222Enabled=false;g.encounter222=null;g.ai=g.reinforce=g.reinforceFinancial=()=>{};
 Object.defineProperty(g,'camera',{get:()=>100,set:()=>{},configurable:true});Object.defineProperty(g,'bounds',{get:()=>({min:0,max:2000}),configurable:true});
 const p=g.player;Object.assign(p,{x:500,prevX:500,y:480,prevY:480,dir,inv:0,wakeInv:0,cd:0,stun:0,standingLock:0,recovering:0});
 const e=N.actor(type,p.x+dir*distance,480);Object.assign(e,{dir:-dir,inv:0,wakeInv:0,wakeArmor:0,entry:null,entering:false,activeAt:0,cd:0,standingLock:0,recovering:0});g.enemies=[e];return{g,p,e};
}
function tick(g,seconds,hz=60,input={}){for(let i=0;i<Math.ceil(seconds*hz-1e-8);i++)g.tick(1/hz,input);}
function pressure(g){const q=N.Director148.pressure(g);A(q.reserved<=3+1e-8);A(q.rows.length<=2);}
test('both shipping entries install the correction after native AI and Nightshade owners',()=>{for(const entry of ['index.html','downtown360.html']){const files=[...fs.readFileSync(path.join(root,'dist',entry),'utf8').matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);A.equal(files.filter(p=>p===repair).length,1);for(const p of ['street209.js','enemies210.js','grab223.js','frankie-ai.js','nightshade-combat349.js','nightshade-repair353.js'])A(files.indexOf(repair)>files.indexOf(p),entry+' '+p);}});
test('get-up has exactly120ms of mutual offensive admission delay, with real native attacks and no added immunity',()=>{
 for(const hero of Object.keys(N.HEROES))for(const hz of [30,60,120]){
  const {g,p,e}=fixture(hero,'thug',68);g.knockDown(p,-1,1.45,true);
  while(p.down){A.equal(N.Street209.startMarcusAttack(g,e,'combo'),false);g.tick(1/hz,{});}
  A(R.neutral(g));A.equal(p.inv,0);A.equal(p.wakeInv,0);A.equal(p.grabImmune,0);const until=g.riseNeutral493.until;
  A(Math.abs(until-g.time-.12)<1e-8);g.attackInput(true,{attack:true});A(!p.act);A.equal(N.Street209.startMarcusAttack(g,e,'combo'),false);
  while(g.time+1/hz<until-1e-8){g.tick(1/hz,{attack:true});A(!p.act);A.equal(N.Street209.startMarcusAttack(g,e,'combo'),false);pressure(g);}
  while(g.time<until-1e-8)g.tick(1/hz,{attack:true});
  if(!p.act)g.tick(1/hz,{attack:true});A(p.act||p.attackGesture,'held attack resumes '+hero+' '+hz);
  A.equal(R.neutral(g),false);A(N.Street209.startMarcusAttack(g,e,'combo'),'real Director-admitted Marcus attack resumes');pressure(g);
 }
});
test('held attack through falling cannot latch, release cancels queued attack, status damage remains native',()=>{
 for(const held of [false,true]){const {g,p}=fixture('reina');g.knockDown(p,1,1.45,true);g.attackInput(true,{attack:true});while(p.down)g.tick(1/60,{attack:true});A(R.neutral(g));if(!held)g.attackInput(false,{});tick(g,.2,60,held?{attack:true}:{});A.equal(!!p.act,held);}
 const {g,p,e}=fixture();g.knockDown(p,1,1.45,true);while(p.down)g.tick(1/60,{});const hp=p.hp;A(g.damage(p,1,1,false,{attacker:e,statusTick257:true}));A.equal(p.hp,hp-1,'neutral does not create damage immunity');
});
test('real idle AI does not consume future thinking time or move before the first shared tick',()=>{
 for(const hz of [30,60,120]){const {g,p,e}=fixture('reina','thug',68);roll(.99);g.ai=N.Brawler.prototype.ai.bind(g);g.knockDown(p,1,1.45,true);while(p.down){g.tick(1/hz,{});A(!e.act,'Marcus does not pre-wind while hero is down');}const until=g.riseNeutral493.until,x=p.x,ex=e.x,decision=e.street209?.marcusDecisionAt;
  while(g.time+1/hz<until-1e-8){g.tick(1/hz,{right:true,attack:true});A.equal(p.x,x);A.equal(e.x,ex);A(!p.act&&!e.act);A.equal(e.street209?.marcusDecisionAt,decision,'no denied-attack think deadline consumed');}
  while(g.time<until-1e-8)g.tick(1/hz,{right:true,attack:true});A(p.act,'actual hero attack at shared deadline');A(e.act?.marcusAttack,'actual generic AI also attacks on that shared tick');pressure(g);
 }
});
test('the neutral interval does not cancel an already committed native enemy recovery',()=>{const {g,p,e}=fixture('reina','biker',175);g.enemyAct(e,'chainLash',1,.3);const a=e.act;A(a);g.knockDown(p,1,1.45,true);p.downAge=p.downTotal-1/60;p.down=1/60;while(p.down)g.tick(1/120,{});A(R.neutral(g));A.equal(e.act,a);const t=a.t;g.tick(1/120,{});A.equal(e.act,a);A(a.t>t,'committed native clock continues');});
test('Nightshade auto/manual grabs catch ordinary moving Marcus/Frankie, without teleporting or bypassing active/protected states',()=>{
 for(const type of ['thug','biker'])for(const dir of [-1,1])for(const hz of [30,60,120])for(const auto of [false,true]){
  const {g,p,e}=fixture('nightshade',type,44,dir);roll(.99);g.ai=N.Brawler.prototype.ai.bind(g);if(auto)g.tick(1/hz,dir>0?{right:true}:{left:true});else A(g.command('grab',{}));
  for(let i=0;i<hz&&!p.hold;i++){const x=p.x;g.tick(1/hz,auto?(dir>0?{right:true}:{left:true}):{});if(!p.hold&&p.act?.name==='grabStart')A(Math.abs(p.x-x)<=(p.walkSpeed||185)/hz+1e-6,'bounded native-speed approach');pressure(g);}
  A.equal(p.hold?.victim,e,type+' '+dir+' '+hz+' '+auto);A.equal(e.heldBy,p);
 }
 for(const state of ['dormant','wakeInv','down','entry']){const {g,e}=fixture();if(state==='down')g.knockDown(e,1,1.45,true);else if(state==='entry')e.entry={t:0};else e[state]=state==='dormant'?true:1;A.equal(N.Grab223.targetAllowed(g,e),false,state);}
 for(const type of ['thug','biker']){const {g,e}=fixture('nightshade',type);g.enemyAct(e,type==='thug'?'marcusCombo':'chainLash',1,.3);A(e.act);e.act.t=e.act.hitAt;A.equal(N.Grab223.targetAllowed(g,e),false,'actual active strike remains protected from ordinary grab');}
 A.equal(N.Grab223.config.threshold,.4);A.equal(N.Grab223.config.success,.25,'later contested heavy policy retained');
});
test('Frankie chooses an actual long-range lash, with live facing/range/plane and active-window rejection',()=>{
 for(const dir of [-1,1]){const {g,p,e}=fixture('nightshade','biker',235,dir);roll(.5);A(N.FrankieAI.ai(g,e,p,N.Enemies210.state(e),1/60));A.equal(e.act?.name,'chainLash');pressure(g);}
 for(const state of ['valid','far','behind','depth','startup','recovery'])for(const dir of [-1,1]){
  const {g,p,e}=fixture('nightshade','biker',175,dir);g.enemyAct(e,'chainLash',1,.3);const a=e.act;A(a);a.t=a.hitAt;
  if(state==='far')p.x=e.x+a.dir210*(a.reach+1);if(state==='behind')p.x=e.x-a.dir210*40;if(state==='depth')p.y+=70;if(state==='startup')a.t=0;if(state==='recovery')a.t=a.recoveryStart210+.01;
  const hp=p.hp;N.Enemies210.contact(g,e,a,0);A.equal(p.hp<hp,state==='valid',state+' '+dir);
 }
});
test('Bruno recognizes current hero startups and all ordinary HP variants; wake armor takes damage',()=>{
 for(const hero of ['reina','broxton','orion','nightshade']){const {g,p,e}=fixture(hero,'enforcer',90);g.attackInput(true,{attack:true});A(p.act);p.act.t=.15;e.pressure200={hits:3,at:g.time};roll(.99);g.directorCaller148={enemy:e};N.Enemies210.ai(g,e,1/60);A.equal(e.act?.name,'guardRaise210',hero+' next-string guard');pressure(g);}
 for(const hp of [115,140,250]){const {g,e}=fixture('reina','enforcer',90);e.hp=e.maxHp=hp;A(N.BrunoDodgeAwareness.isBruno(e));g.knockDown(e,1,1.45,true);while(e.down)g.tick(1/60,{});A.equal(e.wakeArmor,1);A.equal(e.inv,0);A.equal(e.wakeInv,0);const before=e.hp;A(g.damage(e,2,1,false,{attacker:g.player}));A(e.hp<before);}
 A.equal(R.impact({total:1}),undefined,'unknown legacy action fallback is unchanged');
});
test('Bruno80percent counter gate is seeded once, including Director-blocked retries',()=>{
 for(const value of [.0,.799999,.8,.999999]){const {g,p,e}=fixture('reina','enforcer',60);p.act={name:'combo',combo:1,t:0,total:.5,hitAt:.2};e.guarding=1;for(let i=0;i<3;i++)g.damage(e,1,-1,false,{attacker:p});A.equal(e.blockCount,3);e.guarding=0;p.act=null;roll(value);g.directorCaller148={enemy:e};N.Enemies210.ai(g,e,1/60);A.equal(e.act?.counter===true,value<.8);A.equal(context.rollCalls493,1,'one counter roll');pressure(g);}
 const {g,e}=fixture('reina','enforcer',60),other=N.actor('enforcer',600,480);Object.assign(other,{dir:-1,inv:0,wakeInv:0,activeAt:0,entry:null,cd:0});g.enemies.push(other);g.enemyAct(other,'oneTwo',1,.3);A(other.act);e.blockCount=3;roll(.1);g.directorCaller148={enemy:e};N.Enemies210.ai(g,e,1/60);A(!e.act,'budget blocks second heavy');A(N.Enemies210.state(e).counterDecision493?.allowed);const calls=context.rollCalls493;N.Enemies210.ai(g,e,1/60);A.equal(context.rollCalls493,calls,'denial does not reroll');other.act=null;N.Director148.prune(g);N.Enemies210.ai(g,e,1/60);A(e.act?.counter);A.equal(context.rollCalls493,calls);pressure(g);
});

test('Frankie retains native retreat and approach in the corrected lash-reach band',()=>{for(const dir of [-1,1])for(const gap of [115,270]){const {g,p,e}=fixture('nightshade','biker',gap,dir);roll(.5);g.ai=N.Brawler.prototype.ai.bind(g);p.maxHp=p.hp=10000;p.inv=10;const from=e.x;tick(g,85/60);const distance=Math.abs(p.x-e.x);A(distance>=130&&distance<=245);A((e.x-from)*dir*(gap<130?1:-1)>0);pressure(g);}});
