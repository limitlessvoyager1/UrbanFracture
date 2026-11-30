(function(root){
 'use strict';
 const H=root.Hospital314,P=root.StagePanels;
 const panelWidth=1440,panelHeight=540,blend=48;
 const rooms={
  basement:['diagnostics','laundry','concourse'],
  'lobby-1':['concourse','ward'],
  'lobby-2':['concourse*','vip'],
  'lobby-3':['recovery','concourse'],
  'lobby-4':['concourse','specialist'],
  'lobby-5':['vip','concourse*'],
  helipad:['roof446'],
  vip:['vip','vip*'],
  oncology:['specialist','specialist*'],
  cardiology:['cardio','specialist*'],
  psychiatric:['mental-health','mental-health*'],
  rehabilitation:['recovery*','recovery'],
  surgical:['theatre','theatre*'],
  administrative:['vip*','concourse'],
  er:['ward','ward*'],
  outpatient:['concourse','ward*'],
  cafeteria:['cafeteria','cafeteria*'],
  laboratory:['diagnostics','diagnostics*'],
  radiology:['xray','diagnostics*'],
  chemotherapy:['specialist','diagnostics*'],
  pharmacy:['pharmacy','pharmacy*'],
  morgue:['morgue','morgue*'],
  laundry:['laundry','laundry*'],
  'loading-dock':['loading','loading*'],
  skybridge:['skybridge'],
  garage:['garage','garage*']
 };
 const names=[...new Set(Object.values(rooms).flat().map(name=>name.replace('*','')))];
 const widths=Object.fromEntries(names.map(name=>[name,name==='roof446'?2400:panelWidth]));
 const {art,ready}=P.load('assets/hospital-rebuild/',names,{suffix:'-hospital',extension:'avif',widths});
 const plans=H.levels.map(({key,start,end})=>{
  const names=rooms[key],width=key==='helipad'?2400:panelWidth;
  return P.solid(P.layout(start,end,i=>({name:names[Math.min(i,names.length-1)].replace('*','')}),
    {width,blend,clipCovered:true}));
 });
 // Glass coordinates trace the native skybridge image, keeping rain off the structural braces.
 const bridgePanes=[
  [[52,96],[57,96],[91,146],[52,146]],
  [[86,96],[159,96],[159,146],[121,146]],
  [[52,154],[96,154],[159,251],[159,270],[52,270]],
  [[126,154],[159,154],[159,207]],
  [[166,154],[252,154],[252,269],[183,269],[166,243]],
  [[442,154],[534,154],[534,183],[475,269],[442,269]],
  [[509,269],[534,230],[534,269]],
  [[543,96],[596,96],[561,146],[543,146]],
  [[614,119],[614,146],[596,146]],
  [[590,154],[614,154],[614,269],[543,269],[543,215]],
  [[731,154],[825,154],[825,200],[777,269],[731,269]],
  [[808,269],[825,243],[825,269]],
  [[833,96],[878,96],[843,146],[833,146]],
  [[882,154],[900,154],[900,269],[833,269],[833,231]]
 ];
 const square=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 for(const [x,w] of [[166,86],[260,55],[344,90],[442,92],[642,82],[731,94]]){
  bridgePanes.push(square(x,96,w,50));
 }
 for(const [x,w] of [[260,55],[344,90],[642,82]]){
  bridgePanes.push(square(x,154,w,115));
 }
 function bridgeGlass(points){
  const scaled=points.map(([x,y])=>[x*panelWidth/900,y*430/363]);
  const x=Math.min(...scaled.map(p=>p[0])),y=Math.min(...scaled.map(p=>p[1]));
  const w=Math.max(...scaled.map(p=>p[0]))-x,h=Math.max(...scaled.map(p=>p[1]))-y;
  return [x,y,w,h,scaled.map(p=>[p[0]-x,p[1]-y])];
 }
 const panes={
  ward:[[0,87,116,201]],
  cafeteria:[[0,168,313,127],[395,168,344,127]],
  skybridge:bridgePanes.map(bridgeGlass)
 };

 function draw(c,g){
  if(!H.active(g))return false;const k=H.section(g),plan=plans[k];if(H.levels[k].outdoor){c.save();c.fillStyle='#8999a7';c.fillRect(0,0,960,540);c.restore();}const ok=P.draw(c,plan,art,g.camera);
  if(ok&&!H.levels[k].outdoor)P.floorStrip(c,plan,art,g.camera,430);return ok;
 }

 function plaque(c,label,x,y,width){
  c.fillStyle='#182a33';c.fillRect(x-width/2-2,y-2,width+4,27);
  c.fillStyle='#2a5060';c.fillRect(x-width/2,y,width,23);
  c.fillStyle='#edc895';c.fillRect(x-width/2+3,y+4,3,15);
  c.font='bold 11px monospace';c.textAlign='center';c.fillStyle='#f0f4e9';
  c.fillText(label,x,y+15,width-17);
 }

 function door(c,x,kind,label,image){
  if(!image?.naturalWidth)return false;
  const roof=kind==='roof-access';
  const elevator=kind==='elevator';
  const pair=roof||kind==='wing'||kind==='bridge'||kind==='mission-exit315';
  const height=roof?217:214;
  const width=pair?170:elevator?148:121,y=430-height,left=x-width/2;
  c.save();
  const casing=c.createLinearGradient(left-7,0,left+4,0);
  casing.addColorStop(0,'#384649');casing.addColorStop(1,'#203034');
  c.fillStyle='#111f27a0';c.fillRect(left-10,y-8,width+22,height+8);
  c.fillStyle=casing;c.fillRect(left-5,y-5,width+10,height+5);
  if(pair){
   c.drawImage(image,49,8,205,376,left,y,width/2,height);
   c.save();c.translate(x+width/2,0);c.scale(-1,1);
   c.drawImage(image,49,8,205,376,0,y,width/2,height);c.restore();
   c.fillStyle='#263338';c.fillRect(x-2,y+2,4,height-3);
  }else if(elevator)c.drawImage(image,319,8,247,376,left,y,width,height);
  else c.drawImage(image,49,8,205,376,left,y,width,height);
  c.fillStyle='#b4b7a7';c.fillRect(left-6,429,width+12,3);
  const plaqueWidth=Math.min(318,Math.max(width+12,label.length*7+20));
  plaque(c,label,x,y-33,plaqueWidth);
  c.restore();
  return true;
 }

 function architecture(c,g,door){
  for(const q of H.portals(g,true)){
   if(q.kind==='mission-exit315'||q.x<g.camera-195||q.x>g.camera+1155)continue;
   door(c,q.x,q.kind,q.name);
  }
  const d=H.definition(g);
  if(d.kind==='roof'||d.kind==='hub')return;
  const x=d.end/2;
  if(x>=g.camera-175&&x<=g.camera+1135)plaque(c,d.title,x,105,Math.max(235,d.title.length*8));
 }

 // Project authored glass into actual solid tile ownership. Partial panes survive joins.
 const bridgeExclusions447=[
 [38,118,48,286],[612,118,45,286],[1181,118,51,286],
 [301,132,14,265],[489,132,15,265],[829,132,17,265],[1031,132,14,265],[1390,132,17,265],[1592,132,17,265],
 [[81,136],[130,136],[351,402],[307,402]],
 [[1131,136],[1171,136],[948,402],[905,402]],
 [[1706,136],[1743,136],[1540,402],[1495,402]]
 ].map(r=>Array.isArray(r[0])?r.map(([x,y])=>[x/1.2,y/1.2]):r.map(v=>v/1.2));
 // Coordinates from the actual1728x648 rebuilt source, not the older900x363 atlas.
 panes.skybridge=[[0,136/1.2,1440,72/1.2],[0,224/1.2,1440,166/1.2]];
 const glazing=Object.fromEntries(Object.entries(panes).map(([name,rows])=>[name,{panes:rows.map(([x,y,w,h,outline])=>outline?outline.map(([u,v])=>[x+u,y+v]):[[x,y],[x+w,y],[x+w,y+h],[x,y+h]])}]));
 function windows(g){
  if(!H.active(g))return null;
  const tiles=plans[H.section(g)],doors=H.portals(g,true).flatMap(q=>{
   const roof=q.kind==='roof-access',pair=roof||q.kind==='wing'||q.kind==='bridge'||q.kind==='mission-exit315',width=pair?170:q.kind==='elevator'?148:121;
   const label=Math.min(318,Math.max(width+12,q.name.length*7+20));
   return [[q.x-width/2-12,206,width+24,226],[q.x-label/2-4,180,label+8,31]];
  });
  const d=H.definition(g);if(d.kind!=='roof'&&d.kind!=='hub'){const width=Math.max(235,d.title.length*8);doors.push([d.end/2-width/2-3,102,width+6,29]);}
  const plan=tiles.map((t,i)=>({...t,name:t.name+'#'+i})),authored={};
  for(const [i,t]of tiles.entries())if(glazing[t.name])authored[plan[i].name]={...glazing[t.name],exclude:[...(t.name==='skybridge'?bridgeExclusions447:[]),...doors.map(([x,y,w,h])=>[x-t.x,y,w,h])]};
  return {...P.windows(plan,authored),dayTint:.14};
 }

 root.HospitalRebuild={ready,draw,door,architecture,windows,layout:k=>plans[k]};
})(globalThis);
