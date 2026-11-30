/* Art-registered home floor, rail, gait and explicit chair transitions. */
(function(r){'use strict';const N=r.NeonCombat,H=N.Home338,clamp=N.clamp;
 const stairArt={x:2624,y:240,w:326,h:844.8};
 const raw=[[150,1400],[270,1347],[350,1288],[416,1220],[493,1162],[563,1104],[639,1051],[713,996],[786,951],[900,874],[738,813],[665,756],[594,701],[521,644],[449,591],[379,536],[305,484],[233,438],[150,400]];
 const path=raw.map(([x,y],i)=>({x:i===0||i===raw.length-1?2670:2624+x*326/1024,y:i===0?1010:i===raw.length-1?460:240+y*.55}));
 function stairPoint(u){const y=1010-550*clamp(u,0,1);let i=1;while(i<path.length-1&&path[i].y>y)i++;const a=path[i-1],b=path[i],t=clamp((a.y-y)/(a.y-b.y),0,1);return{x:a.x+(b.x-a.x)*t,y};}
 function floorCollision(g,x,y){const s=g.homeNav338;if(s?.area!=='interior'||s.stair!=null)return null;const z=H.radius(g.player);if(y<(s.floor?355:884)+z)return'floor back edge';if(x>2630&&Math.abs(y-(s.floor?460:1010))>25)return'stairwell railing';return null;}
 function balconyCollision(g,x,y){const z=H.radius(g.player),back=x<230?716-(x-64)*83/166:633;
  if(x<64+z||x>923-z||y<back+z*.6||y>760-z)return'balcony railing';
  if(x>135-z&&x<245+z&&y<689+z*.6)return'balcony planter';
  return x>650-z&&x<904+z&&y>636-z*.6&&y<710+z*.6?'lounge chair':null;
 }
 const sofa={approach:{x:900,y:925},feetY:905};
 const replacements={
  'command-desk':[30,760,670,140],'command-chair-left':[230,845,94,58],'command-chair-right':[430,845,94,58],
  'lounge-sofa-left':[820,740,230,140],'lounge-sofa-right':[1180,740,245,149],'coffee-table':[970,810,257,83],
  'kitchen-island':[1540,760,335,140],'refrigerator':[1900,740,100,140],'delivery-shelves':[2030,750,260,140],'coat-rack':[2610,780,65,110]
 };
 for(const q of H.furniture){const v=replacements[q.id];if(v)[q.x,q.y,q.w,q.h]=v;}
 const terminal=N.HomeCompletion431.objects.find(q=>q.id==='command-terminal');terminal.y=935;
 Object.assign(N.Home433.back,{x:116,y:716});Object.assign(N.Home433.chair,{x:735,y:735});
 const old={step:H.step,interact:H.interact};
 H.interact=function(g){const s=g.homeNav338;if(s?.area!=='balcony')return old.interact(g);
  if(s.chair434){if(s.chair434.phase!=='seated')return false;s.chair434.phase='rising';return true;}
  if(H.near(g)?.id==='balcony-chair'){s.chair434={phase:'approach',progress:0};g.player.walk=0;return true;}
  const result=old.interact(g);if(s.area==='balcony'&&g.player.y<700)Object.assign(g.player,{x:150,y:710,prevX:150,prevY:710});return result;
 };
 H.step=function(g,dt,input={}){const s=g.homeNav338;if(!s)return old.step(g,dt,input);const q=s.chair434,p=g.player;dt=clamp(dt,0,.05);
  if(q){
   if(q.phase==='approach'){const dx=720-p.x,dy=735-p.y;if(Math.hypot(dx,dy)>3)return old.step(g,dt,{left:dx< -1,right:dx>1,up:dy< -1,down:dy>1});Object.assign(p,{x:720,y:735,prevX:720,prevY:735,dir:-1});s.balconySeat433=true;q.phase='lowering';}
   old.step(g,dt,{});p.running=false;
   if(q.phase==='lowering'){q.progress=Math.min(1,q.progress+dt/1.1);if(q.progress===1)q.phase='seated';}
   else if(q.phase==='rising'){q.progress=Math.max(0,q.progress-dt/1.1);if(q.progress===0){delete s.chair434;delete s.balconySeat433;Object.assign(p,{x:720,y:735,prevX:720,prevY:735});}}
   return true;
  }
  return old.step(g,dt,input);
 };
 r.Home434=N.Home434={version:434,stairArt,path,stairPoint,floorCollision,balconyCollision,sofa,walkSpeed:185,runSpeed:300};
})(globalThis);
