(function(root){
'use strict';
const PLATES=['dawn','day','dusk','night'];
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const normalize=hour=>Number.isFinite(hour)?(hour%24+24)%24:null;
function lighting(hour){
 const h=normalize(hour);
 const hold=name=>({lower:name,upper:name,mix:0,hour:h});
 const fade=(lower,upper,start,end)=>{
  const t=clamp((h-start)/(end-start),0,1);
  return {lower,upper,mix:t*t*(3-2*t),hour:h};
 };
 if(h===null)return hold('day');
 if(h<4.5||h>=20.5)return hold('night');
 if(h<5.5)return fade('night','dawn',4.5,5.5);
 if(h<6)return hold('dawn');
 if(h<7.5)return fade('dawn','day',6,7.5);
 if(h<17)return hold('day');
 if(h<18.75)return fade('day','dusk',17,18.75);
 if(h<19.25)return hold('dusk');
 return fade('dusk','night',19.25,20.5);
}
function sceneMatches(pattern,id){
 const i=pattern.indexOf('*');
 return i<0?pattern===id:id.startsWith(pattern.slice(0,i));
}
function landmarkFor(manifest,id,district){
 const landmarks=manifest.landmarks;
 const hits=landmarks.flatMap(l=>l.scenes.filter(p=>sceneMatches(p,id||'')).map(p=>[l,p]));
 hits.sort((a,b)=>Number(b[1].endsWith('*')===false)-Number(a[1].endsWith('*')===false)||b[1].length-a[1].length);
 return hits[0]?.[0]||landmarks.find(l=>l.districts.includes(district))||null;
}
function location(manifest,g,preview=false){
 if(!g||preview)return null;
 const N=root.NeonCombat;
 const active=m=>N?.[m]?.active?.(g)??root[m]?.active?.(g);
 const facility=N?.ValorFacility??root.ValorFacility;
 const byId=id=>manifest.landmarks.find(l=>l.id===id);
 const entry=(id,detail)=>({landmark:byId(id),detail});
 if(active('ValorFacility')){
  const room=facility.current(g);
  return entry('syndicate-research-facility',(room.floor?'B'+room.floor+' · ':'Lobby · ')+room.title);
 }
 if(active('Home338')||g.homeVisit327)return entry('reinas-home',N?.Home338?.room(g)?.name);
 if(active('ConquerCity')&&N.ConquerCity.safe?.(g))return entry('syndicate-base','Headquarters');
 if(active('PrivateAirstrip'))return entry('private-airstrip',g.zoneDefinition?.title||g.zoneDefinition?.name);
 if(active('ForestRoad'))return entry('forest-road',g.zoneDefinition?.title||g.zoneDefinition?.name);
 if(active('MtValor'))return entry('mt-valor',g.zoneDefinition?.title||g.zoneDefinition?.name);
 if(active('SyndicateBase'))return entry('syndicate-base',g.zoneDefinition?.title||g.zoneDefinition?.name);
 if(active('WrestlingArena'))return entry('wrestling-arena',g.zoneDefinition?.name);
 if(active('Airport309')&&N.Airport309.section(g)===N.Airport309.jet)return entry('private-jet','In flight');
 if(g.rooftop201)return entry('union-national-bank','Bank rooftop');
 const city=N?.City334?.location(g);
 const district=city?.district;
 const id=g.zoneDefinition?.id||'';
 const selection=g.sceneSelection||'';
 let landmark;
 if(district==='uptown'&&g.zone>=0&&g.zone<=7){
  const scene=['uptown','uptown-mall','uptown-park','uptown-woods','uptown-deep-woods','uptown-lab-storage','uptown-lab-workroom','uptown-riverfront'][g.zone];
  landmark=landmarkFor(manifest,scene,district);
 }else if(district==='financial'&&g.zone>=7&&g.zone<=13){
  landmark=byId(g.zone>=10?'union-national-bank':'financial-district');
 }else if(district==='hotel'&&g.zone>=3&&g.zone<=6){
  landmark=byId('grand-hotel');
 }else if(district==='downtown'&&g.zone===5){
  landmark=byId('velvet-room');
 }else{
  landmark=landmarkFor(manifest,id||selection,district);
 }
 return landmark?{landmark,detail:g.zoneDefinition?.title||city?.name||g.zoneDefinition?.name}:null;
}
function nearestPlate(name,ready){
 const from=PLATES.indexOf(name);
 return PLATES.filter(ready).sort((a,b)=>{
  const distance=k=>{const d=Math.abs(from-PLATES.indexOf(k));return Math.min(d,4-d);};
  return distance(a)-distance(b)||Number(b==='day')-Number(a==='day');
 })[0]||null;
}
function layout(width,height,zoom,u,v,aspect){
 const w=Math.min(width,height*aspect)*zoom,h=w/aspect;
 const x=w<=width?(width-w)/2:clamp(width/2-u*w,width-w,0);
 const y=h<=height?(height-h)/2:clamp(height/2-v*h,height-h,0);
 return {x,y,w,h,u:(width/2-x)/w,v:(height/2-y)/h};
}
root.CityMap={PLATES,lighting,landmarkFor,location,nearestPlate,layout,clamp};
})(globalThis);
