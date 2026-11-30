const fs=require('fs'),A=require('assert/strict');
const p='dist/legthrow-view286.js';let s=fs.readFileSync(p,'utf8');A(!s.includes('function ankleTexture552'));
const block=`
// Inverse sampling preserves the existing3.25unit hand adjustment without
// antialiased triangle-clip seams. Cached once at the authored texture density.
function ankleTexture552(im,q){
 const image=document.createElement('canvas');image.width=q.rect[2];image.height=q.rect[3];const c=image.getContext('2d',{willReadFrequently:true});c.drawImage(im,...q.rect,0,0,image.width,image.height);
 const W=image.width,H=image.height,src=c.getImageData(0,0,W,H).data,out=c.createImageData(W,H),k=q.w/W;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const xx=q.x+(x+.5)*k,dest=q.y+(y+.5)*k;let yy=dest;
  for(let n=0;n<10;n++)yy=dest-(ankleArm543(q.hand,xx,yy)[1]-yy);
  const sy=(yy-q.y)/k-.5,y0=Math.floor(sy),u=sy-y0,j=(y*W+x)*4;let alpha=0,rr=0,gg=0,bb=0;
  for(const [row,w]of [[y0,1-u],[y0+1,u]])if(row>=0&&row<H){const i=(row*W+x)*4,a=src[i+3]/255*w;alpha+=a;rr+=src[i]*a;gg+=src[i+1]*a;bb+=src[i+2]*a;}
  if(alpha>0){out.data[j]=rr/alpha;out.data[j+1]=gg/alpha;out.data[j+2]=bb/alpha;out.data[j+3]=alpha*255;}
 }
 c.putImageData(out,0,0);return{image,x:q.x,y:q.y,w:q.w,h:q.h};
}
function heldInfo552(f){
 const g=r.DowntownRuntime345,p=g?.player,v=R.bodyOwner538(f);
 if(!g?.downtown345||p?.type!=='niko'||p.hold?.victim!==v||v.heldBy!==p||p.hold.rear||p.hold.counter||!marcusEligible543(v)||!turn551Image.naturalWidth||v.pairVisual||v.leg286||v.niko283||v.reverse285||v.flight||v.down||v.hp<=0||v.dormant||v.variant||v.skin||!g.enemies.includes(v))return null;
 return{source:turn551Data.src,index:4,sockets:[[12,-103],[-4,-92]],victim:v,holder:p};
}
function heldDraw552(c,f){const q=heldInfo552(f);if(!q)return false;turnDraw551(c,q.index);f.heldSource552={source:q.source,index:q.index};return true;}
`;
s=s.replace('function familyDraw543(c,name,index){',block+'\nfunction familyDraw543(c,name,index){');
const begin=s.indexOf("if(name==='niko'&&index===4){let body="),end=s.indexOf('}else c.drawImage(im,...q.rect',begin);A(begin>0&&end>begin);
s=s.slice(0,begin)+"if(name==='niko'&&index===4){let body=ankleBodies543[0];if(!body)body=ankleBodies543[0]=ankleTexture552(im,q);c.imageSmoothingQuality='high';c.drawImage(body.image,body.x,body.y,body.w,body.h);"+s.slice(end);
// Retain the original logical geometry and sole-contour receipt, replacing only
// the low-resolution intermediate texture with a3x source render.
const needle='groundBodies.set(owner,q);return q;';A(s.includes(needle));
s=s.replace(needle,"if(profile539==='marcus543'){const hi=document.createElement('canvas');hi.width=1536;hi.height=1152;const hc=hi.getContext('2d');hc.scale(3,3);hc.translate(300,360);hc.scale(-1,1);familyDraw543(hc,'marcus',4);const tex=document.createElement('canvas');tex.width=q.w*3;tex.height=q.h*3;tex.getContext('2d').drawImage(hi,l*3,t*3,tex.width,tex.height,0,0,tex.width,tex.height);q.image=tex;q.textureDensity552=3;}"+needle);
s=s.replace('c.drawImage(q.image,cut,0,W-cut,H,-W/2+cut,-H,W-cut,H);','rect(c,q,cut,0,W-cut,H,-W/2+cut,-H);').replace('c.drawImage(q.image,0,0,cut,H,-cut,-py,cut,H);','rect(c,q,0,0,cut,H,-cut,-py);');
s=s.replace('r.LegThrowView286={','r.LegThrowView286={ankleTexture552,heldInfo552,heldDraw552,');fs.writeFileSync(p,s);
const e='dist/enemy-feedback-view497.js';s=fs.readFileSync(e,'utf8');s=s.replace('()=>gait550(c,injured||f,t)||','()=>r.LegThrowView286?.heldDraw552(c,injured||f)||gait550(c,injured||f,t)||');fs.writeFileSync(e,s);
const h='dist/niko-view283.js';s=fs.readFileSync(h,'utf8');const anchor='const body=D.marcus[0],PS=';A(s.includes(anchor));
s=s.replace(anchor,"const current552=r.LegThrowView286?.heldInfo552(v);if(current552){const g=r.DowntownRuntime345,PS=r.NightshadeWorld348.visualFighterScale(f,g),VS=r.NightshadeWorld348.visualFighterScale(v,g),controls=[[204,100],[254,100]].map((hand,i)=>({from:[(hand[0]-150)*q.sourceScale,(hand[1]-q.sourceRoot[1])*q.sourceScale],to:[(v.x-f.x+v.dir*current552.sockets[i][0]*VS)/(f.dir*PS),(v.y-f.y+current552.sockets[i][1]*VS)/PS]}));return mesh(c,{...q,controls},q.hand);}const body=D.marcus[0],PS=");fs.writeFileSync(h,s);
console.log('Niko552: exact existing hand mapping, supersampled Marcus ground texture, identity/owner-scoped held source and source sockets; no Native changes');
