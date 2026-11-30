(function(root){
 'use strict';
 const N=root.NeonCombat,H=N.Home327,O=N.HomeObjects339,D=N.PromptDrop325;
 const rooms=[
  {id:'command-terminal',room:'command',x:332,y:909,label:'Open the Command Center',kind:'briefing'},
  {id:'delivery-locker',room:'storage',x:2086,y:925,label:'Manage deliveries and storage',kind:'storage'},
  {id:'training-mat',room:'training',floor:1,x:470,y:414,label:'Use the training mat',kind:'training'},
  {id:'workshop-bench',room:'workshop',floor:1,x:1315,y:387,label:'Inspect gear at the workbench',kind:'workshop'},
  {id:'bedroom-bed',room:'bedroom',floor:1,x:2055,y:399,label:'Rest in Reina’s bedroom',kind:'rest'}
 ];
 const trainingId='hq-training431';
 const costumes={
  reina:{choices:[['royal-uniform','Royal Uniform'],['pheasant-kimono','Pheasant Kimono'],['pheasant-kimono-blue','Pheasant Kimono · Blue Hair']],view:'ReinaCostume'},
  nova:{choices:[['tracksuit','Tracksuit']],view:'NovaCostume'}
 };
 const itemName=kind=>N.MasterItems319.registry[kind]?.name??kind;
 const reserve=g=>N.Reserve320.slot(g);

 function storage(g){
  const s=H.state(g),state=D.state(g),slot=reserve(g);
  const ready=state.orders.filter(q=>q.status==='ready');
  const transit=state.orders.filter(q=>q.status==='transit');
  return {s,slot,ready,transit,space:H.capacity-s.storage.length,clock:state.clock};
 }

 function actions(g,q){
  if(q.kind==='briefing')return [
   {id:'briefing:missions',label:'Mission intelligence'},
   {id:'briefing:evidence',label:'Investigation board'},
   {id:'phone:map',label:'Open the city map'}
  ];
  if(q.kind==='storage'){
   const {s,slot,ready,space}=storage(g);
   const rows=ready.map(q=>({id:'collect:'+q.id,label:'Collect '+itemName(q.kind),disabled:space===0}));
   rows.push({id:'deposit',label:slot?'Store '+itemName(slot.kind):'Store reserve item',disabled:!slot||space===0});
   for(const q of s.storage)rows.push({
    id:(q.kind==='oneUp'?'redeem:':'withdraw:')+q.id,
    label:q.kind==='oneUp'?'Redeem extra-life voucher':'Equip '+itemName(q.kind)+' in reserve',
    disabled:q.kind==='oneUp'?g.lives>=999:!!slot
   });
   rows.push({id:'phone:promptdrop',label:'Order supplies'});
   return rows;
  }
  if(q.kind==='training')return [
   {id:'training:solo',label:'Practice against Marcus',href:practiceUrl(g,false)},
   {id:'training:group',label:'Practice against three opponents',href:practiceUrl(g,true)}
  ];
  if(q.kind==='workshop'){
   const outfit=costumes[g.player.type];
   const active=(g.player.type==='reina'?root.ReinaCostume?.selection?.(g.player):g.player.novaCostume)??g.player.costume??'default';
   if(!outfit||root[outfit.view]?.available!==true)return [];
   const prefix=g.player.type==='reina'?'Equip for battle · ':'Wear ';
   return [['default','Default outfit'],...outfit.choices]
    .filter(([id])=>!id.startsWith('pheasant-kimono')||root.ReinaPheasant432?.supports(id))
    .map(([id,label])=>({id:'costume:'+id,label:prefix+label,disabled:active===id}));
  }
  if(q.kind==='rest'){
   const {hpFraction,energyFraction}=O.policy(g),p=g.player;
   const spent=H.state(g).rested.includes(g.homeVisit327?.mission);
   const canRecover=hpFraction>0&&p.hp<p.maxHp||energyFraction>0&&p.defense<p.maxDefense;
   return [{id:'bedroom:rest',label:spent?'Recovery already used':'Rest · up to '+Math.round(hpFraction*100)+'% HP / '+Math.round(energyFraction*100)+'% energy',disabled:spent||!canRecover}];
  }
  return [];
 }

 function lines(g,q){
  if(q.kind==='briefing'){
   const panel=g.homeNav338.interaction339.page431;
   const journal=H.state(g);
   if(panel==='evidence'){
    if(!journal.intel.length)return ['Investigation board','No evidence has been recovered.'];
    return ['Investigation board',...journal.intel.map(q=>q.text)];
   }
   if(panel==='missions'){
    const city=N.City334?.info(g);
    const completed=Object.values(journal.completed).map(q=>'Completed · '+q.name);
    const available=(city?.sideMissions??[]).filter(q=>!q.resolved&&(!q.status||q.status==='available')).map(q=>
     'Available · '+(q.title??q.name??N.City334.districts[q.district]??q.district));
    const active=g.levelClear?.next;
    return ['Mission intelligence',...(active?.name?['Next route · '+active.name]:[]),
     ...available,...completed,...(!available.length&&!completed.length?['No mission reports yet.']:[])];
   }
   return ['Review mission reports and the evidence the team has uncovered.'];
  }
  if(q.kind==='storage'){
   const {s,slot,transit,clock}=storage(g);
   return [s.storage.length+' / '+H.capacity+' items stored',
    slot?'Reserve · '+itemName(slot.kind):'Reserve slot empty',
    ...transit.map(q=>itemName(q.kind)+' · '+Math.ceil(Math.max(0,q.due-clock))+'s until arrival')];
  }
  if(q.kind==='training')return ['Practice opens in a separate tab with the current fighter. Close that tab to return here.'];
  if(q.kind==='workshop'){
   const p=g.player,slot=reserve(g);
   return [p.name+' · '+Math.ceil(p.hp)+' / '+p.maxHp+' HP · '+Math.ceil(p.defense)+' / '+p.maxDefense+' energy',
    'Reserve · '+(slot?itemName(slot.kind):'Empty')];
  }
  if(q.kind==='rest')return ['Bedroom rest and kitchen meals share one recovery per completed major level.'];
  return null;
 }

 function practiceUrl(g,group){
  const input={id:'thug',scene284:trainingId,unlimited282:true,speed282:1,
   group282:group?[{id:'thug',count:2},{id:'knifeThug',count:1}]:[{id:'thug',count:1}]};
  return N.Practice282.urlFor(g,N.Practice282.normalize(g,input));
 }

 function perform(g,id){
  const s=g.homeNav338.interaction339;
  if(id.startsWith('briefing:')){s.page431=id.slice(9);if(s.page431==='evidence')H.observe(g);return true;}
  if(id==='deposit'){H.deposit(g);s.message='Reserve item stored.';return true;}
  if(id.startsWith('collect:')){H.collect(g,id.slice(8));s.message='Delivery collected into storage.';return true;}
  if(id.startsWith('withdraw:')){H.withdraw(g,id.slice(9));s.message='Stored item moved to reserve.';return true;}
  if(id.startsWith('redeem:')){H.voucher(g,id.slice(7));s.message='Extra life added.';return true;}
  if(id==='bedroom:rest'){H.rest(g);s.message='Rest complete. Recovery for this level is now used.';return true;}
  if(id.startsWith('training:'))return {training:practiceUrl(g,id==='training:group')};
  if(id.startsWith('costume:')){
   const value=id.slice(8);
   g.player.costume=value;
   if(g.player.type==='nova')g.player.novaCostume=value;
   s.message=g.player.type==='reina'?'Battle outfit equipped.':'Outfit changed.';
   return {costume:value};
  }
  return false;
 }

 // The existing practice launcher runs in its own tab and owns the full combat loop.
 const scenes=root.NeonScenes71,start=scenes.start;
 scenes.scenes.push({id:trainingId,name:'REINA’S HQ / TRAINING AREA',zone:0,practiceOnly:true});
 scenes.start=function(g,id){return start.call(this,g,id===trainingId?'restaurant':id);};
 const practice=N.Practice282.setup;
 const environment={template:true,outdoor:false,drawScenery:(c,g)=>root.HomeTraining431View?.scene(c,g)};
 N.Practice282.setup=function(g,options){
  const result=practice.call(this,g,options);
  if(options?.scene284===trainingId){
   const zone={...g.zoneDefinition,id:trainingId,name:'REINA’S HQ / TRAINING AREA',outdoor:false,interior:true,environment};
   Object.defineProperty(g,'zoneDefinition',{configurable:true,get:()=>zone});
   g.enterEnvironmentLevel162?.(zone);
   g.sceneSelection=trainingId;
  }
  return result;
 };

 root.HomeCompletion431=N.HomeCompletion431={objects:rooms,actions,lines,perform,trainingId,practiceUrl};
})(globalThis);
