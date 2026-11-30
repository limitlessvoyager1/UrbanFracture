(function(root){
 'use strict';
 const G=root.Government182,P=root.StagePanels;
 const sections=[
  {width:1300,blend:85,names:['civic-plaza','civic-assembly','civic-court']},
  {width:1480,blend:64,names:['lobby-hall','lobby-offices']},
  {width:1400,blend:78,names:['cells-west','cells-east']},
  {width:960,blend:0,names:['approach']},
  {width:1500,blend:0,names:['dirk-court']},
  {width:1580,blend:74,names:['tunnel-service','tunnel-stairs']},
  {width:1480,blend:64,names:['admin-gallery','admin-office-door']},
  {width:1200,blend:0,names:['governor-office']}
 ];
 const widths=Object.fromEntries(sections.flatMap(({names,width})=>names.map(name=>[name,width])));
 const {art,ready:plates}=P.load('assets/government-rebuild/',Object.keys(widths),{
  suffix:'-government',widths
 });
 const plans=sections.map(({names,width,blend},k)=>{
  const {start,end}=G.levels[k];
  return P.layout(start,end,i=>({name:names[i]}),{width,blend,clipCovered:true});
 });
 const joins=plans.map((plan,k)=>plan.slice(1).map((tile,i)=>({name:'government-'+k+'-'+(i+1),x:tile.x-8,width:160,overlap:0,sourceName:tile.name})));
 const repairIds=joins.flat().map(q=>q.name),repairs=P.load('assets/district-joins443/',repairIds,{widths:Object.fromEntries(repairIds.map(id=>[id,160]))});
 for(const tile of joins.flat())repairs.art[tile.name].environmentSource156='assets/government-rebuild/'+tile.sourceName+'-government.webp?join443='+tile.name;
 const props=Object.fromEntries(['cell-door','floor-hatch'].map(name=>[name,new Image()]));
 const ready=Promise.all([plates,repairs.ready,...Object.entries(props).map(([name,image])=>new Promise((resolve,reject)=>{
  image.environmentSprite161=true;
  image.onload=()=>resolve(true);
  image.onerror=()=>reject(Error('Missing Government Sector prop: '+name));
  image.src='assets/government-rebuild/'+name+'.webp';
 }))]);

 function draw(c,g){
  P.repairProfiles(joins,plans,'assets/government-rebuild/','-government.webp',repairs.art);
  if(!g.government182)return false;
  if(!P.draw(c,plans[G.section(g)],art,g.camera))return false;
  P.draw(c,joins[G.section(g)],repairs.art,g.camera);return true;
 }

 function cells(c,g){
  const image=props['cell-door'];
  if(!image.naturalWidth)return;
  const {openCells,closedCells}=root.GovernmentPolish190.config;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const cell of [...openCells,...closedCells]){
   const x=cell.left-g.camera,width=cell.right-cell.left;
   if(x+width<0||x>960)continue;
   c.drawImage(image,x,94,width,338);
  }
  c.restore();
 }

 function hatch(c,x){
  const image=props['floor-hatch'];
  if(!image.naturalWidth)return false;
  c.save();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(image,x-67,450,134,39);
  c.restore();
  return true;
 }

 const glazing={
  'admin-gallery':{panes:[[[181,84],[220,84],[220,323],[131,323],[129,287],[151,240],[165,178]],[[240,84],[273,84],[300,198],[321,273],[323,323],[240,323]]],exclude:[[125,301,205,8],[200,109,21,8],[205,109,7,68],[211,167,10,8],[240,109,12,8],[245,109,7,68],[240,167,12,8]]},
  'governor-office':{panes:[[[257,64],[288,66],[307,77],[337,77],[353,129],[370,212],[370,326],[208,326],[208,207],[231,140]],[[836,76],[864,62],[895,62],[912,110],[933,166],[941,260],[941,326],[799,326],[799,203],[817,141]]],exclude:[[205,103,168,11],[283,103,8,157],[305,103,7,157],[205,258,170,70],[795,104,150,10],[866,104,8,156],[895,160,52,168],[795,258,154,70]]}
 };
 const paneProfiles=plans.map(plan=>P.windows(plan,glazing));
 function windows(g){if(!g.government182)return null;const k=G.section(g);return k===6||k===7?paneProfiles[k]:null;}
 for(const k of [6,7])root.EnvironmentController162.registerIndoor(G.levels[k].id,{floor:430,windows:paneProfiles[k],environment:G.levels[k].environment});
 root.GovernmentArt={ready,draw,cells,hatch,windows,layout:k=>plans[k],joins:k=>joins[k]};
})(globalThis);
