/* Connected full-body gaits and attack intermediates, driven by authoritative native clocks. */
(function(root){'use strict';const S=root.PolishedSprites,N=root.NeonCombat,previous=S.draw,sets={};
const ready=Promise.all(Object.entries(root.Enemy281Data).map(async([key,list])=>{sets[key]=await Promise.all(list.map(q=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve({...q,image});image.onerror=()=>resolve(null);image.src=q.src;})));}));S.ready=Promise.all([S.ready,ready]);
const clean=f=>N.EnemyMotion281.ordinary(f)&&f.hp>0&&!f.down&&!f.flight&&!f.jump&&!f.hold&&!f.heldBy&&!f.pairVisual&&!f.stun&&!f.shock&&!f.dormant&&!f.guarding&&!f.blocking&&!f.grounded114;
function attackFrame(a){if(N.Continuity296)return N.Continuity296.attackFrame(a);const times=(a.motionHits281||a.times210||a.times209||[a.hitAt]).filter(t=>t<a.total),t=a.t,active=a.active||4/60;let index=times.findIndex(h=>t<h+active);if(index<0)index=times.length-1;const h=times[index],previousEnd=index?times[index-1]+active:0,between=index?(h-previousEnd)*.45:0,start=previousEnd+between,next=times[index+1]??a.total,recovery=Math.min(next,h+active+.24);if(index&&t<start){const u=(t-previousEnd)/Math.max(1/60,between);return u<.35?5:u<.8?6:7;}if(a.openerMiss210&&t>=a.recoveryStart210)return 7;if(t<h){const u=Math.max(0,Math.min(1,(t-start)/Math.max(1/60,h-start)));return u<.18?0:u<.45?1:u<.76?2:3;}if(t<h+active)return 4;const u=(t-h-active)/Math.max(1/60,recovery-h-active);return u<.35?5:u<.8?6:7;}
function paint(c,q){if(!q)return false;c.drawImage(q.image,-q.ax,-q.ay,q.w,q.h);return true;}
function nativeWalk(c,f){const sh=f.type==='enforcer'?root.NeonReactionsView130?.sheets.bruno:S.walkSheets[f.type],q=sh?.frames[Math.floor((((f.walkPhase||0)%1)+1)%1*8)];if(!q)return false;const k=sh.scale;c.drawImage(q.image,Math.round(q.x*k),Math.round(q.y*k),Math.round(q.w*k),Math.round(q.h*k));return true;}
function chain(c,f,q,n){const [x,y]=q.hand||[20,-85],a=f.act,active=n===4,reach=(a.reach||245)/N.Forest125.scale(f),end=active?{x:reach,y:a.name==='chainSweep'?-18:-82}:{x:x-18,y:y+44},cx=active?(x+end.x)/2:x-34,cy=active?(a.name==='chainSweep'?-28:y-4):y+24;c.strokeStyle='#252c35';c.lineWidth=3;for(let i=0;i<18;i++){const u=i/17,v=1-u,px=v*v*x+2*v*u*cx+u*u*end.x,py=v*v*y+2*v*u*cy+u*u*end.y;c.beginPath();c.ellipse(px,py,3,1.8,i%2?.6:-.6,0,Math.PI*2);c.stroke();c.strokeStyle='#bac4c9';c.lineWidth=1.1;c.stroke();c.strokeStyle='#252c35';c.lineWidth=3;}}
function kevinRetreat(c,f,t){
 const progress=f.act?.kevinRetreatProgress;
 if(progress===undefined||progress>=1||!f.weapon||!root.CombatView248)return false;
 const frames=sets.kevinWalk,frame=7-Math.min(7,Math.floor(progress*8)),q=frames?.[frame];
 if(!q)return false;
 c.save();
 c.imageSmoothingEnabled=false;
 paint(c,q);
 c.translate(...(q.hand||[19,-85]));
 root.CombatView248.weapon(c,'knife',.2,false,t);
 c.restore();
 f.motionRender281={kind:'defensive retreat',frame,wholeBody:true};
 return true;
}
S.draw=function(c,f,time,scale){
const guard=f.type==='enforcer'&&N.EnemyMotion281.ordinary(f)&&!f.baylor237&&!f.casinoSecurity192&&!f.routeTruck197&&!f.weapon&&f.hp>0&&!f.down&&!f.flight&&!f.heldBy&&!f.hold&&!f.pairVisual&&!f.dormant&&!f.stun&&!f.shock&&(f.guarding>0||f.act?.name==='guardRaise210');
if(guard&&sets.brunoPunch?.[0]){
 c.save();c.imageSmoothingEnabled=false;
 if(f.blockFlash>0)c.filter='brightness(1.25)';
 paint(c,sets.brunoPunch[0]);c.restore();
 f.motionRender281={kind:'guard',frame:0,wholeBody:true};
 return true;
}
if(!clean(f))return previous(c,f,time,scale);if(kevinRetreat(c,f,time))return true;const a=f.act,step=a&&(a.step209||a.name==='enemyStep210'||a.name==='copDash');if(f.walk&&(!a||step)){const key=f.type==='biker'?'bikerWalk':f.type==='knifeThug'&&!f.weapon?'kevinWalk':null,q=sets[key]?.[Math.floor((((f.walkPhase||0)%1)+1)%1*8)];if(key&&q){c.save();c.imageSmoothingEnabled=false;paint(c,q);c.restore();f.motionRender281={kind:'walk',frame:Math.floor((f.walkPhase||0)*8)%8,wholeBody:true};return true;}if(step&&!f.weapon&&nativeWalk(c,f)){f.motionRender281={kind:'step',wholeBody:true};return true;}}
let key=null;if(a&&['marcusCombo','hook','oneTwo'].includes(a.name)&&!a.antiAir){if(f.type==='thug'&&!f.weapon)key='marcusPunch';if(f.type==='enforcer'&&a.enemies210)key='brunoPunch';}if(a?.street209&&f.type==='knifeThug'&&f.weapon==='knife'&&a.name==='knife')key='kevinKnife';if(a?.enemies210&&f.type==='biker'&&['chainLash','chainSweep','chainFist','chainFeint210'].includes(a.name))key='bikerChain';if(key){const plan=N.FrankieFrames?.pose(a),n=plan?.phase??attackFrame(a),q=sets[key]?.[n];if(q){c.save();c.imageSmoothingEnabled=false;if(f.hitFlash>0)c.filter='brightness(1.4)';if(key==='bikerChain'&&a.name!=='chainFist'&&a.name!=='chainFeint210')chain(c,f,q,n);paint(c,q);c.restore();f.motionRender281={kind:'attack',move:a.name,frame:n,contact:plan?.contact??n===4,wholeBody:true};return true;}}return previous(c,f,time,scale);};root.EnemyView281={ready,sets,attackFrame,clean};})(window);
