/* Front hold + away Attack: retained right/left slams, hard downward release. */
(function(r){'use strict';const N=r.NeonCombat,O=N.Orion205,F=N.Forest125,D=r.Orion391Data,{clamp}=N;
const old=O.advancePair;
function index(frame){let n=0;while(n+1<D.at.length&&frame>=D.at[n+1])n++;return n;}
function sample(frame){const n=index(frame),j=Math.min(23,n+1),u=clamp((frame-D.at[n])/Math.max(1,D.at[j]-D.at[n]),0,1),a=D.frames[n].hand,b=D.frames[j].hand;return{index:n,hand:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};}
function angle(f){const q=[[0,0],[10,-.1],[34,-Math.PI/2],[38,-Math.PI/2],[46,0],[56,Math.PI/2],[59,Math.PI/2],[69,0],[73,-.8],[76,-Math.PI/2]];let n=0;while(n+1<q.length&&f>=q[n+1][0])n++;const a=q[n],b=q[Math.min(n+1,q.length-1)],u=clamp((f-a[0])/Math.max(1,b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*u;}
O.advancePair=function(g,p,a,dt){if(a.kind205!=='robo')return old(g,p,a,dt);const v=a.victim;if(!O.valid(g,v)){O.clean(g,a,true);return true;}const f=a.t*60,ps=F.scale(p),s=sample(f);a.multislam391=true;p.orionPose205=['grapple',f<34?2:f<42?6:f<59?7:f<73?2:f<85?5:15];
 if(!a.grounded205){let hx=s.hand[0],hy=s.hand[1],an=angle(f);
  // Preserve a continuous independent enemy trajectory after the low release.
  if(f>=73){const start=D.frames[19].hand,u=clamp((f-73)/3,0,1);hx=start[0]+(75-start[0])*u;hy=start[1]+(-16*F.scale(v)/(ps*O.verticalScale(p))-start[1])*u;an=-.8+(-Math.PI/2+.8)*u;if(!a.released205){if(p.hold?.victim===v)g.release(p);a.released205=true;g.event('orionThrowRelease391',{victim:v.id});}}
  // O.hold uses the shared119 pair session, native plane/bounds and victim art.
  O.hold(g,a,hx,hy,an);a.pair391={...v.pairVisual};a.grip391={...a.grip228};
 }
 for(let i=0;i<a.def228.hits.length;i++){const[at,damage]=a.def228.hits[i];O.once(a,'robo'+i,at,()=>{O.hit(g,a,v,damage,'robo'+i,{paired:true});if(i<2){const x=p.x+a.dir205*(i?-65:65)*ps;for(const e of g.enemies.filter(e=>e!==v&&O.valid(g,e)&&!e.down&&Math.abs(e.x-x)<75&&Math.abs(e.y-a.groundY)<24).slice(0,2))O.hit(g,a,e,5,'robosecondary'+i);}else{const x=clamp(p.x+a.dir205*75*ps,g.bounds.min+12,g.bounds.max-12);O.ground(g,a,x);v.grappleZ=v.grappleAngle=v.grapplePivot=0;}g.event('powerSlam');g.event('orionSlam391',{victim:v.id,impact:i+1,side:i===1?-a.dir205:a.dir205,frame:at,damage});});}
 return true;};
// Shared paired-motion clears its presentation on release. Keep this move's
// independent descending body until its own floor contact, never an idle pose.
const tick=N.Brawler.prototype.tick;N.Brawler.prototype.tick=function(dt,input={}){const a=this.player.act,out=tick.call(this,dt,input);if(a===this.player.act&&a?.multislam391&&!a.cleaned205&&!a.grounded205&&a.victim?.forestLock125===a&&a.pair391)a.victim.pairVisual={...a.pair391};return out;};
N.Orion391={version:391,index,sample,angle,release:73,contacts:[34,56,76],input:'front grab + away + attack'};
})(globalThis);
