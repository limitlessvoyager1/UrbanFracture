
(function(root){const N=root.NeonCombat,U=root.NeonUptown,draw=U.drawWorld,atlas=new Image();const ready=new Promise(resolve=>{atlas.onload=()=>resolve(true);atlas.onerror=()=>resolve(false);});atlas.src='assets/woods139.webp';U.ready=Promise.all([U.ready,ready]);
function label(c,t,x,y,color='#c6ffdf',size=14){if(root.NeonRoute167?.defer(c,t,x,y,size))return;c.save();c.font='bold '+size+'px monospace';c.textAlign='center';c.strokeStyle='#0a131e';c.lineWidth=4;c.strokeText(t,x,y);c.fillStyle=color;c.fillText(t,x,y);c.restore();}
function polygon(c,points,fill){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function wall(c,g,right,open){const z=g.zoneDefinition,edge=(right?z.end:z.start)-g.camera,sgn=right?-1:1,outer=edge+sgn*4,inner=edge+sgn*195;if(edge< -130||edge>1090)return;
 c.save();

 polygon(c,[[outer,68],[edge+sgn*80,68],[inner,540],[outer,540]],right?'#443426':'#4b3928');
 c.save();c.beginPath();c.moveTo(outer,68);c.lineTo(edge+sgn*80,68);c.lineTo(inner,540);c.lineTo(outer,540);c.closePath();c.clip();for(let k=0;k<75;k++){const y=75+k*7;c.strokeStyle=k%3?'#70533b44':'#241b1577';c.lineWidth=1;c.beginPath();c.moveTo(edge+sgn*12,y);c.bezierCurveTo(edge+sgn*120,y+Math.sin(k)*3,edge+sgn*80,y-2,edge+sgn*395,y+1);c.stroke();}c.restore();c.strokeStyle='#241b15';c.lineWidth=2;for(let k=0;k<17;k++){const y=68+k*29;c.beginPath();c.moveTo(outer,y);c.lineTo(edge+sgn*(80+(y-68)/472*115),y);c.stroke();}
 c.strokeStyle='#9a7850';c.lineWidth=7;c.beginPath();c.moveTo(edge+sgn*80,68);c.lineTo(inner,540);c.stroke();
 const x1=edge+sgn*18,x2=edge+sgn*140,top1=304,top2=339,base1=500,base2=514;
 polygon(c,[[x1,top1],[x2,top2],[x2,base2],[x1,base1]],'#100f0c');
 c.save();c.beginPath();c.moveTo(x1,top1);c.lineTo(x2,top2);c.lineTo(x2,base2);c.lineTo(x1,base1);c.closePath();c.clip();
 if(open&&atlas.complete&&atlas.naturalWidth){const ph=atlas.naturalHeight/4,row=right?3:2;c.drawImage(atlas,atlas.naturalWidth*.30,row*ph+ph*.2,atlas.naturalWidth*.30,ph*.8,Math.min(x1,x2),top1,Math.abs(x2-x1),base2-top1);}else{c.fillStyle='#5f4930';c.fillRect(Math.min(x1,x2),top1,Math.abs(x2-x1),base2-top1);c.strokeStyle='#30261b';for(let x=Math.min(x1,x2);x<Math.max(x1,x2);x+=11){c.beginPath();c.moveTo(x,top1);c.lineTo(x,base2);c.stroke();}}
 c.restore();c.strokeStyle='#b08a57';c.lineWidth=6;c.beginPath();c.moveTo(x1,base1);c.lineTo(x1,top1);c.lineTo(x2,top2);c.lineTo(x2,base2);c.stroke();polygon(c,[[x1,base1],[x2,base2],[x2-sgn*5,base2+6],[x1-sgn*5,base1+6]],'#c09d69');c.restore();}
function portal(c,g){if(U.rebuilt){
 const phase=U.rebuilt.phase(g),storage=g.zone===5,z=g.zoneDefinition;
 const sealed=['FireTransition','FireFight','Escape','Failed','GameOver','Completed'].includes(phase);
 const open=storage&&g.zoneClear;
 const right=storage?N.Lab149.door(g).x:N.Lab149.exit(g).x;
 if(!U.rebuilt.doors455){U.rebuilt.door(c,g,z.start+164,storage||!sealed);U.rebuilt.door(c,g,right,open);}
}else{wall(c,g,false,g.zone===6);wall(c,g,true,g.zone===5&&g.zoneClear);}if(g.zone===5&&g.zoneClear){const d=N.Lab149.door(g);label(c,'GO → WORKROOM',Math.max(140,Math.min(810,d.x-g.camera-110)),290);}}
const fireAtlas=new Image(),fireReady=new Promise(r=>{fireAtlas.onload=()=>r(true);fireAtlas.onerror=()=>r(false);});fireAtlas.src='assets/lab-fire167.webp';U.ready=Promise.all([U.ready,fireReady]);
function flame(c,x,y,h,t,reduced){if(!fireAtlas.complete||!fireAtlas.naturalWidth)return;const fw=fireAtlas.naturalWidth/6,frame=reduced?2:Math.floor(t*10+x*.035)%6,w=h*.62;c.save();c.globalAlpha*=.88;c.drawImage(fireAtlas,frame*fw,0,fw,fireAtlas.naturalHeight,x-w/2,y-h,w,h);c.restore();}
// Surface damage follows simulation fire age. Drawing never changes encounter state.
function damage456(c,g,q){const age=Math.max(0,g.time-(q.fireAt??g.time)),b=N.Lab149.safe(g),u=Math.min(1,age/30);c.save();
 for(let i=0;i<22;i++){const x=g.zoneDefinition.start-g.camera+55+i*47,arrival=i%4*1.3,p=Math.max(0,Math.min(1,(age-arrival)/22));if(!p)continue;const y=100+(i*71)%310,r=24+p*(27+i%3*12),shade=c.createRadialGradient(x,y,2,x,y,r);shade.addColorStop(0,'rgba(12,8,5,'+(p*.74)+')');shade.addColorStop(.65,'rgba(39,20,9,'+(p*.42)+')');shade.addColorStop(1,'rgba(30,12,5,0)');c.fillStyle=shade;c.fillRect(x-r,y-r,r*2,r*2);}
 // Scorch only already engulfed floor; keep the shrinking playable lane legible.
 c.beginPath();c.rect(0,432,Math.max(0,b.left-g.camera),108);c.rect(b.right-g.camera,432,960,108);c.clip();
 c.fillStyle='rgba(17,10,7,'+(u*.68)+')';c.fillRect(0,432,960,108);
 c.strokeStyle='rgba(241,92,21,'+(u*.65)+')';c.lineWidth=.7;for(let i=0;i<48;i++){const x=(i*83)%960,y=437+(i*17)%95;c.beginPath();c.moveTo(x,y);c.lineTo(x+7,y+2);c.lineTo(x+12,y-1);c.stroke();}c.restore();}
function fire(c,g,reduced){const q=g.lab149;if(!q||q.fireAt==null&&!['FireTransition','FireFight','Escape','Failed','GameOver','GameOver'].includes(q.phase))return;const age=q.fireAt==null?4:Math.max(0,g.time-q.fireAt),strength=Math.min(1,.2+age*.18),t=g.time,b=N.Lab149.safe(g),progress=Math.min(1,(N.Lab149.config.seconds-q.remaining)/N.Lab149.config.seconds),collapse=['Failed','GameOver'].includes(q.phase)?Math.min(1,q.t/1.3):0;c.save();c.fillStyle='rgba(231,83,20,'+(.10*strength+collapse*.25)+')';c.fillRect(0,68,960,472);
 damage456(c,g,q);
 const intro=['ArsonThrow','ArsonExit'].includes(q.phase);
 if(intro){for(const f of q.arsonFlasks||[])if(f.landed){const x=f.toX-g.camera;flame(c,x,f.toY,35+Math.min(100,age*18),t+x,reduced);}}
 else{
 c.save();c.beginPath();c.rect(0,68,Math.max(0,b.left-g.camera),472);c.rect(b.right-g.camera,68,960,472);c.rect(0,68,960,b.top-68);c.rect(0,b.bottom,960,540-b.bottom);c.clip();

 for(let k=0;k<29;k++){const hsh=((k*97)%137)/137,x=32+k*33+Math.sin(k*13)*15,world=g.camera+x,hot=world<b.left||world>b.right,base=hot?530:Math.min(432,b.top-4);flame(c,x,base,(hot?110:80)+(k%5)*13+collapse*100,t+k*.37,reduced);}

 if(q.phase!=='Escape')for(let k=0;k<24;k++)flame(c,k*43+Math.sin(k*9)*11,568,105+(k%4)*12+progress*16,t+k*.33,reduced);
 c.restore();}
 for(let k=0;k<5;k++){const x=80+k*210,glow=c.createRadialGradient(x,390,1,x,390,170);glow.addColorStop(0,'rgba(255,147,38,.20)');glow.addColorStop(1,'rgba(255,80,8,0)');c.fillStyle=glow;c.fillRect(x-170,220,340,320);}
 c.globalAlpha=1;for(let k=0;k<18;k++){const clock=reduced?0:g.time,x=((k*173+clock*9)%1200)-100,y=78+(k%4)*31,r=70+(k%3)*19,smoke=c.createRadialGradient(x,y,4,x,y,r);smoke.addColorStop(0,'rgba(27,29,32,'+(.09+progress*.07+collapse*.15)+')');smoke.addColorStop(1,'rgba(27,29,32,0)');c.fillStyle=smoke;c.fillRect(x-r,y-r,r*2,r*2);}c.globalAlpha=.75;c.fillStyle='#ffb24e';if(!reduced)for(let k=0;k<40;k++){const x=(k*173%1010),y=500-((g.time*40+k*47)%390);c.fillRect(x,y,k%3?1:2,2);}c.restore();if(q.phase==='Escape')label(c,'ENEMIES CLEARED · ESCAPING ↓',480,105,'#ffd28c',16);if(['Failed','GameOver'].includes(q.phase))label(c,'CABIN OVERRUN!',480,210,'#ffbd89',25);
 if(g.labDebug168){c.save();c.strokeStyle='#6effa2';c.lineWidth=2;c.strokeRect(b.left-g.camera,b.top,b.right-b.left,b.bottom-b.top);c.restore();}}
function foreground(c,g,reduced){if(!g.uptown||g.zone!==6||g.lab149?.phase!=='FireFight')return;const b=N.Lab149.safe(g);c.save();for(const a of [g.player,...g.enemies])if(a.burn168>g.time&&a.hp>0)flame(c,a.x-g.camera,a.y+2,32,g.time,false);c.globalAlpha=.5;c.beginPath();c.rect(0,b.bottom,960,540-b.bottom);c.clip();for(let k=0;k<24;k++)flame(c,k*43+Math.sin(k*17)*10,570,110+(k*31)%37,g.time+k,reduced);c.restore();}
function arsonView(c,g){const q=g.lab149,e=q?.arson;if(!e)return;if(!e.exited){c.save();const wallX=g.zoneDefinition.start-g.camera;c.beginPath();c.rect(wallX+183,68,915,472);c.clip();c.translate(e.x-g.camera,e.y);c.scale(e.dir*1.46515635,1.46515635);root.PolishedSprites?.draw(c,e,g.time,1.46515635);c.restore();}
 for(const f of q.arsonFlasks||[]){if(f.landed)continue;const u=Math.min(1,f.t/f.total),x=f.fromX+(f.toX-f.fromX)*u-g.camera,y=f.fromY+(f.toY-f.fromY)*u-((1-u)*105+Math.sin(u*Math.PI)*135);c.save();c.translate(x,y);c.rotate(u*4);c.fillStyle='#ffbd5a';c.strokeStyle='#e1f3f4';c.lineWidth=1.5;c.beginPath();c.moveTo(-3,-8);c.lineTo(3,-8);c.lineTo(3,-3);c.lineTo(8,5);c.lineTo(-8,5);c.closePath();c.fill();c.stroke();c.restore();}
 if(['ArsonEntry','ArsonThrow','ArsonExit'].includes(q.phase))label(c,q.phase==='ArsonExit'?'THE WORKER IS FLEEING!':'THE WORKER IS IGNITING THE LAB!',480,104,'#ffe2aa',15);}
U.drawWorld=function(c,g,reduced){draw(c,g,reduced);if(g.uptown&&[5,6].includes(g.zone)){portal(c,g);fire(c,g,reduced);arsonView(c,g);const q=g.lab149;if(q?.phase==='FireTransition'){c.save();c.fillStyle='#180c08';c.globalAlpha=Math.sin(Math.min(1,q.t/N.Lab149.config.transition)*Math.PI)*.7;c.fillRect(0,68,960,472);c.restore();label(c,'THE LAB IS ON FIRE!',480,110,'#ffb182',19);}}};
function hud(c,g){if(!g.uptown||g.zone!==6||!g.lab149)return;const q=g.lab149;if(!['FireFight','Escape','Failed','GameOver'].includes(q.phase))return;c.save();c.fillStyle='#110c11f5';c.fillRect(564,73,112,45);c.textAlign='center';c.fillStyle='#ffc3a7';c.font='bold 9px monospace';c.fillText(q.phase==='Escape'?'ENEMIES CLEARED':'CABIN FIRE',620,85);c.fillStyle='#ff5656';c.font='bold 27px monospace';const sec=Math.max(0,Math.ceil(q.remaining-1e-7)),txt=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');c.fillText(txt,620,111);c.restore();}
root.NeonLabView149={ready:Promise.all([ready,fireReady]),hud,fire,arsonView,fireAtlas,portal,wall,foreground};
})(window);
