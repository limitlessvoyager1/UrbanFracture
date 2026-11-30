(function(root){
 'use strict';
 const C=root.Casino192,P=root.StagePanels;
 const sections=[
  {width:1120,blend:92,names:['gold-entry','gold-cards','gold-roulette','gold-vip']},
  {width:960,blend:58,names:['suite-lounge','suite-dining','suite-bedroom']},
  {width:1040,blend:80,names:['terrace-bar','terrace-pool']}
 ];
 const widths=Object.fromEntries(sections.flatMap(({names,width})=>names.map(name=>[name,width])));
 const {art,ready:plates}=P.load('assets/casino-rebuild/',Object.keys(widths),{suffix:'-casino',widths});
 const plans=sections.map(({names,width,blend},k)=>{
  const {start,end}=C.levels[k];
  return P.layout(start,end,i=>({name:names[i]}),{width,blend,clipCovered:true});
 });
 const joins=plans.map((plan,k)=>plan.slice(1).map((tile,i)=>({name:'casino-'+k+'-'+(i+1),x:tile.x-8,width:160,overlap:0,sourceName:tile.name})));
 const repairIds=joins.flat().map(q=>q.name),repairs=P.load('assets/district-joins443/',repairIds,{widths:Object.fromEntries(repairIds.map(id=>[id,160]))});
 for(const tile of joins.flat())repairs.art[tile.name].environmentSource156='assets/casino-rebuild/'+tile.sourceName+'-casino.webp?join443='+tile.name;
 const sprites=Object.fromEntries(['slot','table','patrons-1','patrons-2','patrons-3'].map(name=>[name,new Image()]));
 const ready=Promise.all([plates,repairs.ready,...Object.entries(sprites).map(([name,image])=>new Promise((resolve,reject)=>{
  image.environmentSprite161=true;
  image.onload=()=>resolve(true);
  image.onerror=()=>reject(Error('Missing casino sprite: '+name));
  image.src='assets/casino-rebuild/'+name+'.webp';
 }))]);

 const patrons=[[490,1],[1200,2],[1660,3],[2250,1],[2845,2],[3605,3]];
 const pool={left:1040,right:2000,back:315,coping:420};
 const glazing={
  'gold-cards':{panes:[[[200,126],[239,126],[271,250],[181,250],[181,211]],[[380,126],[397,128],[418,180],[430,247],[342,247],[351,208]],[[752,126],[786,126],[824,248],[732,248],[731,208]]],exclude:[[205,145,6,105],[239,145,5,105],[175,180,62,75],[375,145,6,104],[393,181,57,76],[760,145,5,103],[800,180,55,78]]},
  'gold-roulette':{panes:[[[272,159],[297,171],[330,150],[371,151],[385,250],[240,250],[241,204]],[[711,165],[743,171],[782,151],[820,150],[840,250],[675,250],[681,204]]],exclude:[[285,154,6,100],[321,154,5,100],[354,153,5,100],[729,154,6,100],[770,154,5,100],[803,153,5,100]]},
  'gold-vip':{panes:[[[187,125],[219,139],[255,128],[289,101],[314,101],[358,145],[410,209],[417,269],[144,269],[147,184]],[[608,124],[641,138],[675,130],[709,105],[744,104],[789,146],[842,210],[848,269],[565,269],[570,184]]],exclude:[[144,180,80,98],[341,176,81,100],[609,172,7,100],[695,135,7,140],[789,170,64,110],[232,135,6,136],[317,137,6,138],[240,249,48,30],[690,248,45,32]]},
  'suite-lounge':{panes:[[[55,35],[83,54],[83,230],[31,230],[30,168]],[[91,58],[112,72],[130,157],[147,228],[91,230]],[[920,81],[951,63],[958,64],[958,231],[916,231]]],exclude:[[27,158,36,84],[118,177,40,68],[53,69,32,6],[53,150,32,5],[918,165,42,77]]},
  'suite-dining':{panes:[[[157,84],[803,84],[803,322],[157,322]]],exclude:[[222,83,7,244],[314,83,8,243],[399,83,7,244],[479,83,8,244],[556,83,7,244],[644,83,8,244],[735,83,7,244],[157,243,646,90]]},
  'suite-bedroom':{panes:[[[510,96],[613,96],[613,318],[510,318]],[[624,96],[752,96],[752,318],[624,318]],[[765,95],[885,96],[885,319],[765,319]],[[897,96],[955,96],[955,319],[897,319]]],exclude:[[510,169,34,128],[510,270,148,70],[545,235,75,103],[640,283,54,55],[899,172,60,145],[750,274,24,45],[755,96,7,222]]}
 };


 function draw(c,g){
  P.repairProfiles(joins,plans,'assets/casino-rebuild/','-casino.webp',repairs.art);
  const k=C.section(g);
  if(!g.casino192||!P.draw(c,plans[k],art,g.camera))return false;
  P.draw(c,joins[k],repairs.art,g.camera);
  if(k===0){if(c.environmentDefer164)c.environmentDefer164(p=>drawPatrons(p,g));else drawPatrons(c,g);}
  return true;
 }

 function drawPatrons(c,g){
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const [anchor,id] of patrons){
   const x=anchor-g.camera,image=sprites['patrons-'+id];
   if(x< -110||x>1070||!image.naturalWidth)continue;
   const height=101+(id-2)*5,width=height*image.naturalWidth/image.naturalHeight;
   c.fillStyle='#14101877';c.beginPath();c.ellipse(x,423,width*.43,3,0,0,2*Math.PI);c.fill();
   c.drawImage(image,x-width/2,423-height,width,height);
  }
  c.restore();
 }

 function prop(c,g,q){
  const style=q.casinoKind192,image=sprites[style];
  if(!image?.naturalWidth)return false;
  const x=q.x-g.camera,slot=style==='slot',width=slot?136:102,height=slot?195:62;
  if(x< -140||x>1100)return true;
  c.save();c.translate(x,q.y);
  c.fillStyle='#100e1855';c.beginPath();c.ellipse(0,0,width*.46,5,0,0,2*Math.PI);c.fill();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(q.hit192>g.time)c.filter='brightness(1.12)';
  c.drawImage(image,-width/2,-height,width,height);
  c.restore();
  return true;
 }

 const paneProfiles=plans.map(plan=>P.windows(plan,glazing));
 function windows(g){const k=C.section(g);return g.casino192&&(k===0||k===1)?paneProfiles[k]:null;}

 function ripples(c,g){
  if(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const left=pool.left-g.camera;
  if(left>=960)return;
  c.save();
  c.beginPath();c.rect(left,pool.back,pool.right-pool.left,pool.coping-pool.back);c.clip();
  c.strokeStyle='#a8e9e845';c.lineWidth=.75;
  const wind=g.environment156.effective().windMph;
  for(let i=0;i<22;i++){
   const phase=(g.time*(9+wind*.15+i%5)+i*151)%(pool.right-pool.left);
   const y=pool.back+14+i%7*16;
   c.beginPath();c.moveTo(left+phase,y);c.lineTo(left+phase+12+i%6*5,y);c.stroke();
  }
  c.restore();
 }

 // Retain the actual lit chandelier and foliage over the exterior view,
 // instead of leaving rectangular patches of daytime sky around them.
 let diningForeground=null,diningForegroundHeight=0;
 function glassForeground(c,g){
  if(!g.casino192||C.section(g)!==1)return false;
  if(!diningForeground){const source=art['suite-dining'];if(!source?.naturalWidth)return false;const cv=document.createElement('canvas');cv.width=source.naturalWidth;cv.height=Math.ceil(source.naturalHeight*244/540);cv.environmentSprite161=true;diningForegroundHeight=cv.height*540/source.naturalHeight;const p=cv.getContext('2d');p.drawImage(source,0,0);const data=p.getImageData(0,0,cv.width,cv.height);
   for(let Y=0;Y<cv.height;Y++)for(let X=0;X<cv.width;X++){const x=X*960/source.naturalWidth,y=Y*540/source.naturalHeight,i=(Y*cv.width+X)*4,R=data.data[i],G=data.data[i+1],B=data.data[i+2];const left=y<101?374:y<127?405:434,right=y<101?574:y<127?542:516;const gold=x>=left&&x<=right&&y>=78&&y<=160&&R>B*1.035&&G>B*.99;const flower=x>=404&&x<=491&&y>=205&&y<=243&&(R>205&&G>195&&B>170||G>R*1.025&&G>B*1.035);const leaf=x>=154&&x<=207&&y>=139&&y<=243&&(G>R*1.025&&G>B*1.035);if(!gold&&!flower&&!leaf)data.data[i+3]=0;}
   p.putImageData(data,0,0);diningForeground=cv;
  }
  const tile=plans[1][1];c.save();c.beginPath();c.rect(tile.x-g.camera,0,plans[1][2].x-8-tile.x,540);c.clip();c.drawImage(diningForeground,tile.x-g.camera,0,960,diningForegroundHeight);c.restore();return true;
 }

 root.CasinoArt={glassForeground,ready,draw,prop,windows,ripples,pool,layout:k=>plans[k],joins:k=>joins[k]};
})(globalThis);
