(function(root){
 'use strict';
 const F=root.Estates196,P=root.StagePanels;
 const sections=[
  ['avenue','gate'],['front'],['spa'],['rear'],
  ['club','terrace'],['golf','green'],['tennis','fitness'],['court']
 ];
 const {art,ready}=P.load('assets/fairways-rebuild/',sections.flat());
 const layouts=F.levels.map(({start,end},k)=>{
  const [first,last]=sections[k];
  return P.layout(start,end,(i,count)=>{
   if(last&&i>=Math.ceil(count/2))return {name:last,mirror:i<count-1};
   return {name:first,mirror:i%2===1};
  });
 });

 function draw(c,g){
  return !!g.estates196&&P.draw(c,layouts[F.section(g)],art,g.camera);
 }

 root.FairwaysArt={ready,layout:k=>layouts[k],draw};
})(globalThis);
