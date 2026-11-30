/* Registered plates plus native-scale military fixtures and wayfinding. */
(function(root){
 'use strict';
 const B=root.SyndicateBase;
 const plates={};
 function plate(key){
  if(!plates[key]){const im=plates[key]=new Image();im.src=key.endsWith('.webp')?'assets/'+key:'assets/syndicate-base/'+key+'.avif';}
  return plates[key];
 }
 function ground(c,g,d){
  const alias=g.syndicateBase.safeCity&&B.headquarters[d.key]?.previewArt;
  const img=plate(alias||d.art);
  const gradient=c.createLinearGradient(0,0,0,540);
  gradient.addColorStop(0,'#303332');
  gradient.addColorStop(.79,'#202623');
  gradient.addColorStop(.80,'#656353');
  gradient.addColorStop(1,'#41413a');
  c.fillStyle=gradient;
  c.fillRect(0,0,960,540);
  if(!img.naturalWidth)return;
  const zoom=d.key==='mezzanine'?1.24:1;
  const h=540*zoom,w=Math.max(960,img.naturalWidth/img.naturalHeight*h);
  const offset=(w-960)*Math.max(0,Math.min(1,g.camera/(d.end-960)));
  c.imageSmoothingEnabled=true;
  c.drawImage(img,-offset,d.key==='mezzanine'?-116:0,w,h);
 }
 function sign(c,x,y,text,color,teaser=''){
  c.font='700 10px system-ui, sans-serif';
  const w=Math.min(260,c.measureText(text).width+20);
  c.fillStyle='#141b19ef';c.fillRect(x-w/2,y-16,w,27);
  c.strokeStyle='#7f8574';c.lineWidth=1;c.strokeRect(x-w/2,y-16,w,27);
  c.fillStyle=color;c.textAlign='center';c.fillText(text,x,y+1,w-8);
  if(teaser){
   c.font='700 11px system-ui, sans-serif';
   const width=Math.min(278,c.measureText(teaser).width+20);
   c.fillStyle='#0f1614ee';c.fillRect(x-width/2,y+17,width,19);
   c.fillStyle='#f1ebcc';c.fillText(teaser,x,y+30,width-6);
  }
 }
 function portal(c,g,d,q){
  const x=q.x-g.camera;
  if(x< -130||x>1090)return;
  const lit=B.atControl(g,q),lamp=q.open?'#bacf8f':'#d99d65';
  c.save();c.translate(x,0);
  if(q.mode==='hatch'){
   c.fillStyle='#282b28';c.beginPath();
   c.ellipse(0,438,42,9,0,0,Math.PI*2);c.fill();
   c.strokeStyle='#a29b7a';c.lineWidth=2;c.stroke();
   for(let i=-28;i<=28;i+=8){c.fillStyle='#101613';c.fillRect(i,435,4,5);}
  }else if(q.building){
   const halo=c.createLinearGradient(-42,0,42,0);
   halo.addColorStop(0,'#393c31');halo.addColorStop(.45,'#15191d');halo.addColorStop(1,'#393c31');
   c.fillStyle=halo;c.fillRect(-42,391,84,47);
   c.fillStyle='#16191d';c.fillRect(-46,385,92,7);
   c.fillStyle=lamp;c.fillRect(-29,390,58,3);
   c.strokeStyle='#7c7b64';c.lineWidth=1;c.strokeRect(-42.5,391,85,48);
   c.fillStyle='#a79b6a';c.fillRect(-36,436,72,3);
  }else if(d.outdoor){
   // Open-air crossings use low wayfinding posts, keeping the actual road and gate visible.
   c.fillStyle='#1c241fa3';c.beginPath();c.ellipse(0,439,40,7,0,0,Math.PI*2);c.fill();
   for(const leg of [-32,25]){
    c.fillStyle='#242924';c.fillRect(leg,386,7,51);
    c.fillStyle=lamp;c.fillRect(leg,392,7,6);
   }
   c.fillStyle='#444c40';c.fillRect(-32,399,64,3);
   c.strokeStyle=lamp;c.lineWidth=2;c.beginPath();
   c.moveTo(-10,431);c.lineTo(0,425);c.lineTo(10,431);c.stroke();
  }else{
   // Native room links do not necessarily have a painted wall at their socket.
   // Grounded threshold wayfinding keeps equipment visible without a floating door.
   c.fillStyle='#141b18b8';c.beginPath();c.ellipse(0,438,43,7,0,0,Math.PI*2);c.fill();
   c.strokeStyle=lamp;c.lineWidth=2;c.beginPath();c.moveTo(-31,432);c.lineTo(-31,439);c.lineTo(31,439);c.lineTo(31,432);c.stroke();
   for(const dx of [-29,26]){c.fillStyle='#555d50';c.fillRect(dx,412,4,24);c.fillStyle=lamp;c.fillRect(dx,414,4,5);}
   c.strokeStyle=lamp;c.beginPath();c.moveTo(-9,428);c.lineTo(0,422);c.lineTo(9,428);c.stroke();
   if(q.mode==='stairs'){c.beginPath();c.moveTo(-12,421);c.lineTo(-4,421);c.lineTo(-4,416);c.lineTo(4,416);c.lineTo(4,411);c.lineTo(12,411);c.stroke();}
  }

  sign(c,0,q.mode==='hatch'?407:380,q.label,lamp,lit?(q.open?'↑ / D-PAD ↑  ENTER':q.message):'');
  c.restore();
 }
 function fixtures(c,g,d){
  const q=g.syndicateBase.safeCity?(d.key==='bunker'?{...B.interactions.bunker,label:'Operations terminal'}:null):B.interactions[d.key];
  if(q&&!B.current(g).used){
   const x=q.x-g.camera;
   c.fillStyle='#343b32';c.fillRect(x-18,398,36,25);
   c.fillStyle=q.kind==='alarm'?'#cf724a':'#7eab8d';c.fillRect(x-11,402,22,6);
   sign(c,x,389,q.label,'#d6d7ab',B.atControl(g,q,50)?'↑ / D-PAD ↑  USE':'');
  }
  if(d.key==='checkpoint'&&g.syndicateBase.alarm){
   const x=1040-g.camera,brightness=.55+.35*Math.sin(g.time*8);
   c.fillStyle='rgba(231,89,50,'+brightness+')';c.beginPath();c.arc(x,367,4,0,Math.PI*2);c.fill();
  }
  if(d.key==='comms'){
   const x=670-g.camera,y=225;
   c.strokeStyle='#41937477';c.lineWidth=1;c.beginPath();c.arc(x,y,23,0,Math.PI*2);c.stroke();
   c.strokeStyle='#89d7a0b0';c.beginPath();c.moveTo(x,y);c.lineTo(x+22*Math.cos(g.time*2),y+22*Math.sin(g.time*2));c.stroke();
  }
  if(d.key==='mezzanine'){
   c.fillStyle='#3c4238';c.fillRect(0,438,960,5);
   c.fillStyle='#a39a68';c.fillRect(0,435,960,3);
   for(let i=-g.camera%118;i<960;i+=118)c.fillRect(i,393,4,43);
   c.fillRect(0,403,960,3);
  }
 }
 function hazards(c,g,d){
  for(const q of B.hazards[d.key]??[]){
   const x=q.x-g.camera,y=q.y,{warn,live}=B.phase(g,q);
   c.strokeStyle=live?'#ffb772':warn?'#ecb876':'#867c5c';
   c.lineWidth=warn?2:1;
   c.strokeRect(x-q.w/2,y-q.h/2,q.w,q.h);
   c.fillStyle='#272822aa';c.fillRect(x-q.w/2+1,y-q.h/2+1,q.w-2,q.h-2);
   if(warn){c.fillStyle='#f8ba61';for(let i=-q.w/2+4;i<q.w/2-2;i+=12)c.fillRect(x+i,y-3,5,5);}
   if(q.kind==='lift'){
    const offset=live?0:warn?38:76;
    c.fillStyle='#716b48';c.fillRect(x-q.w/2,y-17-offset,q.w,8);
    c.fillStyle='#342c25';c.fillRect(x-q.w/2,y-9-offset,q.w,5);
   }
   if(live&&q.kind==='voltage'){
    c.strokeStyle='#a1dfdc';c.lineWidth=2;c.beginPath();
    for(let i=0;i<=6;i++){
     const tx=x-q.w/2+i*q.w/6,ty=y-Math.abs(Math.sin(g.time*28+i*2.2))*36;
     if(i===0)c.moveTo(tx,ty);else c.lineTo(tx,ty);
    }
    c.stroke();
   }
   if(live&&q.kind==='steam'){
    c.fillStyle='#dce1ce65';
    for(let i=0;i<6;i++){
     const rise=(g.time*68+i*16)%96;
     c.beginPath();c.ellipse(x+Math.sin(i+g.time*3)*17,y-rise,8+rise*.15,5+rise*.05,0,0,Math.PI*2);c.fill();
    }
   }
  }
 }
 function wind(c,g,d){
  if(!d.outdoor)return;
  const wind=g.environment156?.effective();
  const drift=-Math.sin((wind?.windDegrees??90)*Math.PI/180)*(wind?.windMph??wind?.windSpeedTarget??0);
  const dx=Math.max(-27,Math.min(27,drift*2));
  const x=d.end*.38-g.camera,y=133;
  c.fillStyle='#8a8f81';c.fillRect(x,y,2,104);
  c.fillStyle='#7e4e36';c.beginPath();c.moveTo(x,y+4);c.lineTo(x+dx,y+8+(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:Math.sin(g.time*4)*5));
  c.lineTo(x+dx*.85,y+28);c.lineTo(x,y+25);c.closePath();c.fill();
 }
 function scene(c,g){
  if(!B.active(g))return false;
  const d=B.level(g);
  c.save();
  ground(c,g,d);
  wind(c,g,d);
  fixtures(c,g,d);
  for(const q of B.portalList(g))portal(c,g,d,q);
  if(!g.syndicateBase.safeCity)hazards(c,g,d);
  root.NeonLabFighterView166?.ground(c,g);
  root.SlumsView204?.hazards(c,g);
  c.restore();
  return true;
 }
 root.SyndicateBaseView={scene,foreground(c,g){
  if(B.active(g))root.NeonLabFighterView166?.foreground(c,g);
 }};
})(globalThis);
