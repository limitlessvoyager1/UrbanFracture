(function(root){
 'use strict';
 const R=root.Route74197,P=root.StagePanels;
 const names=['woods','stop','homes'],widths=Object.fromEntries(R.levels.map((l,k)=>[names[k],l.end]));
 const cars=['sedan','sedan-wreck','wagon','wagon-wreck'];
 const sceneryFormat445=root.document?.documentElement?.hasAttribute?.('data-bundled-scenery')?'avif':'webp';
 const {art,ready:roadReady}=P.load('assets/route445/',names,{suffix:'-route74',widths,extension:sceneryFormat445});
 const wrecks=cars.map(name=>({name}));
 const ready=Promise.all([roadReady,...wrecks.map(car=>new Promise((resolve,reject)=>{
  const image=car.image=new Image();
  image.environmentSprite161=true;
  image.onload=()=>{
   car.w=image.naturalWidth;car.h=image.naturalHeight;
   resolve(true);
  };
  image.onerror=()=>reject(Error('Missing Route 74 wreck art: '+car.name));
  image.src='assets/route74-rebuild/'+car.name+'.webp';
 }))]);
 const plans=R.levels.map((l,k)=>[{name:names[k],x:0,width:l.end,visibleWidth:l.end,overlap:0,mirror:false}]);
 for(let i=0;i<plans.length;i++)plans[i]=P.solid(plans[i]);
 function draw(c,g){
  if(!R.active(g))return false;const plan=plans[R.section(g)],ok=P.draw(c,plan,art,g.camera);return ok;
 }

 function wreck(variant,broken){
  return wrecks[variant*2+Number(broken)];
 }

 function burn(c,g,width,height){
  const still=root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const t=still?1.25:g.time,weather=g.environment156.effective();
  const drift=-Math.sin(weather.windDegrees*Math.PI/180)*Math.min(21,weather.windMph*.68);
  const x=-width*.24,y=-height*.52;
  c.save();
  const glow=c.createRadialGradient(x,y,2,x,y,39);
  glow.addColorStop(0,'#ffb14392');glow.addColorStop(1,'#ef6e1c00');
  c.fillStyle=glow;c.fillRect(x-39,y-39,78,72);

  for(let i=0;i<5;i++){
   const age=(t*.57+i*.218)%1,puff=x+age*(10+drift),rise=y-17-age*77;
   const smoke=c.createRadialGradient(puff,rise,0,puff,rise,12+age*15);
   smoke.addColorStop(0,'rgba(51,49,47,'+(.21*(1-age))+')');
   smoke.addColorStop(1,'#33312f00');
   c.fillStyle=smoke;c.fillRect(puff-31,rise-31,62,62);
  }
  const flame=c.createLinearGradient(0,y-58,0,y+6);
  flame.addColorStop(0,'#f66c2400');flame.addColorStop(.4,'#e25a22d9');
  flame.addColorStop(.74,'#ff9b37');flame.addColorStop(1,'#ffe895');
  c.fillStyle=flame;
  for(let i=0;i<6;i++){
   const base=x-25+i*10,phase=t*(5+i*.29)+i*1.8,tip=22+(i%3)*9+Math.sin(phase)*9;
   const lean=drift*.51+Math.sin(phase*.83)*6;
   c.beginPath();c.moveTo(base-7,y+3);
   c.bezierCurveTo(base-12,y-tip*.35,base+lean+6,y-tip*.65,base+lean,y-tip);
   c.bezierCurveTo(base+lean+9,y-tip*.59,base+12,y-tip*.32,base+7,y+3);
   c.closePath();c.fill();
  }
  c.restore();
 }

 root.Route74Art={ready,draw,wreck,burn,layout:k=>plans[k]};
})(globalThis);
