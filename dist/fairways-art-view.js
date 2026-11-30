(function(root){
 'use strict';
 const F=root.Estates196,P=root.StagePanels;
 const sections=[
  ['avenue','gate'],['front'],['spa'],['rear'],
  ['club','terrace'],['golf','green'],['tennis','fitness'],['court']
 ];
 const original=P.load('assets/fairways-rebuild/',sections.flat()),art=original.art;
 const layouts=F.levels.map(({start,end},k)=>{
  const [first,last]=sections[k];
  return P.layout(start,end,(i,count)=>{
   if(last&&i>=Math.ceil(count/2))return {name:last,mirror:i<count-1};
   return {name:first,mirror:i%2===1};
  });
 });

 const joins=layouts.map((plan,k)=>plan.slice(1).map((tile,i)=>({name:F.levels[k].key+'-'+(i+1),x:tile.x-8,width:160,overlap:0,sourceName:tile.name})));
 const ids=joins.flat().map(q=>q.name),repairs=P.load('assets/fairways-joins441/',ids,{widths:Object.fromEntries(ids.map(id=>[id,160]))});
 for(const tile of joins.flat())repairs.art[tile.name].environmentSource156='assets/fairways-rebuild/'+tile.sourceName+'.webp?join441='+tile.name;
 const ready=Promise.all([original.ready,repairs.ready]);
 function draw(c,g){
  if(!g.estates196||!P.draw(c,layouts[F.section(g)],art,g.camera))return false;
  return P.draw(c,joins[F.section(g)],repairs.art,g.camera);
 }

 // Author glass-only apertures in source coordinates. Wooden mullions,
 // handles, pictures, furniture and the sheltered floor remain untouched.
 function glass(name){
  const panes=[],club=name==='club',columns=club?[[848,876],[880,907],[938,966],[970,997]]:name==='terrace'?[[714,739],[744,767],[785,809],[814,838],[923,948],[953,976],[994,1018],[1023,1047]]:[];
  const rows=club?[[134,174],[179,212],[218,253],[258,294],[299,335]]:[[180,213],[218,253],[258,303],[309,353]];
  for(const [i,[left,right]]of columns.entries()){
   if(!club){const tops=[[15,6],[6,2],[2,6],[7,16]][i%4],w=right-left;panes.push([left,126,w,49,[[0,tops[0]],[w,tops[1]],[w,49],[0,49]]]);}
   for(const [top,bottom]of rows)panes.push([left,top,right-left,bottom-top]);
  }
  return panes;
 }
 function clipGlass(poly,left,right){
  for(const [edge,greater]of [[left,true],[right,false]]){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],inside=p=>greater?p[0]>=edge:p[0]<=edge,A=inside(a),B=inside(b);if(A)out.push(a);if(A!==B){const t=(edge-a[0])/(b[0]-a[0]);out.push([edge,a[1]+(b[1]-a[1])*t]);}}poly=out;if(!poly.length)break;}return poly;
 }
 function windows(g){
  if(!g.estates196||F.section(g)!==4)return null;
  const plan=layouts[4],panes=[];
  for(const [i,tile]of plan.entries())for(const [x,y,w,h,polygon]of glass(tile.name)){
   const left=tile.x+(tile.mirror?tile.width-x-w:x),right=left+w,visibleEnd=plan[i+1]?plan[i+1].x-8:tile.x+tile.width;
   const a=Math.max(tile.x,left),b=Math.min(visibleEnd,right);if(b>a){let poly=polygon;if(poly){poly=poly.map(([px,py])=>[tile.mirror?w-px:px,py]);poly=clipGlass(poly,a-left,b-left).map(([px,py])=>[px-(a-left),py]);}panes.push([a,y,b-a,h,...(poly?[poly]:[])]);}
  }
  return {batchPrecipitation:true,origin:0,worldWidth:1120,sourceWidth:1120,worldHeight:540,rowHeight:540,panes};
 }
 const profile=windows({estates196:true,zone:F.base+4});
 root.EnvironmentController162.registerIndoor('fairways-club',{floor:430,windows:profile});

 root.FairwaysArt={ready,layout:k=>layouts[k],joins:k=>joins[k],draw,windows};
})(globalThis);
