(function(root){
 'use strict';
 const H=root.Industrial317,M=root.IndustrialPlants428,D=root.IndustrialPlants428Data,P=root.StagePanels;
 const width=1440,blend=66;
 const names=[...new Set(Object.values(D.floors).map(f=>f.art))];
 const widths=Object.fromEntries(names.map(name=>[name,width]));
 const {art,ready}=P.load('assets/industrial-plants/',names,{extension:'avif',widths,scenery:false});
 const plans=Object.fromEntries(Object.entries(D.floors).map(([key,floor])=>[
  key,Array.from({length:Math.ceil(floor.width/width)},(_,i)=>({name:floor.art,x:i*width,width,visibleWidth:Math.min(width,floor.width-i*width),overlap:0,mirror:!!(i%2)}))
 ]));
 const safety='#e1af53';
 function label(c,copy,x,y,color='#eedbbc'){
  c.font='bold 11px monospace';c.textAlign='center';c.textBaseline='alphabetic';
  const w=c.measureText(copy).width+18;
  c.fillStyle='#152021';c.fillRect(x-w/2,y-15,w,20);
  c.strokeStyle='#8f8f76';c.strokeRect(x-w/2,y-15,w,20);
  c.fillStyle=color;c.fillText(copy,x,y);
 }
 function fill(c,color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h);
 }
 function path(c,stroke,pts,width=1){
  c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();
  pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 }
 function ellipse(c,x,y,rx,ry,color){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();
 }
 function striped(c,x,y,w,h){
  fill(c,'#252728',x,y,w,h);
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.fillStyle='#bb9047';
  for(let i=-h;i<w+h;i+=22){
   c.beginPath();c.moveTo(x+i,y);c.lineTo(x+i+10,y);
   c.lineTo(x+i+10-h,y+h);c.lineTo(x+i-h,y+h);c.fill();
  }
  c.restore();
 }

 function vat(c,q,steel,t){
  const left=q.x-q.w/2,top=q.y-q.h/2;
  const rim=c.createLinearGradient(0,top,0,top+q.h+14);
  rim.addColorStop(0,'#818174');rim.addColorStop(.25,'#262729');rim.addColorStop(.8,'#777567');rim.addColorStop(1,'#282a2b');
  fill(c,'#191b1b',left-9,top-2,q.w+18,q.h+13);
  fill(c,rim,left-7,top-6,q.w+14,q.h+12);
  fill(c,'#111718',left-2,top-1,q.w+4,q.h+3);
  const surface=c.createLinearGradient(0,top,0,top+q.h);
  surface.addColorStop(0,steel?'#4f1b0e':'#163a23');
  surface.addColorStop(.52,steel?'#e95312':'#3d8a39');
  surface.addColorStop(1,steel?'#f5a839':'#81bc4b');
  fill(c,surface,left,top,q.w,q.h);
  c.save();c.beginPath();c.rect(left,top,q.w,q.h);c.clip();
  for(let i=0;i<13;i++){
   const u=(t*(.36+(i%3)*.08)+i*.373)%1;
   const x=left+(i+.4)*q.w/13+Math.sin(t+i)*10,y=top+(i*11%q.h);
   ellipse(c,x,y,3+15*u,.7+3*u,steel?'rgba(255,233,119,.29)':'rgba(189,255,112,.28)');
  }
  c.restore();
  for(let i=0;i<6;i++){
   const u=(t*.53+i/6)%1,x=left+q.w*(.1+i*.15)+Math.sin(i+t)*9,y=top+8-u*47;
   const glow=c.createRadialGradient(x,y,1,x,y,13+u*19);
   glow.addColorStop(0,steel?'rgba(250,150,76,.15)':'rgba(196,246,121,.14)');glow.addColorStop(1,'transparent');
   ellipse(c,x,y,14+u*19,14+u*19,glow);
  }
  striped(c,left-4,top+q.h+4,q.w+8,6);
  mounted477(c,steel?'MOLTEN STEEL':'OPEN CHEMICAL VAT',q.x,top-18,top-3,steel?'#ffd487':'#d9faaf');
 }

 function spill(c,q,t){
  ellipse(c,q.x,q.y,q.w/2+5,q.h/2+3,'rgba(21,50,26,.87)');
  const sheen=c.createLinearGradient(0,q.y-q.h,0,q.y+q.h);
  sheen.addColorStop(0,'#23723a');sheen.addColorStop(.65,'#89b74f');sheen.addColorStop(1,'#43652d');
  ellipse(c,q.x,q.y,q.w/2,q.h/2,sheen);
  for(let i=0;i<6;i++){
   const u=(t*.61+i*.27)%1;
   ellipse(c,q.x+(i-2.5)*q.w/7,q.y+Math.sin(i)*3,3+u*7,1+u*.7,'rgba(209,248,128,.58)');
  }
 }

 function conveyor(c,q,t){
  const x=q.x-q.w/2,y=q.y-q.h/2;
  c.save();c.beginPath();c.rect(x,y,q.w,q.h);c.clip();
  const steel=c.createLinearGradient(0,y,0,y+q.h);steel.addColorStop(0,'#202b2e');steel.addColorStop(.18,'#586264');steel.addColorStop(.72,'#737875');steel.addColorStop(1,'#303b3c');fill(c,steel,x,y,q.w,q.h);
  const shift=((t*q.speed)%24+24)%24;
  for(let u=-24;u<q.w+24;u+=24){const at=x+u+shift;
   path(c,'#1a2426',[[at,y],[at,y+q.h]],1.5);path(c,'#a7aaa0',[[at+2,y+1],[at+2,y+q.h-1]],.8);
   for(const inset of [4,q.h-4])ellipse(c,at+6,y+inset,1,.7,'#363e3c');
  }
  c.restore();
  // Inset floor transport, not a raised box that the native actors would sink into.
  path(c,'#263130',[[x,y+1],[x+q.w,y+1]],2);path(c,'#a4a797',[[x,y+q.h-1],[x+q.w,y+q.h-1]],1);
 }

 function mounted477(c,copy,x,y,mount,color='#eedbbc'){
  c.font='bold 11px monospace';const w=c.measureText(copy).width+18;for(const dx of [-Math.min(30,w*.25),Math.min(30,w*.25)]){path(c,'#65716a',[[x+dx,y+4],[x+dx,typeof mount==='function'?mount(x+dx):mount]],3);ellipse(c,x+dx,typeof mount==='function'?mount(x+dx):mount,1.5,1.5,'#a7afa1');}
  label(c,copy,x,y,color);for(const dx of [-w/2+5,w/2-5])ellipse(c,x+dx,y-10,1,1,'#a3aa9c');
 }
 function pressGround477(c,g,q){const cycle=M.pressCycle(g,q);if(!cycle.warn&&!cycle.hit)return;c.save();c.globalAlpha=cycle.hit?.20:.08+.06*(.5+.5*Math.sin(g.time*16));fill(c,cycle.hit?'#db663a':'#e5ad54',q.x-q.w/2,q.y-q.h/2,q.w,q.h);c.restore();}
 function press(c,g,q){
  const cycle=M.pressCycle(g,q),image=art['assembly-lower'];if(!image?.naturalWidth)return;
  const base=q.y+q.h/2,top=106,left=q.x-q.w/2,rx=image.naturalWidth/1440,ry=image.naturalHeight/540,ramY=q.y-135+cycle.closure*109;
  const piece=(sx,sy,sw,sh,x,y,w,h)=>c.drawImage(image,sx*rx,sy*ry,sw*rx,sh*ry,x,y,w,h);
  c.save();c.imageSmoothingEnabled=true;
  // Open ceiling-mounted press: no rear panel or floor-standing enclosure.
  const beam=c.createLinearGradient(0,68,0,84);beam.addColorStop(0,'#a0aaa0');beam.addColorStop(.4,'#48574f');beam.addColorStop(1,'#28372f');
  fill(c,beam,left-48,68,q.w+96,16);path(c,'#c1c4b0',[[left-48,69],[left+q.w+48,69]],2);
  for(const px of [left-24,left+q.w+12]){
   fill(c,'#68786a',px-8,62,28,10);fill(c,'#34483c',px,72,12,top-62);
   path(c,'#9fae9a',[[px+2,72],[px+2,top+10]],2);
   for(const dx of [-3,15])ellipse(c,px+dx,66,2,2,'#cbd0bb');
  }
  piece(248,125,232,38,left-28,top,q.w+56,26);
  for(const dx of [-20,20])piece(337,161,45,54,q.x+dx-10,top+25,20,51);
  for(const dx of [-20,20]){
   const piston=c.createLinearGradient(q.x+dx-4,0,q.x+dx+4,0);piston.addColorStop(0,'#354640');piston.addColorStop(.4,'#d7ded3');piston.addColorStop(.7,'#809186');piston.addColorStop(1,'#2e4036');
   fill(c,piston,q.x+dx-4,top+56,8,Math.max(0,ramY-top-56));
  }
  piece(291,213,151,58,left-3,ramY,q.w+6,26);
  piece(286,315,160,22,left-5,base-12,q.w+10,12);
  const lamp=cycle.hit?'#ff7848':cycle.warn?'#efc365':'#6c9e7c';for(const dx of [-15,q.w+15]){ellipse(c,left+dx,top+12,3.8,3.8,'#27332b');ellipse(c,left+dx,top+12,2,2,lamp);}
  c.restore();
 }

 function catwalk(c,g){
  const end=g.zoneDefinition.end;
  fill(c,'#202a2c',0,425,end,10);
  path(c,'#677376',[[0,422],[end,422]],3);
  path(c,'#727977',[[0,388],[end,388]],3);
  path(c,'#484f4e',[[0,407],[end,407]],2);
  for(let x=Math.max(0,Math.floor((g.camera-60)/72)*72);x<Math.min(end,g.camera+1020);x+=72){
   path(c,'#747b76',[[x,388],[x,421]],3);
   path(c,'#2f3836',[[x,422],[x+28,437]],3);
  }
 }

 function door(c,q,from,open){
  const x=q.x,lift=D.lift(from,q.to),riser=q.direction==='up'&&!lift&&D.floors[q.to]?.level==='catwalk';
  const room=D.floors[from];
  if(room?.level==='catwalk'&&!lift){catwalkGate476(c,q,from,open);return;}
  if(lift){freightLift476(c,q,from,open,lift);return;}
  if(room&&room.level!=='catwalk'&&!lift&&!riser){assemblyGate460(c,q,from,open);return;}
  if(!riser)portalHousing456(c,x);
  const doorArt=root.FedsView316?.art.doors,doorFrame=root.Hospital314Materials?.doors.frames.elevator;
  const steel=c.createLinearGradient(x-70,0,x+70,0);
  steel.addColorStop(0,'#252d30');steel.addColorStop(.45,'#606c6d');steel.addColorStop(1,'#263031');
  if(riser){
   // The bottom tread rests at floor430; every rise joins the supported landing.
   fill(c,'#242d2d',x-97,426,132,4);
   for(let i=0;i<11;i++){
    const left=x-90+i*9,y=422-i*8.3;
    fill(c,'#76817f',left,y,14,4);fill(c,'#343b39',left,y+4,13,4);
   }
   fill(c,'#76817f',x+0,338,35,6);
   path(c,'#4a5553',[[x+7,344],[x+7,427],[x+30,427],[x+30,344]],5);
   path(c,'#4a5553',[[x-91,427],[x+7,345]],5);
   path(c,safety,[[x-95,397],[x+5,312],[x+36,312]],3);
   path(c,'#707d79',[[x-95,397],[x-95,427],[x+5,340],[x+5,312]],3);
  }else if(lift&&doorArt&&doorFrame){
   c.drawImage(doorArt,...doorFrame,x-68,252,136,178);
   ellipse(c,x+52,277,3.5,3.5,open?'#95ee9a':'#88413c');
  }else{
   fill(c,'#171e21',x-68,267,136,161);
   fill(c,steel,x-64,271,128,157);
   fill(c,'#282f31',x-54,279,108,144);
   for(let i=0;i<8;i++)fill(c,'#454e4e',x-53,289+i*17,106,3);
   if(lift){
    fill(c,'#10191a',x-1,279,3,144);
    striped(c,x-61,420,122,7);
   }
   ellipse(c,x+58,278,4,4,open?'#95ee9a':'#88413c');
  }
  const destination=D.floors[q.to]?.title.split(' / ')[1].toUpperCase();
  const name=destination??(D.gateTitles[q.to]?'DISTRICT EXIT':'PLANT ENTRANCE');
  mounted477(c,name+(lift?' / LIFT':''),x-(riser?50:0),riser?306:257,riser?(px=>397-(px-(x-95))*.85):271,open?'#d2efb3':'#e8d8b0');
 }

 function portalHousing456(c,x){const image=art['assembly-upper'];if(!image?.naturalWidth)return;const sx=image.naturalWidth/1440,sy=image.naturalHeight/540;c.save();
  // The service door belongs to a structural wall bay from ceiling to floor430,
  // using retained photographic steel at its original logical scale.
  c.beginPath();c.rect(x-82,0,164,430);c.clip();
  for(let at=x-82;at<x+82;at+=14)c.drawImage(image,329*sx,0,14*sx,430*sy,at,0,14,430);
  const shade=c.createLinearGradient(x-82,0,x+82,0);shade.addColorStop(0,'#10191f88');shade.addColorStop(.5,'#10191fbb');shade.addColorStop(1,'#10191f88');fill(c,shade,x-82,0,164,430);
  c.drawImage(image,324*sx,0,14*sx,430*sy,x-82,0,14,430);c.drawImage(image,324*sx,0,14*sx,430*sy,x+68,0,14,430);
  c.drawImage(image,0,42*sy,164*sx,14*sy,x-82,42,164,14);c.restore();
 }

 function assemblyGate460(c,q,from,open){
  const image=art[D.floors[from].art];if(!image?.naturalWidth)return;
  const sx=image.naturalWidth/1440,sy=image.naturalHeight/540,x=q.x,
   lower=D.floors[from].art==='assembly-lower',fence=({
    'assembly-upper':[320,77,53,54],'assembly-lower':[322,66,207,54],
    'chemical-upper':[322,98,447,192],'chemical-lower':[322,98,447,192],
    'smelter-upper':[276,144,736,548],'smelter-lower':[276,144,736,548]
   })[D.floors[from].art],top=fence[0],height=fence[1],post=fence[2],mesh=fence[3],left=x-54;
  c.save();
  // A pedestrian service gate belongs to the photographed safety fence. It
  // does not create a new wall/column in front of the production line.
  if(open){
   c.drawImage(image,54*sx,400*sy,108*sx,height*sy,left,top,108,height);
   const recess=c.createLinearGradient(0,top,0,top+height);recess.addColorStop(0,'#142023d9');recess.addColorStop(1,'#14202330');fill(c,recess,left,top,108,height);
   c.save();c.translate(left,top);c.transform(.28,.1,0,1,0,0);
   c.drawImage(image,mesh*sx,top*sy,108*sx,height*sy,0,0,108,height);c.restore();
  }else c.drawImage(image,mesh*sx,top*sy,108*sx,height*sy,left,top,108,height);
  for(const dx of [left-4,left+104])c.drawImage(image,post*sx,top*sy,9*sx,height*sy,dx,top,9,height);
  path(c,'#b8a559',[[left,top],[left+108,top]],2);
  ellipse(c,x+39,top+height*.48,2.5,2.5,open?'#95c99c':'#a16b54');
  const destination=D.floors[q.to]?.title.split(' / ')[1].toUpperCase();
  mounted477(c,destination??(D.gateTitles[q.to]?'DISTRICT EXIT':'PLANT ENTRANCE'),x,top-5,top+5,open?'#d2efb3':'#e8d8b0');
  c.restore();
 }

 // Existing native lift and catwalk sockets; presentation never changes travel or eligibility.
 function fence476(from){const name=D.floors[from].art;return {name,slot:({'assembly-upper':[54,320,108,77,53],'assembly-lower':[220,322,108,66,207],'chemical-upper':[192,322,108,98,447],'chemical-lower':[334,302,108,68,312],'smelter-upper':[548,276,108,144,736],'smelter-lower':[548,276,108,144,736]})[name]};}
 function catwalkGate476(c,q,from,open){const {name,slot}=fence476(from),im=art[name];if(!im?.naturalWidth)return;const [sx,sy,sw,sh]=slot,x=q.x,rx=im.naturalWidth/1440,ry=im.naturalHeight/540;c.save();
  if(open){fill(c,'#18212588',x-43,390,86,35);c.save();c.translate(x-43,389);c.transform(.24,.12,0,1,0,0);c.drawImage(im,sx*rx,sy*ry,sw*rx,sh*ry,0,0,86,36);c.restore();}
  else c.drawImage(im,sx*rx,sy*ry,sw*rx,sh*ry,x-43,389,86,36);
  path(c,safety,[[x-46,425],[x-46,388],[x+46,388],[x+46,425]],3);
  ellipse(c,x+34,407,2,2,open?'#95c99c':'#a16b54');const text=D.floors[q.to]?.title.split(' / ')[1]?.toUpperCase()??'CATWALK EXIT';mounted477(c,text,x,378,389,open?'#d2efb3':'#e8d8b0');c.restore();
 }
 function freightLift476(c,q,from,open,direction){const {name,slot}=fence476(from),im=art[name];if(!im?.naturalWidth)return;const [sx,sy,sw,sh,post]=slot,x=q.x,rx=im.naturalWidth/1440,ry=im.naturalHeight/540;c.save();
  // Narrow shaft rails attach to the floor and overhead structure without a solid blue tower.
  c.save();c.filter='grayscale(1)';for(const dx of [-78,68])c.drawImage(im,post*rx,0,10*rx,430*ry,x+dx,0,10,430);c.drawImage(im,0,42*ry,164*rx,14*ry,x-78,230,156,17);c.restore();
  fill(c,'#182023',x-67,247,134,182);fill(c,'#444d4c',x-65,248,130,4);fill(c,'#747c70',x-65,427,130,3);
  const opening=open?34:0;for(const side of [-1,1]){c.save();c.beginPath();c.rect(x-62,252,124,172);c.clip();c.filter='grayscale(.65)';const left=x+(side<0?-62-opening:opening);const tileH=sh*62/(sw/2);for(let y=252;y<424;y+=tileH)c.drawImage(im,(sx+(side>0?sw/2:0))*rx,sy*ry,sw/2*rx,sh*ry,left,y,62,tileH);c.restore();path(c,'#6f796d',[[left,252],[left,424],[left+62,424],[left+62,252]],2);}
  ellipse(c,x+58,262,3,3,open?'#95c99c':'#a16b54');striped(c,x-66,420,132,7);const destination=D.floors[q.to]?.title.split(' / ')[1]?.toUpperCase()??'FREIGHT';// The sign is face-mounted to a solid crossmember that joins both shaft rails.
  fill(c,'#35433e',x-78,230,156,20);path(c,'#9ba696',[[x-78,230],[x+78,230],[x+78,250]],2);
  label(c,destination+' / LIFT '+(direction>0?'↑':'↓'),x,245,open?'#d2efb3':'#e8d8b0');for(const dx of [-72,72])for(const y of [234,246])ellipse(c,x+dx,y,2,2,'#b8bfaa');c.restore();
 }

 const stations={
  'chemical-upper':{tanks:[[108,107,31,41],[311,105,32,40],[202,117,17,27]]},
  'chemical-lower':{gauges:[[139,69],[156,69],[170,68],[311,80]]},
  'smelter-upper':{flows:[[216,56,222,106,233,122,29],[330,61,331,68,333,78,17]]},
  'smelter-lower':{flows:[[100,63,107,81,111,106,3.8],[111,105,145,106,190,107,2.8],[298,107,346,111,410,111,3.5]]},
   'assembly-upper':{assembly456:true},
   'assembly-lower':{assembly456:true}
 };
 function bubbling(c,tank,t){
  const [x,surface,r,height]=tank;
  c.save();c.beginPath();c.rect(x-r,surface-height,2*r,height);c.clip();
  const pulse=.5+.5*Math.sin(t*2+x);
  ellipse(c,x,surface-4,r,12,'rgba(125,246,49,'+(.075+pulse*.075)+')');
  for(let i=0;i<18;i++){
   const u=(t*(.4+(i%4)*.085)+i*.161)%1;
   const px=x+(i*29%(2*r-6))-r+3+Math.sin(t*2+i)*2.8,y=surface-u*height;
   const size=.9+2.9*u;
   c.globalAlpha=Math.sin(u*Math.PI)*.65;
   ellipse(c,px,y,size,size*.67,'#9be775');
   ellipse(c,px-.45,y+.45,size*.7,size*.42,'#2b6c43');
   ellipse(c,px-.65,y-.65,.65,.45,'#d5ffb0');
  }
  c.restore();
 }

 function pour(c,flow,t){
  const [x,y,midX,midY,endX,endY,w]=flow;
  const spill=c.createLinearGradient(x,y,endX===x?endX+1:endX,endY);
  spill.addColorStop(0,'#e4571b');spill.addColorStop(.52,'#ffe092');spill.addColorStop(1,'#ff691b');
  c.save();
  c.globalCompositeOperation='screen';
  c.globalAlpha=.28+.08*Math.sin(t*8+x);
  c.strokeStyle=spill;c.lineWidth=w;c.lineCap='round';
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(midX,midY,endX,endY);c.stroke();
  for(let i=0;i<14;i++){
   const u=(t*.97+i*.127)%1,v=1-u,phase=i*1.94;
   const px=v*v*x+2*u*v*midX+u*u*endX+Math.sin(phase)*w*.42;
   const py=v*v*y+2*u*v*midY+u*u*endY;
   const dx=2*(v*(midX-x)+u*(endX-midX)),dy=2*(v*(midY-y)+u*(endY-midY));
   const length=Math.hypot(dx,dy)||1,glint=1.1+(i%3)*.8;
   c.globalAlpha=(.8-.3*u)*(i%4===0?.75:.42);
   path(c,i%4===0?'#fff5b4':'#f78d34',[[px,py],[px+dx*glint/length,py+dy*glint/length]],.3+(i%3)*.27);
  }
  c.globalAlpha=.3+.12*Math.sin(t*11);
  ellipse(c,endX,endY,w*.76+4,2.6,'#ff941d');
  c.restore();
 }

 function linkage(c,[ax,ay],[bx,by],width){
  const span=Math.hypot(bx-ax,by-ay)||1;
  const ux=(bx-ax)/span,uy=(by-ay)/span,nx=-uy,ny=ux;
  const a=width/2,b=a*.69;
  const bevel=c.createLinearGradient(ax+nx*a,ay+ny*a,ax-nx*a,ay-ny*a);
  bevel.addColorStop(0,'#44351e');bevel.addColorStop(.20,'#8f651e');
  bevel.addColorStop(.53,'#bd9137');bevel.addColorStop(.77,'#e6c062');bevel.addColorStop(1,'#67502f');
  c.beginPath();c.moveTo(ax+nx*a,ay+ny*a);c.lineTo(bx+nx*b,by+ny*b);
  c.lineTo(bx-nx*b,by-ny*b);c.lineTo(ax-nx*a,ay-ny*a);c.closePath();
  c.fillStyle=bevel;c.fill();
  c.strokeStyle='#282920';c.lineWidth=.52;c.stroke();
  const inset=.58*a,tip=.55*b;
  path(c,'#d3b56a',[[ax-nx*inset,ay-ny*inset],[bx-nx*tip,by-ny*tip]],.46);
  for(let distance=6;distance<span-4;distance+=5){
   const sx=ax+ux*distance-nx*inset,sy=ay+uy*distance-ny*inset;
   path(c,'#74613d',[[sx,sy],[sx+nx*.45,sy+ny*.45]],.33);
  }
 }

 function robot(c,[x,y,targetX,targetY,side,phase],t){
  const cycle=(t/4.6+phase)%1;
  const reach=Math.min(1,Math.max(0,(cycle-.13)*5),Math.max(0,(.92-cycle)*6));
  const eased=reach*reach*(3-2*reach);
  const px=x+(targetX-x)*(.37+.63*eased),py=y-33+(targetY-y+33)*eased;
  const elbowX=x-side*(9+10*eased),elbowY=y-21-(8*eased)+Math.sin(cycle*6.28)*3;
  const shoulder=[x,y-6],elbow=[elbowX,elbowY],tip=[px,py];
  ellipse(c,x,y+1,7,2.2,'#33352a');
  c.beginPath();c.moveTo(x+.8,y-5);
  c.quadraticCurveTo(elbowX-side*8,elbowY-5,elbowX,elbowY-2);
  c.quadraticCurveTo((elbowX+px)/2,(elbowY+py)/2-5,px+.8,py-1);
  c.strokeStyle='#302f26';c.lineWidth=1.5;c.stroke();
  linkage(c,shoulder,elbow,5.8);linkage(c,elbow,tip,4.6);
  for(const [cx,cy,r] of [[elbowX,elbowY,2.65],[x,y-6,3.5]]){
   const joint=c.createRadialGradient(cx-1,cy-1,.3,cx,cy,r);
   joint.addColorStop(0,'#d7b36c');joint.addColorStop(.45,'#8d754a');joint.addColorStop(1,'#35362f');
   ellipse(c,cx,cy,r,r,joint);
   ellipse(c,cx,cy,1.05,1.05,'#4b4b3e');
   path(c,'#d3bf90',[[cx-.45,cy+.18],[cx+.53,cy-.18]],.36);
  }
  path(c,'#b6b9a7',[[px-side*4,py],[px-side*8,py+.5]],2.1);
  if(cycle>.4&&cycle<.73){
   const glow=(Math.sin(t*36)>.1?.9:.36),weldX=px-side*8;
   c.save();c.globalCompositeOperation='screen';c.globalAlpha=glow;
   ellipse(c,weldX,py,4,3.5,'rgba(110,195,255,.43)');
   ellipse(c,weldX,py,1.35,1.15,'#e2fcff');
   for(let i=0;i<5;i++){
    const u=(t*3.2+i*.23)%1,a=i*.8-t*.4;
    const sx=weldX+Math.cos(a)*u*11,sy=py+Math.sin(a)*u*9;
    c.globalAlpha=(1-u)*glow;
    path(c,'#ffd38b',[[sx,sy],[sx+Math.cos(a)*2,sy+Math.sin(a)*2]],.55);
   }
   c.restore();
  }
 }

 function activeMachinery(c,g,plan,t){
  for(const tile of plan){
   const x=tile.x-g.camera,machine=stations[tile.name];
   if(!machine||x>960||x+tile.visibleWidth<0)continue;
   c.save();c.beginPath();
   c.rect(x+tile.overlap,0,tile.visibleWidth-tile.overlap,430);c.clip();
   c.translate(x+(tile.mirror?tile.width:0),0);c.scale((tile.mirror?-1:1)*tile.width/480,3);
   if(machine.assembly456)assembly456(c,tile,t);
   for(const tank of machine.tanks??[])bubbling(c,tank,t);
   for(const [gx,gy] of machine.gauges??[]){
    const angle=Math.sin(t*.9+gx)*.8-1.3;
    path(c,'#f4e1ae',[[gx,gy],[gx+Math.cos(angle)*3,gy+Math.sin(angle)*3]],.55);
   }
   for(const flow of machine.flows??[])pour(c,flow,t);
   for(const arm of machine.arms??[])robot(c,arm,t);
   c.restore();
  }
 }

 // Animate the photographed machinery itself, behind its original safety fence.
 // Cached source masks avoid a second unrelated robot being painted over the first.
 const robotCache456=new Map();
 function assembly456(c,tile,t){const image=art[tile.name];if(!image?.naturalWidth)return;c.save();c.scale(1/3,1/3);
  const upper=tile.name==='assembly-upper',robots=upper?[
   {box:[397,157,176,163],base:[468,302],patch:574,shape:[[397,201],[417,179],[510,157],[553,163],[574,235],[550,242],[527,200],[463,218],[493,274],[492,320],[414,320],[421,279],[397,225]]},
   {box:[912,157,172,163],base:[1011,302],patch:893,shape:[[912,233],[930,166],[960,157],[1060,181],[1084,202],[1080,232],[1053,277],[1060,320],[983,320],[984,277],[1018,218],[964,200],[936,242]]}
  ]:[
   {box:[576,232,132,88],base:[600,310],patch:713,shape:[[576,320],[576,282],[609,236],[638,232],[706,263],[704,283],[644,266],[623,306],[630,320]]},
   {box:[1155,232,132,88],base:[1257,310],patch:1137,shape:[[1227,320],[1234,306],[1213,266],[1157,283],[1155,263],[1225,232],[1254,236],[1287,282],[1287,320]]}
  ];
  let cached=robotCache456.get(tile.name);if(!cached){cached=[];const sx=image.naturalWidth/1440,sy=image.naturalHeight/540;for(const r of robots){const [bx,by,bw,bh]=r.box,canvas=document.createElement('canvas');canvas.width=bw;canvas.height=bh;const p=canvas.getContext('2d');p.beginPath();r.shape.forEach(([x,y],i)=>i?p.lineTo(x-bx,y-by):p.moveTo(x-bx,y-by));p.closePath();p.clip();p.drawImage(image,bx*sx,by*sy,bw*sx,bh*sy,0,0,bw,bh);cached.push(canvas);}robotCache456.set(tile.name,cached);}
  const sx=image.naturalWidth/1440,sy=image.naturalHeight/540;
  robots.forEach((r,i)=>{const [bx,by,bw,bh]=r.box;c.save();c.beginPath();r.shape.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();c.drawImage(image,r.patch*sx,by*sy,16*sx,bh*sy,bx,by,bw,bh);c.restore();c.save();c.translate(...r.base);c.rotate(Math.sin(t*.85+i*Math.PI)*.035);c.drawImage(cached[i],bx-r.base[0],by-r.base[1]);c.restore();});
  // Source belt surface only: cars, railing, robot bases and walkable lane stay fixed.
  const belts=upper?[[0,272,313,12],[590,272,305,12],[1180,272,260,12]]:[[0,300,560,9],[722,300,424,9],[1298,300,142,9]];
  for(const [x,y,w,h]of belts){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#171f23a8';c.fillRect(x,y,w,h);for(let n=-1;n<w/17+1;n++){const at=x+n*17+(t*27)%17;c.strokeStyle='#a9a79b';c.lineWidth=1.1;c.beginPath();c.moveTo(at,y+1);c.lineTo(at,y+h-1);c.stroke();}c.restore();}
  c.drawImage(image,0,320*sy,image.naturalWidth,77*sy,0,320,1440,77);
  if(t%3.2<.65){for(const [x,y]of upper?[[558,215],[925,215]]:[[694,270],[1172,270]]){const glow=c.createRadialGradient(x,y,0,x,y,17);glow.addColorStop(0,'#e5faffdd');glow.addColorStop(.3,'#84cfff66');glow.addColorStop(1,'#65aaff00');c.fillStyle=glow;c.fillRect(x-17,y-17,34,34);}}
  c.restore();
 }

 function scene(c,g){
  const floor=M.room(g);
  if(!floor)return false;
  const key=H.definition(g).key;
  if(!P.draw(c,plans[key],art,g.camera))return false;
  P.floorStrip(c,plans[key],art,g.camera,430);
  const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const time=reduced?0:g.time,visible=q=>Math.abs(q.x-g.camera-480)<680;
  activeMachinery(c,g,plans[key],time);
  c.save();c.translate(-g.camera,0);
  if(floor.level==='catwalk')catwalk(c,g);
  for(const q of floor.belts??[])if(visible(q))conveyor(c,q,time);
  for(const q of floor.pits??[])if(visible(q))vat(c,q,floor.art.startsWith('smelter'),time);
  for(const q of floor.spills??[])if(visible(q))spill(c,q,time);
  for(const q of floor.presses??[])if(visible(q))pressGround477(c,g,q);
  const exits=H.portals(g),open=new Set(exits.map(q=>q.to));
  for(const q of H.portals(g,true))if(visible(q))door(c,q,key,open.has(q.to));
  c.restore();
  return true;
 }

 function gate(c,g,q){
  if(!D.gateTitles[H.definition(g).key]||!D.floors[q.to])return false;
  door(c,q,H.definition(g).key,true);
  return true;
 }

 function foreground(c,g){} // Machine fronts are depth-sorted with native actors below.
 function layers(g){const floor=M.room(g);if(!floor)return [];const nodes=[];
  // Inset conveyors stay entirely beneath actors; no front strip paints across their soles.
  for(const q of floor.presses??[])nodes.push({isIndustrialLayer477:true,x:q.x,y:q.y+q.h/2-.25,draw(c){c.save();c.translate(-g.camera,0);press(c,g,q);c.restore();}});
  return nodes;
 }

 function ride(c,g){
  const tr=g.transition;
  if(tr?.phase!=='plantLift'||!tr.industrial317)return;
  const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const t=tr.t,u=root.NeonCombat.clamp(t/2.15,0,1),slide=Math.min(t/.3,(2.15-t)/.35,1);
  const wall=c.createLinearGradient(0,0,0,540);
  wall.addColorStop(0,'#141f25');wall.addColorStop(.75,'#445052');wall.addColorStop(1,'#1b2628');
  fill(c,wall,0,0,960,540);
  fill(c,'#101c21',217,48,526,404);
  const shaft=(reduced?0:tr.lift*t*210)%100;
  for(let y=-125;y<575;y+=100){
   fill(c,'#17262d',228,y+shaft,504,22);
   fill(c,'#45515a',228,y+shaft,504,6);
  }
  for(const x of [98,174,766,842]){
   fill(c,'#141d21',x,0,29,540);fill(c,'#686a5d',x+5,0,5,540);
  }
  const cabin=c.createLinearGradient(247,0,717,0);
  cabin.addColorStop(0,'#283236');cabin.addColorStop(.5,'#7d7e69');cabin.addColorStop(1,'#283236');
  fill(c,cabin,252,87,456,337);
  fill(c,'#151e22',280,111,400,275);
  fill(c,'#394449',300,128,360,239);
  for(let i=0;i<11;i++)fill(c,'#505b5c',320+i*30,131,3,230);
  const shutter=74+slide*91;
  fill(c,'#27353b',299,128,shutter,240);fill(c,'#27353b',661-shutter,128,shutter,240);
  striped(c,279,370,402,15);
  ellipse(c,271,101,4,4,'#f7bf68');ellipse(c,690,101,4,4,'#f7bf68');
  label(c,tr.lift>0?'FREIGHT LIFT · ASCENDING':'FREIGHT LIFT · DESCENDING',480,449,'#ffe09b');
  fill(c,'#1d282b',360,472,240,6);fill(c,'#d3a960',360,472,240*u,6);
 }

 root.IndustrialPlantsView428={ready,scene,gate,foreground,layers,ride,portalHousing456,layout:key=>plans[key]};
})(globalThis);
