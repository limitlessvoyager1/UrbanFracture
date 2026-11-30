// Only the two authored ankle/release cells: retain original body RGBA and soft edge.
function cleanNiko559(input,W,H){const d=input.data,count=W*H,seen=new Uint8Array(count),queue=new Int32Array(count);let largest=[],removed=0,magenta=0;
 for(let i=0;i<count;i++){const a=i*4;if(d[a+3]&&d[a]>180&&d[a+2]>160&&d[a+1]<90&&d[a]>d[a+1]*1.5&&d[a+2]>d[a+1]*1.5){d[a+3]=0;magenta++;}}
 for(let i=0;i<count;i++){if(seen[i]||d[i*4+3]<80)continue;let head=0,tail=1;queue[0]=i;seen[i]=1;while(head<tail){const at=queue[head++],x=at%W;for(const n of[x?at-1:-1,x<W-1?at+1:-1,at>=W?at-W:-1,at+W<count?at+W:-1])if(n>=0&&!seen[n]&&d[n*4+3]>=80){seen[n]=1;queue[tail++]=n;}}if(tail>largest.length)largest=Array.from(queue.subarray(0,tail));}
 const keep=new Uint8Array(count);for(const i of largest){const x=i%W,y=Math.floor(i/W);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<H)keep[(y+dy)*W+x+dx]=1;}
 for(let i=0;i<count;i++)if(d[i*4+3]&&!keep[i]){d[i*4+3]=0;removed++;}return{magenta,detached:removed,bodyPixels:largest.length};
}
const nikoCleanCache559=new Map();
function nikoReleaseTexture559(){if(nikoCleanCache559.has(5))return nikoCleanCache559.get(5);const q=family543.niko.frames[5],cv=document.createElement('canvas');cv.width=q.rect[2];cv.height=q.rect[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(images543.niko,...q.rect,0,0,cv.width,cv.height);const data=c.getImageData(0,0,cv.width,cv.height),cleanup=cleanNiko559(data,cv.width,cv.height);c.putImageData(data,0,0);const body={image:cv,x:q.x,y:q.y,w:q.w,h:q.h,cleanup};nikoCleanCache559.set(5,body);return body;}
