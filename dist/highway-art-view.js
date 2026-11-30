(function(root){
 'use strict';
 const H=root.Highway234,P=root.StagePanels;
 const panelWidth=1440,blend=54;
 const sequences={
  approach:['on-ramp','work-zone','roadworks'],
  roadworks:['roadworks','airport-ramp*','power-ramp'],
  trailer:['trailer'],
  airport:['airport-ramp'],
  hydro:['power-ramp']
 };
 const names=[...new Set(Object.values(sequences).flat().map(name=>name.replace('*','')))];
 const widths=Object.fromEntries(names.map(name=>[name,panelWidth]));
 const {art,ready}=P.load('assets/highway-rebuild/',names,{suffix:'-highway',extension:'avif',widths});
 const plans=H.levels.map(({key,start,end})=>{
  const sequence=sequences[key];
  const width=panelWidth;
  return P.solid(P.layout(start,end,i=>({name:sequence[Math.min(i,sequence.length-1)].replace('*','')}),{width,blend,clipCovered:true}));
 });

 function draw(c,g){
  return H.active(g)&&P.draw(c,plans[H.section(g)],art,g.camera);
 }

 root.HighwayRebuild={ready,draw,layout:k=>plans[k]};
})(globalThis);
