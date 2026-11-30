(function(root){
 'use strict';
 const M=root.MtValor,images=new Map();
 function plate(key){
  if(!images.has(key)){
   const img=new Image();
   img.src='assets/mt-valor/'+key+'.avif';
   images.set(key,img);
  }
  return images.get(key);
 }
 function background(c,g,d){
  const img=plate(d.key);
  c.fillStyle=d.outdoor?'#535954':'#454541';
  c.fillRect(0,0,960,540);
  if(!img.naturalWidth)return;
  // The cave is part of these plates, so the art and its trigger scroll at the same rate.
  const width=d.cave?d.end:Math.max(960,540*img.naturalWidth/img.naturalHeight);
  const x=d.cave?g.camera:(width-960)*g.camera/(d.end-960);
  c.imageSmoothingEnabled=true;
  c.drawImage(img,-x,0,width,540);
 }
 function caption(c,words,x,y,color){
  c.font='bold 11px system-ui, sans-serif';c.textAlign='center';
  const width=c.measureText(words).width+20;
  c.fillStyle='#1b2521ed';c.fillRect(x-width/2,y-14,width,22);
  c.strokeStyle='#8b9276';c.strokeRect(x-width/2,y-14,width,22);
  c.fillStyle=color;c.fillText(words,x,y+1);
 }
 function trailRamp(c,g,d,q){
  const x=q.x-g.camera,y=483,dir=q.dir,grade=q.grade;
  c.save();c.translate(x,y);
  const gravel=c.createLinearGradient(0,-62,0,13);
  gravel.addColorStop(0,'#8c8875');gravel.addColorStop(1,'#514d40');
  c.fillStyle=gravel;
  c.strokeStyle='#a09a81';c.lineWidth=1.5;
  c.beginPath();
  c.moveTo(dir*22,12);c.lineTo(-dir*16,-2);
  c.lineTo(-dir*100,-grade*55-4);c.lineTo(-dir*114,-grade*55+7);
  c.lineTo(-dir*9,18);c.closePath();c.fill();c.stroke();
  for(let i=1;i<7;i++){
   const u=i/7;
   c.fillStyle=i%2?'#7f7965':'#aaa08a';
   c.fillRect(-dir*94*u,-grade*50*u+(i%3)*4,4+(i%3),2);
  }
  c.restore();
 }
 function marker(c,g,d,q){
  const x=q.x-g.camera;
  if(x<-140||x>1100)return;
  if(q.grade)trailRamp(c,g,d,q);
  const y=q.grade?388:q.to==='laboratory'?278:q.signY??296;
  if(q.grade){
   c.fillStyle='#494334';c.fillRect(x-2,y+8,4,48);
  }
  const arrow=q.grade>0?(q.dir>0?'↖':'↗'):q.grade<0?(q.dir>0?'↙':'↘'):
   q.dir===0?'↑':q.dir>0?'→':'←';
  caption(c,q.open?q.label+' '+arrow:q.label+' · clear patrol',x,y,q.open?'#eae1b6':'#e5a68b');
 }
 function cache(c,g,d){
  if(!d.cache)return;
  const x=M.cacheX-g.camera,y=429,opened=g.mtValor.rooms[d.key].searched;
  c.fillStyle='#292821';c.fillRect(x-35,y-27,70,28);
  c.fillStyle='#726344';c.fillRect(x-32,y-25,64,23);
  c.fillStyle='#a69762';c.fillRect(x-33,y-24,66,3);c.fillRect(x-32,y-6,64,3);
  c.fillStyle='#222522';c.fillRect(x-4,y-19,8,9);
  if(opened){
   c.fillStyle='#5b5339';c.fillRect(x-32,y-32,64,5);
  }else caption(c,'Search cache ↑',x,y-54,'#eedca3');
 }
 function flags(c,g,d){
  if(!d.outdoor||d.key==='foothills')return;
  const w=g.environment156?.effective();
  const speed=-Math.sin((w?.windDegrees??90)*Math.PI/180)*(w?.windMph??w?.windSpeedTarget??0);
  const run=Math.max(-26,Math.min(26,speed*2.2)),t=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:g.time;
  for(const x0 of [d.end*.34,d.end*.69]){
   const x=x0-g.camera,y=381;
   c.fillStyle='#777264';c.fillRect(x-1,y,3,48);
   c.fillStyle='#aa6547';c.beginPath();c.moveTo(x,y+2);
   c.lineTo(x+run,y+7+3*Math.sin(t*5+x0));c.lineTo(x+run*.76,y+18);c.lineTo(x,y+13);
   c.closePath();c.fill();
  }
 }
 function scene(c,g){
  if(!M.active(g))return false;
  const d=M.level(g);
  c.save();
  background(c,g,d);
  if(d.outdoor){const e=g.environment156?.effective(),night=root.UrbanEnvironmentView156?.lighting(e??{hour:12,cloud:0}).night??0;if(night>0){c.fillStyle='rgba(5,13,24,'+(night*.40)+')';c.fillRect(0,0,960,540);}}
  flags(c,g,d);
  for(const q of M.doors(g))marker(c,g,d,q);
  cache(c,g,d);
  c.restore();
  return true;
 }
 root.MtValorView={scene};
})(globalThis);
