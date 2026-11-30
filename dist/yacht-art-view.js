(function(root){
 'use strict';
 const Y=root.Yacht195,P=root.StagePanels;
 const variants=[['boarding','entry'],['salon','lounge']];
 const {art,ready:shipReady}=P.load('assets/yacht-rebuild/',variants.flat(),{scenery:false});
 const plans=Y.levels.map(({start,end},k)=>P.solid(P.layout(start,end,i=>({name:variants[k][i]}),
  {blend:40,clipCovered:true})));
 const harbor=new Image();
 const ready=Promise.all([shipReady,new Promise((resolve,reject)=>{
  harbor.onload=()=>resolve(true);
  harbor.onerror=()=>reject(Error('The yacht harbor panorama failed to load'));
  harbor.src='assets/yacht-rebuild/harbor.webp';
 })]);
 const doorX=plans[0].at(-1).x+905;

 function wake(c,seconds){
  c.strokeStyle='#d0e4ef40';c.lineWidth=1;
  for(let i=0;i<22;i++){
   const span=1120,x=((i*97-seconds*(52+(i%4)*11))%span+span)%span-70;
   const y=390+(i%8)*17;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+18+(i%4)*11,y);c.stroke();
  }
 }

 function rain(c,weather){
  c.strokeStyle='rgba(180,204,223,'+weather.rain*.43+')';c.lineWidth=1.2;
  for(let i=0;i<45;i++){
   const x=((i*211+weather.elapsed*39)%1060)-20,y=(i*73+weather.elapsed*150)%500;
   c.beginPath();c.moveTo(x,y);c.lineTo(x-5,y+15);c.stroke();
  }
 }

 function drawHarbor(c,g){
  const indoor=Y.section(g)===1,reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const t=Math.max(0,g.time-(g.yachtStarted195??0)),weather=g.environment156.effective();
  const height=550,width=harbor.naturalWidth/harbor.naturalHeight*height;
  c.save();
  root.YachtView195.transform(c,g,true,reduced);
  c.fillStyle='#203e55';c.fillRect(-12,-10,984,570);
  if(width){
   const off=t*(reduced?8:31)+g.camera*.17,index=Math.floor(off/width);
   for(let i=index,x=index*width-off;x<972;i++,x+=width){
    c.save();c.translate(x+(i%2?width:0),0);c.scale(i%2?-1:1,1);
    c.drawImage(harbor,0,-4,width+.4,height);c.restore();
   }
  }
  if(!reduced)wake(c,t);
  if(indoor){
   const light=root.UrbanEnvironmentView156.lighting(weather);
   const alpha=Math.min(.8,light.night*.70+weather.cloud*.13);
   c.fillStyle='rgba('+light.top+','+alpha+')';c.fillRect(-12,-10,984,570);
   if(weather.fog>.01){c.fillStyle='rgba(198,217,227,'+weather.fog*.24+')';c.fillRect(-12,-10,984,570);}
   if(!reduced)root.UrbanEnvironmentView156.precipitation(c,g,{outdoor:true,floor:540,windExposure:1},weather,'back');
  }
  c.restore();
 }

 function draw(c,g){
  drawHarbor(c,g);
  const k=Y.section(g);P.draw(c,plans[k],art,g.camera);
  if(k===1)P.floorStrip(c,plans[k],art,g.camera,430);
 }

 root.YachtArt={ready,draw,doorX,layout:k=>plans[k]};
})(globalThis);
