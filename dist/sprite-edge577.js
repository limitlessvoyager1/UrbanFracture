/* Cached texture cleanup only. Source artwork and physical state remain intact. */
(function(r){'use strict';
function marker(c,i,kind){const R=c[i],G=c[i+1],B=c[i+2],a=c[i+3];if(!a)return false;
 const red=R>110&&R>G*1.8&&R>B*1.8,yellow=R>145&&G>115&&B<Math.min(R,G)*.43;
 if(kind==='reina-grip587')return R>170&&R>G*1.8&&R>B*1.8||R>210&&G>180&&B<90||G>100&&G>R*1.8&&G>B*1.3||R>120&&B>100&&R>G*2&&B>G*2;
 if(kind==='marcus')return (R>220&&G<65&&B<65)||(R>220&&G>190&&B<65)||a<=24&&(red||yellow);
 // Green/magenta registration fringe; retain blue fabric, gold and skin.
 const blue=B>150&&R<60&&G<60;
 return G>100&&G>R*1.8&&G>B*1.3||R>120&&B>100&&R>G*2&&B>G*2||a<=24&&(red||yellow||blue);
}
function clean(input,W,H,kind){const c=input.data;if(c.length!==W*H*4)throw Error('Invalid edge texture');const seen=new Uint8Array(W*H),queue=new Int32Array(W*H);let head=0,tail=0,removed=0;
 function add(i){if(i<0||i>=W*H||seen[i]||c[i*4+3]&&!marker(c,i*4,kind))return;seen[i]=1;queue[tail++]=i;}
 if(kind==='reina-grip587'||kind==='costume')for(let i=0;i<W*H;i++)if(!c[i*4+3])add(i);
 for(let x=0;x<W;x++){add(x);add((H-1)*W+x);}for(let y=0;y<H;y++){add(y*W);add(y*W+W-1);}
 while(head<tail){const i=queue[head++],x=i%W;if(c[i*4+3]){c[i*4+3]=0;removed++;}if(x)add(i-1);if(x<W-1)add(i+1);add(i-W);add(i+W);}return removed;
}
r.SpriteEdge577={clean,marker};
})(globalThis);
