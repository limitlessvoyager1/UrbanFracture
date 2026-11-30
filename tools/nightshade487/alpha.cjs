'use strict';
// Remove background-connected neutral/red matte, preserving opaque ink-bounded anatomy/props.
module.exports=function cleanAlpha(pixels){const d=pixels.data,w=pixels.width,h=pixels.height,n=w*h,seen=new Uint8Array(n),queue=new Int32Array(n);let tail=0,removed=0;
 for(let p=0;p<n;p++){const i=p*4;if(d[i+3]<32)d[i]=d[i+1]=d[i+2]=d[i+3]=0;if(!d[i+3]){seen[p]=1;queue[tail++]=p;}}
 const background=p=>{const i=p*4,R=d[i],G=d[i+1],B=d[i+2],lo=Math.min(R,G,B),hi=Math.max(R,G,B);return d[i+3]<96||(lo>=65&&hi<=180&&hi-lo<28)||(R>140&&G<20&&B<30);};
 for(let head=0;head<tail;head++){const p=queue[head],x=p%w,y=Math.floor(p/w);for(const next of [x?p-1:-1,x<w-1?p+1:-1,y?p-w:-1,y<h-1?p+w:-1])if(next>=0&&!seen[next]&&background(next)){seen[next]=1;queue[tail++]=next;if(d[next*4+3])removed++;d[next*4]=d[next*4+1]=d[next*4+2]=d[next*4+3]=0;}}
 return removed;};
