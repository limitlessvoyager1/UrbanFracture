'use strict';
// Pose-registered code-native jewelry layer. Original raster pixels/alpha stay frozen.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.resolve(__dirname,'../..'),O=path.resolve(R,'../../../outputs/Broxton498/nape'),{createCanvas,loadImage}=require('../fighter-render/prerequisites.cjs').requireCanvas();
const sb={};vm.createContext(sb);vm.runInContext(fs.readFileSync(path.join(R,'dist/broxton359-data.js'),'utf8'),sb);
const paths={
 'native-base/5':[[72,19],[77,20],[83,20],[88,19.5]],
 'native-base/9':[[51,27],[58,28.5],[65,27.5],[72,25]],
 'native-tech/5':[[82,23],[88,24],[94,24],[100,22.5]],
 'refined-grapples/1':[[61,30],[70,32],[80,32],[89,30]],
 'refined-grapples/5':[[82,16.5],[86,18],[91,18.5],[95,18]],
 'combat179/3':[[90,59],[94,61],[98,61],[101,60]],
 'weapon/6':[[67,23],[72,24],[78,24],[82,23]],
 'weapon-motion/6':[[68,20],[73,21],[78,21],[82,20]]
};
(async()=>{fs.mkdirSync(O,{recursive:true});const atlas=createCanvas(1024,512),ac=atlas.getContext('2d'),entries=[],proof=createCanvas(1600,960),pc=proof.getContext('2d');pc.fillStyle='#cfd3d6';pc.fillRect(0,0,1600,960);let j=0;
for(const [id,points]of Object.entries(paths)){const f=sb.Broxton359Data.frames[id],source=sb.Broxton359Data.sheets[f.sheet],bytes=fs.readFileSync(path.join(R,'dist',source)),im=await loadImage(bytes),x=Math.floor(f.rect[0]),y=Math.floor(f.rect[1]),w=Math.ceil(f.rect[0]+f.rect[2])-x,h=Math.ceil(f.rect[1]+f.rect[3])-y,cv=createCanvas(w,h),c=cv.getContext('2d');c.drawImage(im,x,y,w,h,0,0,w,h);const before=c.getImageData(0,0,w,h),after=c.getImageData(0,0,w,h),layer=createCanvas(w,h),lc=layer.getContext('2d');lc.lineCap=lc.lineJoin='round';function stroke(color,width){lc.beginPath();points.forEach(([px,py],i)=>i?lc.lineTo(px,py):lc.moveTo(px,py));lc.strokeStyle=color;lc.lineWidth=width;lc.stroke();}stroke('#5a3816',1.7);stroke('#c8a04e',1.05);stroke('#efd592',.38);const gold=lc.getImageData(0,0,w,h),patch=createCanvas(w,h),data=patch.getContext('2d').createImageData(w,h);let changed=0;
for(let i=0;i<before.data.length;i+=4){const [r,g,b,a]=before.data.slice(i,i+4),v=gold.data[i+3]/255;if(!v||a<240||!(r>g*1.12&&g>b*1.08&&g>40&&r<248))continue;let different=false;for(let k=0;k<3;k++){const q=Math.round(before.data[i+k]*(1-v)+gold.data[i+k]*v);after.data[i+k]=q;data.data[i+k]=q;different ||= q!==before.data[i+k];}if(different){data.data[i+3]=255;changed++;}}
patch.getContext('2d').putImageData(data,0,0);c.putImageData(after,0,0);const ax=j%4*256,ay=Math.floor(j/4)*256;ac.drawImage(patch,ax,ay);const box={id:'navy/'+id,source,sourceSha256:crypto.createHash('sha256').update(bytes).digest('hex'),position:[x,y],rect:[ax,ay,w,h],points,changedPixels:changed,status:'candidate-needs-visual-review'};entries.push(box);
const px=j%4*400,py=Math.floor(j/4)*480,s=Math.min(185/w,350/h),old=createCanvas(w,h);old.getContext('2d').putImageData(before,0,0);pc.drawImage(old,px,py+30,w*s,h*s);pc.drawImage(cv,px+200,py+30,w*s,h*s);pc.fillStyle='#111';pc.font='14px sans-serif';pc.fillText(id+'  '+changed+' neck pixels',px+5,py+20);j++;}
fs.writeFileSync(path.join(O,'nape-patches.png'),atlas.toBuffer('image/png'));fs.writeFileSync(path.join(O,'registration.json'),JSON.stringify({kind:'8 proposed exposed-nape accessory arcs; alpha preserved; no hood overlay',entries},null,2));fs.writeFileSync(path.join(O,'before-after.png'),proof.toBuffer('image/png'));console.log(JSON.stringify(entries.map(q=>({id:q.id,changed:q.changedPixels}))));})();
