(function(root){
 'use strict';

 const floors={
  'chemical-main':{
   title:'Chemical Plant / Mixing Floor',width:2850,art:'chemical-upper',level:'main',
   pits:[{x:1635,y:467,w:182,h:32}],spills:[{x:710,y:502,w:172,h:18},{x:2235,y:466,w:190,h:21}],
   enemies:['dockWorker','knifeThug','flint','enforcer','thug']
  },
  'chemical-catwalk':{
   title:'Chemical Plant / Reactor Catwalk',width:2150,art:'chemical-upper',level:'catwalk',
   pits:[{x:930,y:497,w:216,h:32}],spills:[{x:1440,y:459,w:188,h:16}],
   enemies:['thug','biker','knifeThug','dockWorker']
  },
  'chemical-lower':{
   title:'Chemical Plant / Drainage Deck',width:2550,art:'chemical-lower',level:'lower',
   pits:[{x:1310,y:467,w:238,h:32}],spills:[{x:645,y:501,w:300,h:20},{x:1920,y:465,w:280,h:22}],
   enemies:['dockWorker','knifeThug','flint','enforcer']
  },
  'chemical-far':{
   title:'Chemical Plant / Separator Hall',width:2220,art:'chemical-lower',level:'far',
   pits:[{x:1205,y:497,w:218,h:32}],spills:[{x:1615,y:463,w:200,h:18}],
   enemies:['knifeThug','flint','dockWorker','enforcer']
  },
  'smelter-main':{
   title:'Smelting Plant / Furnace Hall',width:2780,art:'smelter-upper',level:'main',
   pits:[{x:1730,y:466,w:280,h:32},{x:2200,y:498,w:184,h:30}],
   enemies:['enforcer','knifeThug','flint','thug','dockWorker']
  },
  'smelter-catwalk':{
   title:'Smelting Plant / Crucible Catwalk',width:2240,art:'smelter-upper',level:'catwalk',
   pits:[{x:1100,y:466,w:322,h:32}],enemies:['thug','biker','flint','dockWorker']
  },
  'smelter-lower':{
   title:'Smelting Plant / Casting Floor',width:2460,art:'smelter-lower',level:'lower',
   pits:[{x:825,y:497,w:288,h:32},{x:1545,y:466,w:344,h:32}],
   enemies:['dockWorker','knifeThug','enforcer','flint']
  },
  'smelter-far':{
   title:'Smelting Plant / Cooling Hall',width:2210,art:'smelter-lower',level:'far',
   pits:[{x:1020,y:498,w:242,h:30}],enemies:['knifeThug','enforcer','flint','dockWorker']
  },
  'assembly-main':{
   title:'Car Assembly Plant / Assembly Line',width:2880,art:'assembly-upper',level:'main',
   belts:[{x:755,y:467,w:440,h:32,speed:92},{x:1845,y:497,w:575,h:32,speed:-95}],
   presses:[{x:1975,y:498,w:94,h:32,phase:.4}],
   enemies:['biker','thug','dockWorker','knifeThug','enforcer']
  },
  'assembly-catwalk':{
   title:'Car Assembly Plant / Inspection Catwalk',width:2180,art:'assembly-upper',level:'catwalk',
   belts:[{x:840,y:498,w:435,h:32,speed:85}],
   presses:[{x:1390,y:465,w:88,h:28,phase:1.3}],
   enemies:['thug','knifeThug','flint','dockWorker']
  },
  'assembly-lower':{
   title:'Car Assembly Plant / Stamping Floor',width:2510,art:'assembly-lower',level:'lower',
   belts:[{x:990,y:467,w:810,h:32,speed:-105},{x:1740,y:497,w:410,h:32,speed:87}],
   presses:[{x:820,y:467,w:96,h:32,phase:0},{x:1770,y:498,w:98,h:32,phase:1.85}],
   enemies:['dockWorker','flint','knifeThug','enforcer']
  },
  'assembly-far':{
   title:'Car Assembly Plant / Dispatch Line',width:2230,art:'assembly-lower',level:'far',
   belts:[{x:1160,y:467,w:535,h:32,speed:91}],
   presses:[{x:1470,y:498,w:96,h:30,phase:2.1}],
   enemies:['dockWorker','knifeThug','enforcer','flint']
  }
 };

 const entrances={assembly:'factory-gate',chemical:'chemical-gate',smelter:'smelter-gate'};
 const gateTitles={
  'factory-gate':'Car Assembly Plant / Entrance',
  'chemical-gate':'Chemical Plant / Entrance',
  'smelter-gate':'Smelting Plant / Entrance'
 };
 const links={};
 for(const [id,gate] of Object.entries(entrances)){
  const main=id+'-main',upper=id+'-catwalk',lower=id+'-lower',far=id+'-far';
  links[main]=[[gate,100,'left'],[upper,1160,'up'],[lower,1280,'down'],[far,floors[main].width-80,'right']];
  links[upper]=[[main,100,'left'],[far,floors[upper].width-80,'right']];
  links[lower]=[[main,100,'left'],[far,floors[lower].width-80,'right']];
  links[far]=[[main,100,'left'],[upper,470,'up'],[lower,610,'down']];
 }

 // The same link receives a lift in either direction.
 function lift(from,to){
  const a=floors[from],b=floors[to];
  if(!a||!b)return null;
  const elevation={lower:-1,main:0,far:0,catwalk:1};
  const direction=Math.sign(elevation[b.level]-elevation[a.level]);
  return direction&&[a.level,b.level].includes('lower')?direction:null;
 }

 function supply(key,fraction,ordinaryY){
  const floor=floors[key];
  if(!floor)return null;
  const x=Math.round(floor.width*fraction);
  const hazards=[...(floor.pits??[]),...(floor.spills??[]),...(floor.presses??[]),...(floor.belts??[])];
  const y=[ordinaryY,490,507,459].find(candidate=>!hazards.some(q=>
   Math.abs(x-q.x)<q.w/2+25&&Math.abs(candidate-q.y)<q.h/2+8));
  return {x:y===undefined?x-180:x,y:y??ordinaryY};
 }

 root.IndustrialPlants428Data={floors,links,entrances,gateTitles,lift,supply};
})(globalThis);
