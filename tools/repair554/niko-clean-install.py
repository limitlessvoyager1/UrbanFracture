from pathlib import Path
p=Path('dist/legthrow-view286.js');s=p.read_text();assert 'function cleanHeldSource554' not in s
block="""
// Remove detached extraction speckles from cached held textures only. Keep
// every RGBA channel of the connected body and its two-pixel soft edge exact.
function cleanHeldSource554(data,W,H){
 const src=data.data,seen=new Uint8Array(W*H),keep=new Uint8Array(W*H),queue=new Int32Array(W*H);let removed=0;
 for(let start=0;start<W*H;start++){if(seen[start]||src[start*4+3]<80)continue;let head=0,tail=1;queue[0]=start;seen[start]=1;
  while(head<tail){const i=queue[head++],x=i%W;for(const j of[x?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i+W<W*H?i+W:-1])if(j>=0&&!seen[j]&&src[j*4+3]>=80){seen[j]=1;queue[tail++]=j;}}
  if(tail>24)for(let n=0;n<tail;n++)keep[queue[n]]=1;
 }
 for(let i=0;i<W*H;i++){if(!src[i*4+3]||keep[i])continue;const x=i%W,y=Math.floor(i/W);let near=false;
  for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++)if(x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<H&&keep[(y+dy)*W+x+dx]){near=true;break;}
  if(!near){src[i*4+3]=0;removed++;}
 }return removed;
}
const heldCleanCache554=new Map();
function heldPixels554(c,index,W,H){let q=heldCleanCache554.get(index);if(!q){q=c.getImageData(0,0,W,H);cleanHeldSource554(q,W,H);heldCleanCache554.set(index,q);}return q;}
"""
s=s.replace('function heldHeroTexture552(info){',block+'\nfunction heldHeroTexture552(info){')
old='const input=c.getImageData(0,0,W,H),src=input.data,out=c.createImageData(W,H),origin=';new='const input=heldPixels554(c,info.index,W,H),src=input.data,out=c.createImageData(W,H),origin=';assert s.count(old)==1;s=s.replace(old,new)
s=s.replace('r.LegThrowView286={','r.LegThrowView286={cleanHeldSource554,heldCleanCache554,')
p.write_text(s,newline='\n');print('Niko554 detached texture speckles filtered once per held pose; connected body RGBA and existing mesh/hand/root unchanged')
