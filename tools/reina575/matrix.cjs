'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {fixture:factory,variants}=require('../repair548/actors.cjs');
const H=b=>crypto.createHash('sha256').update(b).digest('hex');
const forward=d=>d>0?{right:true}:{left:true},away=d=>d>0?{left:true}:{right:true};
const specs=[
 ['combo',70],['blitz',100],['charge',95],['air-neutral',52],['air-forward',65],['air-down',48],
 ['special-neutral',80],['special-forward',120],
 ['front-strikes',40,'grab'],['hip',40,'grab'],['reap',40,'grab'],['front-special',40,'grab'],
 ['rear-neutral',40,'rear'],['rear-forward',40,'rear'],['german',40,'rear'],['rear-special',40,'rear'],
 ['chain-sweep',155,'weapon'],...['knife','pipe','crowbar','plank','chain','baton'].map(w=>['weapon-blitz-'+w,w==='knife'?90:145,'weapon']),['stance-rise',90,'stance'],['stance-sweep',90,'stance'],['stance-spin',95,'stance'],['stance-crescent',90,'stance'],
 ...['knife','pipe','crowbar','plank','chain','baton'].flatMap(w=>[['weapon-'+w,w==='knife'?69:w==='chain'?155:105,'weapon'],['throw-'+w,160,'weapon']])
].map(([id,range,kind])=>({id,range,kind:kind||'ordinary'}));
function roster(r){return [...r.N.Practice278.options(new r.N.Brawler()).filter(q=>q.available).map(q=>({id:q.id,name:q.name,source:'Practice278 factory'})),...variants().map(q=>({...q,source:'recorded campaign scene factory'}))];}
function setup(r,id,dir,move,{mode='clean',hz=60}={}){
 const {N}=r,{g,f:v}=factory(r,id);g.selectHero('reina');g.downtown345=true;g.nightshade348=true;g.uptownReview=true;g.enemies=[v];g.playing=true;r.sb.DowntownRuntime345=g;const p=g.player;
 // Controlled open-target probe; natural AI runs in a separate fixture.
 g.ai=g.reinforce=g.reinforceFinancial=g.tryGrab=()=>{};g.pending=[];g.props=[];g.items=[];g.encounters222Enabled=false;g.encounter222=null;g.zoneClear=false;
 Object.assign(p,{x:500,prevX:500,y:480,prevY:480,dir,inv:0,wakeInv:0,cd:0,defense:100,blitzUntil:-1});
 Object.assign(v,{x:500+dir*move.range,prevX:500+dir*move.range,y:480,prevY:480,dir:move.kind==='rear'?dir:-dir,inv:0,wakeInv:0,cd:999,activeAt:0,act:null,walk:0});
 if(['grab','rear'].includes(move.kind)&&N.Grab223.classify(v)==='HEAVY_BOSS')v.hp=Math.max(1,Math.floor(v.maxHp*.20));
 if(mode==='far')v.x=p.x+dir*450;
 if(mode==='lane')v.y=p.y+100;
 const ctx={r,N,g,p,v,dir,move,mode,hz,protection:{dormant:!!v.dormant,bossProtected:!!g.bossProtected(v),fleeing:!!v.fleeing},classification:N.Grab223.classify(v),frames:[],damage:[],actions:new Set(),initialHP:v.hp,initialMaxHP:v.maxHp,started:false,rejection:null};
 const damage=g.damage;g.damage=function(e,n,d,k,o){const before=e.hp,ok=damage.call(this,e,n,d,k,o);if(e===v)ctx.damage.push({at:g.time,amount:n,actual:before-e.hp,accepted:!!ok,action:o?.action169?.name||p.act?.name,key:o?.damageEvent169||null,guarding:e.guarding||0,down:e.down||0,stun:e.stun||0,reaction:e.reaction274?.kind});return ok;};
 return ctx;
}
function begin(c){const {g,p,v,move:m,dir:d,N,hz}=c;const step=(n,input={})=>{for(let i=0;i<Math.round(n*hz/60);i++)g.tick(1/hz,input);};let ok;
 if(['grab','rear'].includes(m.kind)){ok=g.acquireGrab(v,m.kind==='rear');if(!ok){c.rejection='native grab admission rejected';return;}p.act=null;p.cd=0;
  const input=['hip','german'].includes(m.id)?away(d):['reap','rear-forward'].includes(m.id)?forward(d):{};ok=g.command(m.id.endsWith('special')?'special':'attack',input);
 }else if(m.kind==='stance'){g.command('unique',{});step(65);if(!N.SwordStance378.active(p)){c.rejection='stance draw rejected';return;}
  if(m.id==='stance-spin'){step(60,{attack:true});g.tick(1/hz,{});ok=!!p.act?.stanceAttack381;}
  else if(m.id==='stance-crescent')ok=g.command('special',{});
  else {const input=m.id==='stance-sweep'?forward(d):{};g.attackInput(true,input);ok=g.attackInput(false,input);}
 }else if(m.kind==='weapon'){const w=m.id==='chain-sweep'?'chain':m.id.split('-').at(-1);N.Weapons248.equip(g,w);if(m.id==='chain-sweep')p.chainCycle294=1;if(m.id.startsWith('weapon-blitz-')){g.directionInput(d);step(3);g.directionInput(0);step(3);g.directionInput(d);}ok=g.command(m.id.startsWith('throw-')?'pickup':'attack',m.id.startsWith('weapon-blitz-')?forward(d):{});
 }else if(m.id.startsWith('air-')){g.command('jump',m.id==='air-forward'?forward(d):{});step(10,m.id==='air-forward'?forward(d):{});ok=g.command('attack',m.id==='air-down'?{down:true}:m.id==='air-forward'?forward(d):{});
 }else if(m.id==='charge'){g.attackInput(true,{});step(60,{attack:true});g.attackInput(false,{});ok=!!p.act;
 }else if(m.id==='blitz'){g.directionInput(d);step(3);g.directionInput(0);step(3);g.directionInput(d);ok=g.command('attack',forward(d));
 }else ok=g.command(m.id.startsWith('special')?'special':'attack',m.id==='special-forward'?forward(d):{});
 c.started=!!p.act;c.returnValue=!!ok;if(!c.started)c.rejection='native action did not start';c.firstAction=p.act?.name;c.firstFlags=p.act?Object.keys(p.act).filter(k=>/^(?:reina|hip|reap|german|stance|weapon|hook|power)/.test(k)):[];
}
function state(c){const {p,v,g}=c;return {t:g.time,heroAction:p.act?.name,actionTime:p.act?.t,total:p.act?.total,hitAt:p.act?.hitAt,combo:p.act?.combo,stage:p.act?.stage279,stance:p.act?.stanceAttack381,hp:v.hp,maxHp:v.maxHp,dir:v.dir,heroX:p.x,victimX:v.x,lane:v.y-p.y,down:v.down||0,stun:v.stun||0,flight:!!v.flight,held:!!v.heldBy,pair:!!v.pairVisual,heroGround:p.grappleZ||0,skin:v.skin,variant:v.variant};}
function advance(c,onFrame){const {g,p,v,N,move:m,dir:d,hz}=c;let action=null,lastPhase='',queued=new WeakSet(),lastDamage=-1;
 for(let i=0;i<hz*4;i++){
  const a=p.act;if(a){c.actions.add(a.name);if(m.id==='combo'&&a.reina134&&a.combo<3&&a.t>=a.hitAt+1/hz&&!queued.has(a)){queued.add(a);g.command('attack',{});}
   if(m.id==='front-strikes'&&a.reinaGrab279&&a.stage279<4&&a.t>=a.hitAt+.08&&!queued.has(a)){queued.add(a);g.command('attack',{});}
  }
  const phase=!a?'settled':a.t<(a.hitAt??a.total*.4)?'startup':a.t<(a.hitAt??a.total*.4)+.12?'contact':'recovery',key=(a?.name||'none')+'/'+(a?.combo||a?.stage279||'')+'/'+phase;
  if(onFrame&&m.id==='reap'&&v.down>0&&v.down<.36||key!==lastPhase||lastDamage!==c.damage.length||onFrame&&a&&(a.hip118||a.german123||a.reap119)){if(onFrame)onFrame(c,{frame:i,phase,key});c.frames.push(state(c));lastPhase=key;lastDamage=c.damage.length;}
  g.tick(1/hz,{});
  if(m.id==='rear-neutral'&&i>hz*.6&&!p.act&&p.hold){c.retainedRearHold=true;g.command('grab',{});}
  if(i>hz*.6&&!p.act&&!p.hold&&!v.heldBy&&!v.pairVisual&&!v.flight&&!(onFrame&&m.id==='reap'&&v.down>0&&v.hp>0))break;
 }
 c.final=state(c);c.resolved=!p.act&&!v.heldBy&&!v.pairVisual;c.holdRemains=!!p.hold;
}
function summary(c){return {enemy:c.enemy||c.v.type,outfit:c.outfit,move:c.move.id,dir:c.dir,hz:c.hz,mode:c.mode,started:c.started,classification:c.classification,protection:c.protection,retainedRearHold:!!c.retainedRearHold,firstAction:c.firstAction,firstFlags:c.firstFlags,rejection:c.rejection,actions:[...c.actions],initialHP:c.initialHP,nativeMaxHP:c.initialMaxHP,damage:c.damage,actualDamage:c.initialHP-c.v.hp,directHPDamage:(c.initialHP-c.v.hp)-c.damage.reduce((n,q)=>n+q.actual,0),resolved:c.resolved,holdRemains:c.holdRemains,final:c.final,trace:c.frames,failures:[...(!c.started&&!c.rejection?['missing action']:[]),...(c.started&&c.mode==='clean'&&!c.protection.dormant&&!c.protection.bossProtected&&!c.protection.fleeing&&!(c.initialHP-c.v.hp>0)?['zero damage: native response/geometry requires triage']:[]),...(c.started&&!c.resolved?['unresolved native action or attachment']:[]),...([c.p.x,c.p.y,c.v.x,c.v.y,c.v.hp].some(n=>!Number.isFinite(n))?['nonfinite actor state']:[]),...(c.mode!=='clean'&&c.damage.some(q=>q.actual>0)?['boundary probe dealt damage']:[])]};}
function run({r,ids,moves=specs,hz=60,modes=['clean'],onFrame,afterCase}={}){r??=require('../publish575/published-runtime.cjs').load(570);const rows=[];for(const e of ids||roster(r))for(const m of moves)for(const dir of[-1,1])for(const mode of modes){let c;try{c=setup(r,e.id,dir,m,{hz,mode});c.enemy=e.id;c.p.costume=e.outfit||null;c.outfit=e.outfit||null;if(e.outfit&&r.renderMetadata&&r.sb.ReinaCostume?.selection(c.p)!==e.outfit)throw Error('Requested costume not actually selected: '+e.outfit);begin(c);if(c.started)advance(c,onFrame);rows.push(summary(c));afterCase?.(c);}catch(error){rows.push({enemy:e.id,move:m.id,dir,hz,mode,error:error.stack,failures:['fixture or runtime error']});}}return{r,rows};}
function save(report,file){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');}
if(require.main===module){const {r,rows}=run();save({source:r.publishedMetadata,sourceHash:r.loadHash,scope:'Controlled open-target native probes; low-health native grab gates, no boss-protection override, actual action clocks. Damage nonresponses require triage; not visual or natural-AI certification.',roster:roster(r),moves:specs,rows,counts:{cases:rows.length,started:rows.filter(x=>x.started).length,rejected:rows.filter(x=>x.rejection).length,failed:rows.filter(x=>x.failures.length).length},fullCertification:false},'reports570/native-initial.json');console.log(JSON.stringify({cases:rows.length,failures:rows.filter(x=>x.failures.length).length,rejections:rows.filter(x=>x.rejection).length,errors:rows.filter(x=>x.error).slice(0,2)}));}
module.exports={specs,roster,setup,begin,advance,state,summary,run,save};
