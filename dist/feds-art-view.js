(function(root){
 'use strict';
 const H=root.Feds316,P=root.StagePanels;
 const panelWidth=1440,panelHeight=540,blend=48;
 const rooms={
  field:['field','entry'],
  lobby:['lobby','lobby*'],
  squad:['squad','squad*'],
  interrogation:['interrogation','interrogation*'],
  evidence:['evidence','evidence*'],
  lab:['lab','lab*'],
  armory:['armory','armory*'],
  command:['ops','command']
 };
 const names=[...new Set(Object.values(rooms).flat().map(name=>name.replace('*','')))];
 const widths=Object.fromEntries(names.map(name=>[name,panelWidth]));
 const {art,ready}=P.load('assets/feds-rebuild/',names,{suffix:'-feds',extension:'avif',widths});
 const plans=H.levels.map(({key,start,end})=>{
  if(key==='field')return [{name:'field',x:0,width:1440,visibleWidth:1096,overlap:0},{name:'entry',x:1096,width:1440,visibleWidth:end-1096,overlap:0}];
  const sequence=rooms[key],width=panelWidth;
  return P.solid(P.layout(start,end,i=>({name:sequence[Math.min(i,sequence.length-1)].replace('*','')}),{width,blend,clipCovered:true}));
 });
 // Clip the weather to visible glass between the structural braces and floor-to-ceiling mullions.
 const windowColumns=[[313,64],[382,67],[458,64],[531,62]];
 const commandWindows=windowColumns.flatMap(([x,w])=>[[x,55,w,28],[x,94,w,111]]);
 commandWindows.push([223,149,31,55],[263,121,43,84],[602,122,40,83],[651,174,24,31]);
 const glazing={
  command:commandWindows.map(([x,y,w,h])=>[x*panelWidth/900,y*430/337,w*panelWidth/900,h*430/337])
 };
 const entranceX=1310; // End of the native helicopter-to-lobby approach.

 function draw(c,g){
  if(!H.active(g))return false;const k=g.zone-H.base;
  if(!P.draw(c,plans[k],art,g.camera))return false;
  if(!H.levels[k].outdoor)P.floorStrip(c,plans[k],art,g.camera,430);
  return true;
 }

 function placard(c,x,y,label,w){
  c.fillStyle='#101b24';c.fillRect(x-w/2-2,y-2,w+4,28);
  c.fillStyle='#233647';c.fillRect(x-w/2,y,w,24);
  c.fillStyle='#b9a267';c.fillRect(x-w/2+4,y+4,2,16);
  c.font='bold 10px monospace';c.textAlign='center';c.fillStyle='#eae1c4';c.fillText(label,x,y+16,w-17);
 }

 function doorway(c,q,image){
  const entrance=q.kind==='main-entrance';
  const width=entrance?234*241/337:2*208*212/374,height=entrance?241:212,x=q.x-width/2,y=430-height;
  c.save();
  c.fillStyle='#101c24b5';c.fillRect(x-9,y-6,width+20,height+7);
  c.fillStyle='#4a5151';c.fillRect(x-4,y-4,width+8,height+4);
  if(entrance){
   const plate=art.entry,sx=plate.naturalWidth/panelWidth,sy=plate.naturalHeight/panelHeight;
   c.drawImage(plate,1188*sx,93*sy,234*sx,337*sy,x,y,width,height);
  }else{
   c.drawImage(image,48,9,208,374,x,y,width/2,height);
   c.translate(x+width,0);c.scale(-1,1);
   c.drawImage(image,48,9,208,374,0,y,width/2,height);
  }
  c.restore();
  c.fillStyle='#b4a88a';c.fillRect(x-5,429,width+10,3);
  const labelWidth=Math.min(310,Math.max(width+10,q.name.length*7+18));
  placard(c,q.x,y-33,q.name,labelWidth);
 }

 function architecture(c,g,image){
  const d=H.definition(g);
  const doors=d.key==='field'?[{x:entranceX,kind:'main-entrance',name:'PRIME CITY FIELD OFFICE'}]:H.portals(g,true);
  for(const q of doors){
   if(q.x<g.camera-170||q.x>g.camera+1130)continue;
   if(image?.naturalWidth)doorway(c,q,image);
  }
  if(d.key==='command'){
   const x=d.end-550;
   if(x<g.camera-160||x>g.camera+1120)return;
   const state=g.feds316;
   placard(c,x,117,'COMMAND & OPERATIONS',272);
   c.fillStyle=state.bossDefeated?'#85c6a5':state.bossStarted?'#f39264':'#cfb474';
   c.fillRect(x+123,125,5,6);
  }
 }

 function windows(g){
  const plan=plans[g.zone-H.base]??[],authored={};
  for(const [name,rects]of Object.entries(glazing))authored[name]={panes:rects.map(([x,y,w,h])=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]),exclude:[]};
  // Keep native portal frames and labels opaque even when a portal crosses glass.
  for(const tile of plan){if(!authored[tile.name])continue;authored[tile.name].exclude=H.portals(g,true).flatMap(q=>[[q.x-tile.x-130,182,260,250],[q.x-tile.x-165,145,330,36]]);}
  return {...P.windows(plan,authored),dayTint:.12};
 }

 root.FedsRebuild={ready,draw,architecture,windows,layout:k=>plans[k]};
})(globalThis);
