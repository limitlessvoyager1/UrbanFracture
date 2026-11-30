(function(root){
 'use strict';
 const H=root.Mall236,P=root.StagePanels;
 const sections=[
  {width:960,names:['atrium']},
  {width:1560,names:['lower-fashion','lower-shops','lower-food']},
  {width:1380,names:['department-fashion','department-appliances']},
  {width:1260,names:['maintenance-hvac','maintenance-security']},
  {width:960,names:['lot-entry','lot']},
  {width:1240,names:['upper-electronics','upper-coffee','upper-restaurants','upper-arcade-entry']},
  {width:1260,names:['arcade-prizes','arcade-exit']},
  {width:960,names:['roof-entry','roof']},
  {width:1200,names:['pharmacy']},
  {width:1200,names:['jewelry']},
  {width:1200,names:['electronics']},
  {width:1300,names:['italian']}
 ];
 const widths=Object.fromEntries(sections.flatMap(({names,width})=>names.map(name=>[name,width])));
 const {art,ready:plates}=P.load('assets/mall-rebuild/',Object.keys(widths),{
  suffix:'-mall',extension:'avif',widths
 });
 const props=Object.fromEntries(['shutter','planter'].map(name=>[name,new Image()]));
 const ready=Promise.all([plates,...Object.entries(props).map(([name,image])=>new Promise((resolve,reject)=>{
  image.environmentSprite161=true;
  image.onload=()=>resolve(true);
  image.onerror=()=>reject(Error('Missing mall scenery prop: '+name));
  image.src='assets/mall-rebuild/'+name+'.webp';
 }))]);
 const plans=sections.map(({names,width},k)=>{
  const {start,end,outdoor}=H.levels[k];
  return P.solid(P.layout(start,end,i=>({name:names[i]}),{width,blend:outdoor?28:54,clipCovered:true}));
 });

 // The bases match the crowd controller's existing planter obstacles.
 const planters={0:[70,658],1:[70,658,1864],5:[1490,2350]};
 const storefronts={
  8:{x:1665,width:251,top:235,bottom:428,radius:0},
  9:{x:2630,width:331,top:190,bottom:428,radius:46},
  10:{x:430,width:546,top:196,bottom:429,radius:33},
  11:{x:3020,width:553,top:132,bottom:424,radius:60}
 };

 function draw(c,g){
  if(!H.active(g))return false;
  const k=H.section(g);
  if(!P.draw(c,plans[k],art,g.camera))return false;
  if(!H.levels[k].outdoor)P.floorStrip(c,plans[k],art,g.camera,430);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const [id,q] of Object.entries(H.doors)){
   if(q.parent!==k||!g.mall236.completed.has(Number(id)))continue;
   const {x,width,top,bottom,radius}=storefronts[id],left=x-width/2-g.camera;
   if(left+width<0||left>960||!props.shutter.naturalWidth)continue;
   c.save();
   c.beginPath();c.roundRect(left,top,width,bottom-top,[radius,radius,0,0]);c.clip();
   c.drawImage(props.shutter,left,top,width,bottom-top);
   c.restore();
  }
  for(const x of planters[k]??[]){
   const left=x-65-g.camera;
   if(left+130<0||left>960||!props.planter.naturalWidth)continue;
   const height=130*props.planter.naturalHeight/props.planter.naturalWidth;
   c.drawImage(props.planter,left,434-height,130,height);
  }
  c.restore();
  return true;
 }

 root.MallArt={ready,draw,layout:k=>plans[k],storefronts};
})(globalThis);
