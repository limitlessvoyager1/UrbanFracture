const fs=require('fs'),A=require('assert/strict');let p='dist/legthrow-view286.js',s=fs.readFileSync(p,'utf8');A(!s.includes('cleanNiko559'));
s=s.replace('function cleanFamily558(',fs.readFileSync('tools/repair559/niko-clean.js','utf8')+'\nfunction cleanFamily558(');
const old="const W=image.width,H=image.height,src=c.getImageData(0,0,W,H).data,out=c.createImageData(W,H),k=q.w/W;";A.equal(s.split(old).length,2);
s=s.replace(old,"const W=image.width,H=image.height,clean=c.getImageData(0,0,W,H);const cleanup559=cleanNiko559(clean,W,H);const src=clean.data,out=c.createImageData(W,H),k=q.w/W;");
s=s.replace("c.putImageData(out,0,0);return{image,x:q.x,y:q.y,w:q.w,h:q.h};","c.putImageData(out,0,0);return{image,x:q.x,y:q.y,w:q.w,h:q.h,cleanup559};");
const anchor="else c.drawImage(im,...q.rect,q.x,q.y,q.w,q.h);return true;}";A.equal(s.split(anchor).length,2);s=s.replace(anchor,"else if(name==='niko'&&index===5){const body=nikoReleaseTexture559();c.imageSmoothingQuality='high';c.drawImage(body.image,body.x,body.y,body.w,body.h);}else c.drawImage(im,...q.rect,q.x,q.y,q.w,q.h);return true;}");
s=s.replace('r.LegThrowView286={','r.LegThrowView286={cleanNiko559,nikoReleaseTexture559,nikoCleanCache559,');fs.writeFileSync(p,s);
