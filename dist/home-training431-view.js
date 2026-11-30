(function(root){
 'use strict';
 let backdrop;
 const ready=new Promise((resolve,reject)=>{
  const image=new Image();
  image.environmentSprite161=true;
  image.onload=()=>{
   if(image.naturalWidth<960||image.naturalHeight<540){
    reject(Error('HQ training artwork is undersized'));
    return;
   }
   backdrop=image;
   resolve(true);
  };
  image.onerror=()=>reject(Error('HQ training artwork could not load'));
  image.src='assets/home-training431.avif';
 });
 root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,ready]);
 function scene(c,g){
  if(!backdrop||g.practice278?.scene284!=='hq-training431')return false;
  c.drawImage(backdrop,0,0,960,540);
  return true;
 }

 let mask455;
 function windows(g){if(g.practice278?.scene284!=='hq-training431'||!backdrop)return null;if(!mask455){const cv=document.createElement('canvas');cv.width=backdrop.naturalWidth;cv.height=backdrop.naturalHeight;const p=cv.getContext('2d',{willReadFrequently:true});p.drawImage(backdrop,0,0);const d=p.getImageData(0,0,cv.width,cv.height);for(let i=0;i<d.data.length;i+=4){const r=d.data[i],g=d.data[i+1],b=d.data[i+2],glass=b>30&&b>r*1.06&&b>g*.9;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=glass?255:0;}p.putImageData(d,0,0);mask455=cv;}return {origin:0,sourceWidth:960,worldWidth:960,rowHeight:540,worldHeight:540,dayTint:.32,batchPrecipitation:true,panes:[[156,75,71,206],[622,75,74,208],[769,77,65,204]],stencils:[{image:mask455,x:0,y:0,width:960,height:540,clipLeft:0,clipRight:960}]};}

 root.HomeTraining431View={ready,scene,windows};
})(globalThis);
