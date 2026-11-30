/* Apply the source-registered black glove palette after the necklace layer. */
(function(root){
 'use strict';
 if(!root.BroxtonCostumeArt)return;
 const byAsset=new Map(Object.entries(root.BroxtonCostumeArt).filter(([,entry])=>!entry.glovesReady).map(([key,value])=>[value.path,key]));
 const cache=new WeakMap();
 function correct(image,path){
   const key=byAsset.get(path),frames=root.BroxtonGloves499[key];
   if(!frames||!Object.keys(frames).length)return image;
   if(cache.has(image))return cache.get(image);
   const canvas=document.createElement('canvas');
   canvas.width=image.naturalWidth||image.width;
   canvas.height=image.naturalHeight||image.height;
   const c=canvas.getContext('2d',{willReadFrequently:true});
   c.drawImage(image,0,0);
   const pixels=c.getImageData(0,0,canvas.width,canvas.height), d=pixels.data;
   for(const [pose,rows] of Object.entries(frames)){
     const [x,y]=root.BroxtonCostumeArt[key].frames[pose][0];
     for(const [dy,...runs] of rows){
       const offset=((y+dy)*canvas.width+x)*4;
       for(let i=0;i<runs.length;i+=2){
         for(let k=offset+4*runs[i];k<offset+4*runs[i+1];k+=4){
           const gray=Math.round((.24*d[k]+.63*d[k+1]+.13*d[k+2])*.75);
           d[k]=gray;
           d[k+1]=gray+1;
           d[k+2]=gray+3;
         }
       }
     }
   }
   c.putImageData(pixels,0,0);
   canvas.naturalWidth=canvas.width;
   canvas.naturalHeight=canvas.height;
   canvas.src=image.src;
   canvas.complete=true;
   cache.set(image,canvas);
   cache.set(canvas,canvas);
   return canvas;
 }
 root.BroxtonBlackGloves499={correct};
})(globalThis);
