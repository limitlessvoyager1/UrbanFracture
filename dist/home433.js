/* Home-only balcony navigation. The campaign, economy and combat remain native. */
(function(r){'use strict';
 const N=r.NeonCombat,H=N.Home338,clamp=N.clamp;
 const old={step:H.step,near:H.near,interact:H.interact,room:H.room,collision:H.collision,diagnostics:H.diagnostics};
 const door={id:'balcony-door',label:'Step onto the balcony',x:2555,y:421};
 const back={id:'bedroom-door',label:'Return to the bedroom',x:116,y:653};
 const chair={id:'balcony-chair',label:'Sit and watch the city',x:760,y:720};
 H.room=function(g){return g.homeNav338?.area==='balcony'?{id:'balcony',name:'Second-storey Balcony'}:old.room(g);};
 H.diagnostics=function(g){const d=old.diagnostics(g);return d?{...d,room:H.room(g).name,near:H.near(g),seated:!!g.homeNav338.balconySeat433}:null;};
 H.collision=function(g,x,y){if(g.homeNav338?.area!=='balcony')return old.collision(g,x,y);if(N.Home434)return N.Home434.balconyCollision(g,x,y);const z=H.radius(g.player);if(x<64+z||x>923-z||y<590+z||y>760-z)return'balcony railing';return x>650-z&&x<890+z&&y>620-z*.6&&y<694+z*.6?'lounge chair':null;};
 H.near=function(g){const s=g.homeNav338;if(!s)return null;if(s.area==='balcony'){if(s.balconySeat433)return {...chair,label:'Stand up'};return [back,chair].find(q=>Math.hypot(g.player.x-q.x,g.player.y-q.y)<58)||null;}if(s.area==='interior'&&s.floor===1&&s.stair==null&&!s.align&&!s.portal&&!s.interaction339&&Math.hypot(g.player.x-door.x,g.player.y-door.y)<58)return door;return old.near(g);};
 H.interact=function(g){const s=g.homeNav338,q=H.near(g);if(q===door){s.balconyReturn433={x:g.player.x,y:g.player.y,dir:g.player.dir};s.area='balcony';s.floor=1;s.camera={x:0,y:240};Object.assign(g.player,{x:150,y:710,prevX:150,prevY:710,walk:0,dir:1});if(!s.visited.includes('balcony'))s.visited.push('balcony');return true;}if(s?.area==='balcony'){if(s.balconySeat433){delete s.balconySeat433;Object.assign(g.player,{x:700,y:728,walk:0});return true;}if(q===back){s.area='interior';s.floor=1;Object.assign(g.player,s.balconyReturn433||{x:2555,y:421,dir:-1},{walk:0});s.camera={x:clamp(g.player.x-480,0,2060),y:g.player.y-415};return true;}if(q===chair){s.balconySeat433=true;Object.assign(g.player,{x:760,y:704,dir:-1,walk:0});return true;}return false;}return old.interact(g);};
 H.step=function(g,dt,input={}){const s=g.homeNav338;if(!s)return old.step(g,dt,input);dt=clamp(dt,0,.05);
  // Home exploration advances the same environment engine. Options/phone pause
  // already gates this step in HomeUI327; explicit clock overrides stay native.
  // A retained NPC-state flag is not a clock owner. This home-step chain is
  // the sole current world advance, including while seated or on the balcony.
  r.UrbanEnvironment156.advanceWorld156(g,dt,'home');
  if(s.area!=='balcony')return old.step(g,dt,input);
  const p=g.player;s.elapsed+=dt;s.steps++;p.prevX=p.x;p.prevY=p.y;s.blocked=null;
  if(s.balconySeat433){p.walk=0;return true;}
  const dx=(!!input.right)-(!!input.left),dy=(!!input.down)-(!!input.up),n=Math.hypot(dx,dy),running=!!input.run,speed=H.walkSpeed(p)*(running?300/185:1);
  if(n){const x=p.x+dx/n*speed*dt,y=p.y+dy/n*speed*.68*dt;let b=H.collision(g,x,p.y);if(!b)p.x=x;else s.blocked=b;b=H.collision(g,p.x,y);if(!b)p.y=y;else s.blocked=b;if(dx)p.dir=Math.sign(dx);}
  H.gait(p,Math.hypot(p.x-p.prevX,p.y-p.prevY),running);s.camera.x=0;s.camera.y=240;return true;
 };
 r.Home433=N.Home433={version:433,door,back,chair,adultHeight:216};
})(globalThis);
