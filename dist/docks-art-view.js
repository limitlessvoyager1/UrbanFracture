(function(root){
 'use strict';
 const H=root.NeonCombat.Docks231,P=root.StagePanels;
 const sections=[
  ['waterfront','repair','company','arrival'],['bar'],['shepard'],['district'],
  ['storage'],['warehouse'],['receiving'],['yard'],['container'],
  ['ship-interior'],['ship-deck'],['command']
 ];
 // Rooms shorter than a corridor use a single composition from wall to wall.
 const singlePanelWidths={bar:1280,storage:1380,receiving:1500,container:1280,command:1500};
 const {art,ready:scenes}=P.load('assets/docks-rebuild/',[...new Set(sections.flat())],{suffix:'-docks',widths:singlePanelWidths});
 const objects={};
 const ready=Promise.all([scenes,...['forklift','crate'].map(name=>new Promise((resolve,reject)=>{
  const image=objects[name]=new Image();
  image.environmentSprite161=true;
  image.onload=()=>resolve(true);
  image.onerror=()=>reject(Error('Docks prop failed to load: '+name));
  image.src='assets/docks-rebuild/'+name+'.webp';
 }))]);
 const plans=H.levels.map(({start,end},k)=>{
  const images=sections[k];
  const plan=P.layout(start,end,(i,count)=>({
   name:k===0?images[i]:images[0],
   mirror:false
  }),{blend:84,width:singlePanelWidths[images[0]]});
  if(k===0){
   plan[1].x=1050;plan[2].x=1650;
   plan[1].overlap=70;
  }
  return P.solid(plan);
 });
 const entrances={
  0:[{x:100,to:7,label:'CONTAINER YARD',steps:true},{x:1000,to:1,label:'THE ANCHOR BAR'},
   {x:2250,to:2,label:'SHEPARD SHIPPING COMPANY'}],
  3:[{x:1320,to:4,label:'STORAGE BUILDING'}],
  7:[{x:1500,to:8,label:'OPEN CONTAINER'},{fromEnd:100,to:9,label:'CARGO SHIP',steps:true}],
  9:[{fromEnd:100,to:10,label:'TOPSIDE',steps:true}],
  10:[{fromEnd:100,to:11,label:'COMMAND CENTER',steps:true}]
 };

 function paint(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h);
 }

 function plaque(c,x,y,name,enabled){
  const w=Math.max(127,name.length*6.2+24);
  paint(c,x-w/2-1,y-1,w+2,23,'#0b161c');
  paint(c,x-w/2,y,w,21,'#233a40');
  paint(c,x-w/2+2,y+2,w-4,2,'#788784');
  for(const side of [-1,1])paint(c,x+side*(w/2-5)-1,y+9,2,2,'#b0a482');
  c.font='bold 9px monospace';c.textAlign='center';
  c.fillStyle='#e8dfc3';c.fillText(name,x,y+14);
  c.shadowColor=enabled?'#95fac8':'#db995e';c.shadowBlur=enabled?9:3;
  paint(c,x-7,y-7,14,3,enabled?'#94e6bb':'#c08250');
  c.shadowBlur=0;
 }

 function door(c,x,name,enabled){
  const metal=c.createLinearGradient(x-47,0,x+47,0);
  metal.addColorStop(0,'#202d2e');metal.addColorStop(.35,'#6d7973');
  metal.addColorStop(.8,'#394341');metal.addColorStop(1,'#232d2f');
  paint(c,x-49,254,98,179,'#111c21');
  paint(c,x-46,255,92,173,metal);
  paint(c,x-38,264,76,163,'#1c282c');
  if(enabled){
   const hall=c.createLinearGradient(0,264,0,428);
   hall.addColorStop(0,'#1d2d33');hall.addColorStop(.45,'#34484b');
   hall.addColorStop(1,'#1b2b30');
   paint(c,x-36,267,72,158,hall);
   paint(c,x-27,273,54,2,'#b0beac');
  }else{
   paint(c,x-34,270,68,154,metal);
   for(let y=276;y<420;y+=14)paint(c,x-33,y,66,2,'#192529');
   paint(c,x+17,350,11,3,'#c3b58b');
  }
  paint(c,x-50,428,100,4,'#b0a381');
  plaque(c,x,236,name,enabled);
 }

 function stairs(c,x,name,enabled){
  paint(c,x-61,419,122,12,'#213036');
  for(let i=0;i<8;i++){
   const width=117-i*5,y=420-i*12;
   paint(c,x-width/2,y,width,7,'#25393e');
   paint(c,x-width/2,y,width,2,'#adad8f');
  }
  c.strokeStyle='#85938e';c.lineWidth=3;
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(x+side*60,423);c.lineTo(x+side*43,322);c.stroke();
   for(let i=0;i<3;i++)paint(c,x+side*(58-i*7),391-i*28,2,28,'#596c6a');
  }
  plaque(c,x,292,name,enabled);
 }

 function draw(c,g){
  if(!H.active(g)||!P.draw(c,plans[H.section(g)],art,g.camera))return false;
  if(!H.levels[H.section(g)].outdoor)P.floorStrip(c,plans[H.section(g)],art,g.camera,430);
  const links=entrances[H.section(g)]||[];
  const active=new Set(H.portals(g).map(portal=>portal.to));
  c.save();
  for(const link of links){
   const x=(link.x??g.zoneDefinition.end-link.fromEnd)-g.camera;
   if(x< -120||x>1080)continue;
   const display=link.steps?stairs:door;
   display(c,x,link.label,active.has(link.to));
  }
  c.restore();
  return true;
 }

 // Source-registered glass and open bays. Pixel coordinates are authored at
 // each native panel width; mullions, braces, machinery and foreground stay opaque.
 const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const grid=(x,y,w,h)=>[box(x-2,y-2,w+4,h+4)];
 const rounded=(x,y,w,h,r=13)=>[[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]];
 const design={
  bar:{panes:[...grid(631,60,90,198,3,4),...grid(732,60,107,198,3,4),...grid(906,60,211,198,7,4)],exclude:[]},
  storage:{panes:[...grid(402,57,135,70,6,2),...grid(565,57,143,70,6,2),...grid(735,57,140,70,6,2),[[4,94],[103,35],[206,111],[206,390],[4,390]]],exclude:[[47,0,31,209],[135,0,34,209],[0,350,65,65],[135,350,66,65]]},
  receiving:{panes:[...grid(403,34,198,66,8,3),...grid(641,34,103,66,4,3),...grid(765,34,111,66,4,3),...grid(916,34,124,66,5,3),...grid(1081,34,39,66,2,3),[[24,163],[100,115],[100,396],[24,396]],[[187,125],[258,165],[258,396],[187,396]]],exclude:[]},
  warehouse:{panes:[...grid(327,132,83,83,3,3),...grid(436,132,84,83,3,3),...grid(548,132,130,83,5,3),...grid(700,132,113,83,4,3),box(861,207,255,171)],exclude:[[[318,210],[398,128],[412,128],[335,214]],[[702,132],[714,129],[772,208],[760,214]]]},
  shepard:{panes:[...grid(273,25,156,47,7,2),...grid(446,25,151,47,7,2),...grid(630,25,106,47,5,2),...grid(776,25,157,47,7,2),...grid(960,25,146,47,7,2),box(252,95,173,193),box(442,95,155,193),box(626,95,112,118),box(777,98,154,15),box(961,98,144,15)],exclude:[[[257,95],[267,95],[300,120],[290,120]],[[395,95],[420,95],[420,126]],[[444,95],[455,95],[483,118],[472,118]],[[554,95],[578,95],[595,110],[595,122]]]},
  'ship-interior':{panes:[rounded(293,194,124,104),rounded(490,194,175,105),rounded(738,194,132,105)],exclude:[]}
 };
 const authored=Object.fromEntries(Object.entries(design).map(([name,d])=>{const scale=(singlePanelWidths[name]??1120)/1120,project=poly=>poly.map(([x,y])=>[x*scale,y]);return[name,{panes:d.panes.map(project),exclude:d.exclude.map(p=>Array.isArray(p[0])?project(p):[p[0]*scale,p[1],p[2]*scale,p[3]])}];}));
 authored.command={panes:[box(0,65,1500,210)],exclude:[]};
 // Only pixels of the authored exterior image carry the weather overlay. Blue
 // sky/water and bright cloud pixels are retained; dark iron, timber, controls,
 // warm lamps and machinery stay opaque. Source RGB is never modified.
 const stencils=new WeakMap();
 function stencil(image){if(stencils.has(image))return stencils.get(image);const mask=document.createElement('canvas');mask.width=image.naturalWidth;mask.height=image.naturalHeight;const c=mask.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);const pixels=c.getImageData(0,0,mask.width,mask.height);for(let i=0;i<pixels.data.length;i+=4){const r=pixels.data[i],g=pixels.data[i+1],b=pixels.data[i+2],blue=b>82&&b-r>24&&g-r>8&&b>=g*.97,cloud=Math.min(r,g,b)>155&&b>=r*.98&&g>=r*.99;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255;pixels.data[i+3]=blue||cloud?255:0;}c.putImageData(pixels,0,0);stencils.set(image,mask);return mask;}

 function windows(g){
  const plan=plans[H.section(g)],links=entrances[H.section(g)]||[];
  const def=Object.fromEntries(Object.entries(authored).map(([name,d])=>[name,{panes:d.panes,exclude:[...d.exclude]}]));
  // Doors and their mounted placards are authoritative native interaction points.
  for(const tile of plan)if(def[tile.name])for(const q of links){const x=(q.x??g.zoneDefinition.end-q.fromEnd)-tile.x;def[tile.name].exclude.push([x-80,q.steps?280:225,160,210]);}
  const result=P.windows(plan,def);if(!result.panes.length)return null;
  result.stencils=plan.filter(t=>def[t.name]).map(t=>({image:stencil(art[t.name]),x:t.x,y:0,width:t.width,height:540,clipLeft:t.x,clipRight:t.x+t.visibleWidth}));return result;
 }

 function prop(c,name,x,y,width,height){
  const art=objects[name];
  if(!art?.naturalWidth)return false;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(art,x,y,width,height);c.restore();
  return true;
 }

 root.DocksArt={ready,layout:k=>plans[k],draw,windows,prop};
})(globalThis);
