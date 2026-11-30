
(function(root){'use strict';const N=root.NeonCombat,A=N.Adaptive222,L=N.LockedBattles222;
const ordinary=id=>{const e=A.catalog.get(id);return e&&!e.boss&&!e.miniBoss&&!e.scriptedOnly;};
function add(id,matches,pool,opts={}){return A.register(id,{matches,eligibleEnemies:[...new Set(pool.filter(ordinary))],...opts});}
const plain=g=>!g.uptown&&!g.government182&&!g.casino192&&!g.yacht195&&!g.estates196&&!g.route74197&&!g.slums202;
const downtown=[['thug','knifeThug'],['thug','knifeThug','enforcer','sato'],['thug','knifeThug','cop','flint'],['thug','knifeThug','enforcer','cop','akari'],['thug','knifeThug','biker'],['thug','knifeThug','enforcer','cop','sato','akari'],[]];
for(let k=0;k<7;k++)add(k===0?'downtown-restaurants':'downtown-'+k,g=>plain(g)&&g.zone===k,downtown[k],k===2?{
 scriptedSlots:1,scriptedFirst:true,camera:g=>g.zoneDefinition.start,
 lockWhen:g=>g.enemies.some(e=>e.type==='biker'&&e.hp>0&&!e.entry&&!e.entering),
 scriptComplete:g=>g.enemies.some(e=>e.type==='biker'&&e.hp<=0),
 reason:'Frankie solo introduction before the ordinary street waves',
}:k===4||k===6?{mode:k===4?'adaptive':'scripted',scriptedSlots:k===4?1:0,lockWhen:g=>g.enemies.some(e=>e.hp>0&&!e.dormant&&(k===6||['boss','bouncer'].includes(e.type)))&&!g.alleyIntro,scriptComplete:k===6?g=>g.enemies.some(e=>e.type==='boss'&&e.hp<=0):null}:{});

for(const k of [3,4,5,6])add('hotel-'+k,g=>plain(g)&&g.hotelRoute&&g.zone===k,k===3?['thug','knifeThug','cop','enforcer','flint']:downtown[k],k===4||k===6?{mode:k===4?'adaptive':'scripted',scriptedSlots:k===4?1:0,lockWhen:g=>g.enemies.some(e=>e.hp>0&&!e.dormant&&(k===6||['boss','bouncer'].includes(e.type)))&&!g.alleyIntro,scriptComplete:k===6?g=>g.enemies.some(e=>e.type==='boss'&&e.hp<=0):null}:{});

for(const [id,c]of [...A.registry])if(id.startsWith('downtown-')){const m=c.matches;c.matches=g=>!g.hotelRoute&&m(g)||g.hotelRoute&&g.zone<3&&m(g);}
const financialPools={7:['thug','knifeThug','robber'],8:['thug','knifeThug','biker','enforcer','cop','sato'],9:['thug','knifeThug','cop','enforcer','biker','flint'],10:['thug','knifeThug','robber','enforcer','cop','akari'],12:['thug','knifeThug','robber','cop','enforcer','flint']};
for(let k=7;k<=13;k++)add('financial-'+k,g=>plain(g)&&g.zone===k,financialPools[k]||[],[11,13].includes(k)?{mode:'scripted',coordinate:'distance',lockWhen:k===7?g=>!g.finScene&&g.enemies.some(e=>e.hp>0):k===11?g=>!g.finScene&&g.liftStop>0:g=>g.enemies.some(e=>e.type==='gangster'&&e.hp>0&&!e.dormant),scriptComplete:k===11?g=>g.liftStop>=3:()=>true,reason:k===7?'Scripted armored-car exit and follow-on fight':k===11?'Three native elevator stops belong to one battle':'Leroy story fight'}:k===7?{coordinate:'distance',scriptedSlots:1,scriptedFirst:true,scriptedTypes:['robber'],lockWhen:g=>!g.finScene&&g.enemies.some(e=>e.type==='robber'&&e.hp>0)}:k===10?{coordinate:'distance',scriptedSlots:1,scriptedTypes:['security'],lockWhen:g=>g.enemies.some(e=>e.type==='security'&&e.hp>0)}:{coordinate:'distance'});

const up=[['thug','knifeThug','cop','enforcer','flint','biker'],['thug','knifeThug','cop','enforcer','flint','biker'],['thug','knifeThug','sato','enforcer','flint','biker','cop'],['thug','knifeThug','biker','enforcer'],['thug','knifeThug','flint','cop','enforcer'],['thug','knifeThug','ethan','nora'],['thug','knifeThug','ethan','nora'],['thug','knifeThug','biker','enforcer','cop','flint']];
for(let k=0;k<8;k++)add(k===7?'uptown-riverfront':'uptown-'+k,g=>g.uptown&&g.zone===k,up[k],k===6?{scriptedSlots:1,lockWhen:g=>g.lab149?.phase==='FireFight',camera:g=>g.lab149.camera,scriptComplete:g=>!g.lab149||['Escape','Completed','FireBattleVictory'].includes(g.lab149?.phase),nativeCompletion:g=>!g.lab149||['Escape','Completed','FireBattleVictory'].includes(g.lab149?.phase),reason:'Native laboratory arson and timed wave ownership'}:k===7?{scriptedSlots:1,lockWhen:g=>g.sterling152?.phase==='Fight',camera:g=>g.sterling152.cameraTarget,bounds:g=>({min:g.zoneDefinition.end-1038,max:g.zoneDefinition.end-122}),scriptComplete:g=>g.sterling152?.phase==='DockReady'}:{});
for(const k of [1,3]){
 const stage=root.Government182.levels[k];
 add('syndicate-'+stage.id,g=>g.government182&&root.Government182.section(g)===k&&N.ConquerCity?.courthouseOuting(g),
  [],{mode:'endpoint',maxLocks:0,spawnPolicy:'native'});
}
const govPools=[['thug','knifeThug','cop','biker'],['thug','knifeThug','cop','enforcer'],['thug','knifeThug','enforcer','flint'],['thug','knifeThug'],[],['thug','knifeThug','robber','enforcer'],['thug','knifeThug','cop','enforcer'],[]];
for(let k=0;k<root.Government182.levels.length;k++)add(root.Government182.levels[k].id,g=>g.government182&&root.Government182.section(g)===k,govPools[k],k===4?{mode:'scripted',lockWhen:g=>!g.govStory190&&g.enemies.some(e=>e.dirk182&&e.hp>0)}:k===7?{mode:'endpoint',maxLocks:0}:{});
for(let k=0;k<N.Casino192.levels.length;k++){const pool=N.Casino192.plans[k].map(r=>r[0]);if(k===0)pool.push('akari');if(k===1)pool.push('sato');add(N.Casino192.levels[k].id,g=>g.casino192&&N.Casino192.section(g)===k,pool,k===2?{scriptedSlots:1,lockWhen:g=>g.poolFight193?.phase==='active',camera:()=>1040,bounds:()=>({min:1062,max:1978}),scriptComplete:g=>g.poolFight193?.phase==='complete'}:{});}
for(let k=0;k<N.Yacht195.levels.length;k++)add(N.Yacht195.levels[k].id,g=>g.yacht195&&N.Yacht195.section(g)===k,N.Yacht195.plans[k].map(r=>r[0]),k===1?{scriptedSlots:1,lockWhen:g=>['dorian','duo'].includes(g.yachtFight195?.phase),camera:()=>840,bounds:()=>({min:862,max:1778}),scriptComplete:g=>g.yachtFight195?.phase==='complete'}:{});
for(let k=0;k<N.Estates196.levels.length;k++)add(N.Estates196.levels[k].id,g=>g.estates196&&N.Estates196.section(g)===k,N.Estates196.plans[k].map(r=>r[0]).concat(k===2?['akari']:k===4?['sato']:[]));
for(let k=0;k<N.Route74197.levels.length;k++)add(N.Route74197.levels[k].id,g=>g.route74197&&N.Route74197.section(g)===k,N.Route74197.plans[k].map(r=>r[0]).concat(k===1?['sato']:[]));
for(let k=0;k<N.Slums202.levels.length;k++){const d=N.Slums202.levels[k],pool=N.Slums202.plans[k].map(r=>r[0]);const special=k===20||k===22,empty=k>=23||pool.length===0&&!special;add(d.id,g=>g.slums202&&N.Slums202.section(g)===k,pool,special?{mode:'scripted',lockWhen:g=>!g.slumsStory204&&g.enemies.some(e=>(e.aidan204||e.colt204)&&e.hp>0),reason:k===20?'Preserved two110HP Tavern Aidans and required support waves':'Colt-only route; no Community Center Aidans'}:empty?{mode:'endpoint',maxLocks:0}:{coordinate:'distance'});}

const spawn=N.Brawler.prototype.spawnZone;N.Brawler.prototype.spawnZone=function(...args){const r=spawn.apply(this,args),c=A.config(this);this.encounterSection222=c?Object.freeze({id:c.id,eligibleEnemies:[...c.eligibleEnemies]}):null;return r;};
N.EncounterConfig222={add,sections:A.registry};
})(typeof window!=='undefined'?window:globalThis);
