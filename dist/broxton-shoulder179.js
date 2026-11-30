/* Review candidate. The standard blitz entry point selects this when loaded. */
(function(root){
  'use strict';
  const N=root.NeonCombat, B=N.Broxton179, data=root.BroxtonShoulderArt179;
  const travel=190;
  const starts=[0,6,12,19,23,38,45,55];
  const outfit=(f)=>root.BroxtonCostume?.hooded(f)||f.broxtonCostume==='burgundy-hood'?'burgundy':'navy';
  function pose(f, frame){
    let index=0;
    while(index+1<starts.length && frame+1e-7>=starts[index+1])index++;
    const key=outfit(f);
    return {key,index,frame:data[key].frames[index]};
  }
  function contact(g, action, frame){
    const {index,frame:art}=pose(g.player,frame), {anchor,scale,edge}=art;
    const dir=action.dir179;
    const body=B.bodyPolicy;
    const world=N.Broxton497.paintScale(g,g.player);
    const x=N.clamp(action.fromX+dir*B.lariatTravel(frame,travel),g.bounds.min,g.bounds.max);
    const transform=([x0,y0])=>({
      x:x+dir*(x0-anchor[0])*scale*world*body.size*body.buildWidth,
      y:action.groundY+(y0-anchor[1])*scale*world*body.size*body.height,
    });
    return {A:transform(edge[0]),B:transform(edge[1]),frame:index};
  }
  N.BroxtonShoulder179={starts,travel,pose,contact};

  if(!root.PolishedSprites||typeof Image!=='function')return;
  const images={};
  const ready=Promise.all(Object.entries(data).map(([key,q])=>new Promise((resolve,reject)=>{
    const image=images[key]=new Image();
    image.onload=resolve;
    image.onerror=()=>reject(Error('Missing Broxton shoulder block sprites for '+key));
    image.src=q.src;
  })));
  root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,ready]);
  root.BroxtonShoulderView179={ready,draw(c,f,t){
    const q=pose(f,f.act.t*60), image=images[q.key], {rect,anchor,scale}=q.frame;
    if((q.index===0||q.index===starts.length-1)&&root.BroxtonGait359?.idle(c,f,t)){
      f.shoulderRender179=q.index;
      return true;
    }
    if(!image?.naturalWidth)return false;
    c.imageSmoothingEnabled=true;
    c.imageSmoothingQuality='high';
    const presentationScale=scale*([1,1.045,1.025,1,1,1.04,1.045,1][q.index]);
    c.drawImage(image,...rect,-anchor[0]*presentationScale,-anchor[1]*presentationScale,
      rect[2]*presentationScale,rect[3]*presentationScale);
    f.shoulderRender179=q.index;
    return true;
  }};
})(globalThis);
