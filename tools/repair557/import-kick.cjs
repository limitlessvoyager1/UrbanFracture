const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto'),C=require('../fighter-render/node_modules/@napi-rs/canvas');
async function main(){
 const source='source-art/repair557/marcus-kick.png',destination='artwork/assets/repair557/marcusKick.png',im=await C.loadImage(source),cv=C.createCanvas(im.width,im.height),c=cv.getContext('2d');c.drawImage(im,0,0);const d=c.getImageData(0,0,im.width,im.height).data;A.equal(im.width,1536);A.equal(im.height,1024);A.equal(d[3],0,'true transparency');const frames=[],scale=136/482;
 for(let n=0;n<8;n++){const cx=n%4*384,cy=Math.floor(n/4)*512,left=Math.max(0,cx-8),right=Math.min(im.width,cx+416),w=right-left,h=512,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let best=null;
  for(let seed=0;seed<seen.length;seed++){if(seen[seed]||d[((cy+Math.floor(seed/w))*im.width+left+seed%w)*4+3]<96)continue;let head=0,tail=0,x0=w,x1=0,y0=h,y1=0;queue[tail++]=seed;seen[seed]=1;while(head<tail){const at=queue[head++],x=at%w,y=Math.floor(at/w);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(const j of[x?at-1:-1,x<w-1?at+1:-1,y?at-w:-1,y<h-1?at+w:-1])if(j>=0&&!seen[j]&&d[((cy+Math.floor(j/w))*im.width+left+j%w)*4+3]>=96){seen[j]=1;queue[tail++]=j;}}if(!best||tail>best.count)best={count:tail,x0:left+x0,x1:left+x1,y0:cy+y0,y1:cy+y1};}
  A(best&&best.count>25000,'full connected body '+n);A(best.x1<im.width-1&&best.y1<im.height-1,'unclipped body '+n);const x=Math.max(0,best.x0-2),y=Math.max(0,best.y0-2),r=Math.min(im.width,best.x1+3),b=Math.min(im.height,best.y1+3);
  // Explicit planted rear-sole anchors, reviewed in the generated sheet. These
  // keep the support boot aligned to the existing punch stance, not a moving bbox.
  const rear=[80,72,88,101,107,68,74,75][n]+cx,root=rear+110;
  frames.push({rect:[x,y,r-x,b-y],ax:(root-x)*scale,ay:(best.y1+1-y)*scale,w:(r-x)*scale,h:(b-y)*scale,scale,opaque:[best.x0,best.y0,best.x1,best.y1],groundAnchor:{rearSoleX:rear,rootX:root,soleY:best.y1+1}});
 }
 fs.copyFileSync(source,destination);const sha256=crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex'),asset={src:'assets/repair557/marcusKick.png',frames};
 fs.writeFileSync('source-art/repair557/import.json',JSON.stringify({source,destination,sha256,asset,scope:'Realistic native low kick; fixed source scale and reviewed planted sole anchors. No new hitbox, timing or damage.'},null,2)+'\n');
 const registry=JSON.parse(fs.readFileSync('source-art/repair538/assets.json'));registry.assets[asset.src]={file:destination,sha256};fs.writeFileSync('source-art/repair538/assets.json',JSON.stringify(registry,null,2)+'\n');
 const p='dist/enemy-feedback-view497.js';let s=fs.readFileSync(p,'utf8');A.equal(s.split('const images539={}').length,2);s=s.replace('const images539={}', 'marcus539.marcusKick557='+JSON.stringify(asset)+';const images539={}');const anchor="if(['hook','oneTwo','marcusCombo','punch','uppercut'].includes(a.name))";A.equal(s.split(anchor).length,2);s=s.replace(anchor,"if(a.name==='kick')return{family:'marcusKick557',index:r.EnemyView281.attackFrame(a)};\n "+anchor);fs.writeFileSync(p,s);console.log(JSON.stringify({asset:asset.src,sha256,frames:frames.map(q=>q.rect)}));
}
main().catch(e=>{console.error(e.stack);process.exitCode=1;});
