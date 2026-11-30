(function(root){
 'use strict';
 const U=root.NeonUptown,N=root.NeonCombat;
 const civilianSoles=[434,424,429];
 const panels=[
  ['promenade','promenade-green','promenade','promenade-green'],
  ['mall','mall-market'],
  ['park','park-pavilion','park'],
  ['woods','woods-creek'],
  ['deep','deep-lab'],
  ['storage'],
  ['workroom'],
  ['riverfront','riverfront','riverfront-dock']
 ];
 const P=root.StagePanels;
 const {art,ready}=P.load('assets/uptown-rebuild/',[...new Set(panels.flat())]);
 const doorImage456=new Image(),doorReady456=new Promise(r=>{doorImage456.onload=()=>r(true);doorImage456.onerror=()=>r(false);});doorImage456.src='assets/lab456/doors.webp';
 U.ready=Promise.all([U.ready,ready,doorReady456]);

 function layout(zone){
  const {start,end}=U.zones[zone], options=panels[zone];
  if(zone===5||zone===6)return Array.from({length:Math.ceil((end-start)/1120)},(_,i)=>({name:options[0],x:start+i*1120,width:1120,visibleWidth:Math.min(1120,end-start-i*1120),overlap:0,mirror:!!(i%2)}));
  return P.solid(P.layout(start,end,(i,count)=>{
   const last=i===count-1;
   const name=zone===7?(last?'riverfront-dock':'riverfront'):
    zone===4?'deep':options[i%options.length];
   return {name};
  }));
 }
 const layouts=panels.map((_,zone)=>layout(zone));

 function phase(g){
  if(g.uptownEnd)return 'complete';
  if(g.zone===7)return g.sterling152?.phase||'Approach';
  if(g.zone===5||g.zone===6)return g.lab149?.phase||'combat';
  return g.zoneClear?'clear':'combat';
 }
 function door(c,g,worldX,open){if(!doorImage456.naturalWidth)return;const x=worldX-87.5-g.camera,y=68;if(x+175<0||x>960)return;c.save();c.imageSmoothingEnabled=true;c.drawImage(doorImage456,open?350:0,0,350,728,x,y,175,364);if(open){const target=art[g.zone===5?'workroom':'storage'];c.drawImage(target,target.naturalWidth*.32,target.naturalHeight*.30,target.naturalWidth*.08,target.naturalHeight*.36,x+39,y+125,103,226);}const pane=art.workroom;c.drawImage(pane,164*pane.naturalWidth/1120,125*pane.naturalHeight/540,130*pane.naturalWidth/1120,142*pane.naturalHeight/540,worldX-g.camera-30,111,60,66);c.fillStyle=open?'#91edbb':'#ec5944';c.fillRect(x+79,y+117,18,3);c.restore();}
 function labDoorState456(g){const storage=g.zone===5,sealed=['FireTransition','FireFight','Escape','Failed','GameOver','Completed'].includes(phaseFor455(g));return{left:storage||!sealed,right:storage&&!!g.zoneClear};}
 function labDoors455(c,g){const z=g.zoneDefinition,s=labDoorState456(g);door(c,g,z.start+164,s.left);door(c,g,g.zone===5?N.Lab149.door(g).x:N.Lab149.exit(g).x,s.right);}
 const phaseFor455=g=>phase(g);

 // Only the authored water apertures admit traffic. Solid facade, shore,
 // vegetation and rail geometry remains in front of moving boats.
 const waterTiles=new Map();let waterSurface,waterView;
 function aperture(tile){
  if(waterTiles.has(tile.name))return waterTiles.get(tile.name);
  const c=document.createElement('canvas');c.width=1120;c.height=540;
  const p=c.getContext('2d');p.fillStyle='white';
  if(tile.name==='riverfront'){
   p.fillRect(300,230,600,128);p.clearRect(300,296,600,8);p.clearRect(300,329,600,9);
   for(const[x,w]of [[331,17],[463,15],[594,17],[785,18],[895,25]])p.clearRect(x,288,w,82);
   for(const[x,y,w,h]of [[300,273,65,85],[367,286,85,72],[650,274,130,84],[805,284,90,74]])p.clearRect(x,y,w,h);
  }else{
   p.fillRect(305,230,365,131);p.clearRect(305,298,365,9);p.clearRect(305,350,365,12);
   for(const x of [354,481,610])p.clearRect(x,283,23,98);p.clearRect(305,274,92,87);
  }
  waterTiles.set(tile.name,c);return c;
 }
 function water(c,g,paint){
  if(!waterSurface){waterSurface=document.createElement('canvas');waterView=document.createElement('canvas');for(const q of [waterSurface,waterView]){q.width=960;q.height=540;q.environmentSprite161=true;}}
  const p=waterSurface.getContext('2d'),m=waterView.getContext('2d');
  p.clearRect(0,0,960,540);m.clearRect(0,0,960,540);paint(p);
  // Rebuild viewport masks every frame: camera movement and live scenery
  // composition cannot leave stale foreground/traffic pixels behind.
  const tiles=layouts[7].filter(t=>t.x+t.width>g.camera&&t.x<g.camera+960);
  for(const t of tiles){m.save();m.beginPath();m.rect(Math.round(t.x-g.camera),0,Math.ceil(t.visibleWidth),540);m.clip();m.drawImage(aperture(t),Math.round(t.x-g.camera),0,t.width,540);m.restore();}
  p.globalCompositeOperation='destination-in';p.drawImage(waterView,0,0);p.globalCompositeOperation='source-over';c.drawImage(waterSurface,0,0);
 }
 function draw(c,g){
  if(!g.uptown||!P.draw(c,layouts[g.zone],art,g.camera))return false;
  if(g.zone===4)approach455(c,g);
  if(g.zone===5||g.zone===6){P.floorStrip(c,layouts[g.zone],art,g.camera,432);labDoors455(c,g);}
  return true;
 }

 // The approved native path is authoritative; paint retained source textures at
 // its treads and final doorway rather than moving the player or transition.
 let cabin455;
 function approach455(c,g){const q=N.WoodsTraversal148.labDoor(g),original=art['deep-lab'];if(!original?.naturalWidth)return;if(!cabin455){cabin455=document.createElement('canvas');cabin455.width=original.naturalWidth;cabin455.height=original.naturalHeight;cabin455.environmentSource156=original.src;cabin455.environmentScenery156=true;const b=cabin455.getContext('2d');b.drawImage(original,0,0);b.globalCompositeOperation='destination-in';const fade=b.createLinearGradient(0,0,56*original.naturalWidth/1120,0);fade.addColorStop(0,'transparent');fade.addColorStop(1,'white');b.fillStyle=fade;b.fillRect(0,0,cabin455.width,cabin455.height);}const im=cabin455;const sx=original.naturalWidth/1120,sy=original.naturalHeight/540,crop=(x,y,w,h,X,Y,W,H)=>c.drawImage(im,x*sx,y*sy,w*sx,h*sy,X-g.camera,Y,W,H),nodes=[[q.x,438],[q.midX,370],[q.targetX,300]];c.save();c.imageSmoothingEnabled=true;
  for(let leg=0;leg<2;leg++){const A=nodes[leg],B=nodes[leg+1],n=Math.ceil((A[1]-B[1])/5);for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,x=A[0]+(B[0]-A[0])*u,X=A[0]+(B[0]-A[0])*v,y=A[1]+(B[1]-A[1])*u;crop(90,418,150,14,x,y,X-x+2,8);}}
  const x=q.targetX-147,y=-130;c.save();c.beginPath();for(const[i,[X,Y]]of [[0,96],[442,96],[442,24],[506,24],[516,97],[560,217],[539,230],[539,427],[0,445]].entries()){if(i)c.lineTo(x+X-g.camera,y+Y);else c.moveTo(x+X-g.camera,y+Y);}c.closePath();c.clip();crop(0,0,560,445,x,y,560,445);c.restore();c.restore();
 }
 const glassRects={storage:[[56,275,46,82]],workroom:[[184,164,86,120],[760,164,88,112]]},glassMasks=new WeakMap();
 function glassMask(im){if(glassMasks.has(im))return glassMasks.get(im);const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);const d=c.getImageData(0,0,cv.width,cv.height);for(let i=0;i<d.data.length;i+=4){const r=d.data[i],g=d.data[i+1],b=d.data[i+2],light=.2126*r+.7152*g+.0722*b,glass=light>30&&(g>r*1.03||b>r*1.05);d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=glass?255:0;}c.putImageData(d,0,0);glassMasks.set(im,cv);return cv;}
 let transomMask456;
 function windows(g){
  if(!g.uptown||![5,6].includes(g.zone))return null;
  const plan=layouts[g.zone],z=g.zoneDefinition,doors=[z.start+164,g.zone===5?N.Lab149.door(g).x:N.Lab149.exit(g).x],def={};
  for(const [i,t]of plan.entries()){
   const panes=(glassRects[t.name]||[]).map(([x,y,w,h])=>{if(t.mirror)x=t.width-x-w;return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];});
   def[t.name+'#'+i]={panes,exclude:doors.map(x=>[x-t.x-90,68,180,364])};
  }
  const w=P.windows(plan.map((t,i)=>({...t,name:t.name+'#'+i})),def);w.dayTint=.16;
  w.stencils=plan.map(t=>({image:glassMask(art[t.name]),x:t.x,y:0,width:t.width,height:540,clipLeft:t.x,clipRight:t.x+t.visibleWidth,mirror:!!t.mirror}));
  // Glazed transoms preserve the cabin's real weather/time view when a portal
  // replaces a former window bay. Source mullions stay opaque in the same mask.
  if(!transomMask456){transomMask456=document.createElement('canvas');transomMask456.width=60;transomMask456.height=66;const im=art.workroom,m=glassMask(im);transomMask456.getContext('2d').drawImage(m,164*m.width/1120,125*m.height/540,130*m.width/1120,142*m.height/540,0,0,60,66);}
  for(const x of doors){w.panes.push([x-30,111,60,66]);w.stencils.push({image:transomMask456,x:x-30,y:111,width:60,height:66,clipLeft:x-30,clipRight:x+30});}
  return w;
 }

 U.rebuilt={ready,layout,draw,door,water,phase,windows,approach455,labDoorState456,doors455:true,civilianSole:zone=>civilianSoles[zone]};
})(globalThis);
