/* Existing developer dashboard: keyboard, visible fallback and controller entry. */
(function(root){'use strict';let overlay=false,panel=false,game,lastRefresh=0,ui;const A=root.NeonCombat.Audit135;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
function save(format){if(!game)return;const data=format==='json'?JSON.stringify(A.report(game),null,2):A.csv(game),blob=new Blob([data],{type:format==='json'?'application/json':'text/csv'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`combat135-${game.player.type}-${Math.floor(game.time)}.${format}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function dashboard(){
 if(!ui){
  ui=document.createElement('section');
  ui.className='uf-developer';
  ui.setAttribute('aria-label','Developer menu');
  ui.innerHTML=`<style>
  .uf-developer{position:fixed;right:12px;top:12px;width:min(680px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box;background:#0c1725;color:#e6f0fa;padding:0 18px 18px;border:1px solid #416175;border-radius:12px;z-index:11000;font:14px/1.45 system-ui,sans-serif;box-shadow:0 12px 40px #0008}
  .uf-developer [hidden]{display:none!important}
  .uf-developer [data-tools288]{display:block;position:sticky;top:0;z-index:3;background:#0c1725;padding:14px 0 10px;border-bottom:1px solid #324459}
  .uf-developer h2,.uf-developer h3,.uf-developer p{margin:0 0 10px}
  .uf-developer h2{font-size:21px}
  .uf-developer h3{font-size:16px}
  .uf-developer button,.uf-developer select,.uf-developer input[type=number]{font:inherit;color:inherit;background:#1a2a3d;border:1px solid #496479;border-radius:5px;padding:5px 8px;max-width:100%;box-sizing:border-box}
  .uf-developer button,.uf-developer summary{cursor:pointer}
  .uf-developer nav,.uf-developer [data-actions]{display:flex;flex-wrap:wrap;gap:6px 8px}
  .uf-developer nav{margin-top:10px}
  .uf-developer nav [aria-pressed=true]{background:#70dfce;color:#0c1725;border-color:#70dfce}
  .uf-developer [data-area]{padding-top:14px;min-width:0}
  .uf-developer details{margin:0 0 10px}
  .uf-developer details>summary{font-weight:650;margin-bottom:8px}
  .uf-developer section[data-practice282]{background:#132337;border:1px solid #314c62;border-radius:8px;padding:14px;margin-bottom:12px}
  .uf-developer [data-scene284],.uf-developer [data-hero282]{display:block;width:100%;margin-top:4px}
  .uf-developer [data-rows282]>p{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
  .uf-developer [data-practice-settings]{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:14px 0}
  .uf-developer [data-start282]{display:inline-block;background:#70dfce;color:#0c1725;text-decoration:none;border-radius:6px;padding:7px 12px;font-weight:700;margin:0 0 8px}
  .uf-developer [data-start282][aria-disabled=true]{opacity:.45;cursor:not-allowed}
  .uf-developer [data-note282],.uf-developer [data-saved288]{color:#b8c9da;font-size:13px}
  .uf-developer [data-saved288]{margin:8px 0 0}
  .uf-developer pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:42vh;overflow:auto}
  .uf-developer #precision265{max-width:100%;overflow:auto}
  .uf-developer #precision265 [data-links]{display:flex;flex-wrap:wrap;gap:8px 14px}
  </style>
  <header data-tools288>
    <h2>Developer menu</h2>
    <div data-actions><button type="button" data-saveclose288>Save &amp; Close</button><button type="button" data-close>Close</button></div>
    <p data-saved288 role="status" hidden></p>
    <nav aria-label="Developer tools">
      <button type="button" data-tab="practice" aria-pressed="true">Practice</button>
      <button type="button" data-tab="playback" aria-pressed="false">Playback &amp; Labs</button>
      <button type="button" data-tab="combat" aria-pressed="false">Combat &amp; AI</button>
      <button type="button" data-tab="world" aria-pressed="false">World &amp; Gunner</button>
    </nav>
  </header>
  <div data-area="practice"></div>
  <div data-area="playback" hidden></div>
  <div data-area="combat" hidden>
    <div data-inspectors></div>
    <details><summary>Combat report &amp; export</summary>
      <p>F8 toggles collision outlines. F10 compares saved reports.</p>
      <div data-actions><button type="button" data-save="json">Export JSON</button><button type="button" data-save="csv">Export CSV</button></div>
      <pre data-audit135></pre><div data-events></div>
    </details>
  </div>
  <div data-area="world" hidden></div>`;
  ui.onclick=e=>{
   const action=e.target.dataset;
   if(action.tab){
    for(const button of ui.querySelectorAll('[data-tab]'))button.setAttribute('aria-pressed',String(button===e.target));
    for(const area of ui.querySelectorAll('[data-area]'))area.hidden=area.dataset.area!==action.tab;
    ui.scrollTop=0;
   }
   if(action.save)save(action.save);
   if(e.target.hasAttribute('data-saveclose288')){
    try{root.PanelOptions288?.save(game,ui);panel=false;ui.hidden=true;root.NeonDeveloperBridge288?.resume();}
    catch(error){const message=ui.querySelector('[data-saved288]');message.hidden=false;message.textContent='Could not save: '+error.message;}
   }
   if(e.target.hasAttribute('data-close')){panel=false;ui.hidden=true;}
  };
  document.body.append(ui);
 }
 ui.hidden=!panel;
 if(!panel||!game)return;
 const practice=ui.querySelector('[data-area="practice"]'),combat=ui.querySelector('[data-inspectors]'),world=ui.querySelector('[data-area="world"]');
 root.PracticeUI278?.mount(practice,game);
 root.PanelOptions288?.restore(game,ui);
 root.PlayerResourcesUI340?.mount(practice,game);
 const resources=practice.querySelector('[data-player-resources340]');
 if(resources&&practice.lastElementChild!==resources){resources.open=false;practice.append(resources);}
 root.PrecisionLab265?.mount(ui.querySelector('[data-area="playback"]'));
 root.AIInspector288?.mount(combat,game);
 root.StatsUI266?.mount(combat,game);
 root.ReactionUI274?.mount(combat,game);
 root.UrbanEnvironmentUI156?.mount(world,game);
 root.GunnerTacticsUI173?.dashboard(world,game);
 const r=A.report(game);ui.querySelector('[data-audit135]').textContent=JSON.stringify({reactions274:r.reactions274,hydro243:r.hydro243,stabilization241:r.stabilization241,prison224:r.prison224,grabs223:r.grabs223,encounters222:r.encounters222,aidan221:r.aidan221,gus219:r.gus219,risingBlade187:r.risingBlade187,nikoCounters186:r.nikoCounters186,shield181:r.shield181,broxton179:r.broxton179,forest177:r.forest177,gunner:r.gunner173,quality:r.quality169,smartDirector:r.director148,balance:r.balance143,live:r.live142,reinaRepair:r.reinaRepair147,hero:r.hero,difficulty:r.difficulty,director:r.director,seconds:+r.duration.toFixed(1),counts:r.counts,unableSeconds:+r.unableToActSeconds.toFixed(2),maxSimultaneous:r.maxSimultaneous,encounters:r.encounters,droppedEvents:r.droppedEvents},null,2);ui.querySelector('[data-events]').innerHTML=r.events.filter(e=>e.type==='hitAttempt'&&e.damage>0).slice(-12).reverse().map(e=>`<p>${e.time}s ${escape(e.source?.name||e.source?.type||'environment')} → ${escape(e.target?.name||e.target?.type)} ${escape(e.attack)}: ${e.damage} · ${escape(e.playerState||'')} · simultaneous ${e.simultaneous??''}</p>`).join('');}
addEventListener('keydown',e=>{if(globalThis.HomeUI327?.openState){globalThis.HomeUI327.key(e);e.stopImmediatePropagation();return;}if(globalThis.PhoneUI323?.openState){PhoneUI323.key(e);return;}if(e.code==='F9'||e.key==='F9'){e.preventDefault();e.stopImmediatePropagation?.();if(!e.repeat){panel=!panel;dashboard();}return;}if(e.target.matches?.('input,textarea,select'))return;if(e.code==='F8'){e.preventDefault();overlay=!overlay;}},true);
function draw(c,g){game=g;root.AIInspector288?.refresh();root.PrecisionLab265?.refresh();root.StatsUI266?.render();if(panel&&(g.time-lastRefresh>.2||g.time<lastRefresh)){lastRefresh=g.time;dashboard();}if(!overlay)return;const p=g.player,cam=g.camera;c.save();const ds=c.canvas.width/960;c.setTransform(ds,0,0,ds,0,0);c.font='10px monospace';c.lineWidth=1;const line=(text,x,y,color='#dffff6')=>{c.fillStyle='#04111de8';c.fillRect(x-2,y-10,c.measureText(text).width+4,12);c.fillStyle=color;c.fillText(text,x,y);};
for(const e of [p,...g.enemies]){if(e.x<cam-180||e.x>cam+1140||e.fade===0)continue;const b=root.NeonCombat.Combat134.box(e,g),x=e.x-cam,a=e.act,arm=root.NeonCombat.DragonTail121.armor(e,g.time);c.strokeStyle=e===p?'#6effdb':'#ffb16d';c.strokeRect(b.left-cam,b.top,b.right-b.left,b.bottom-b.top);c.beginPath();c.moveTo(x,e.y);c.lineTo(x+e.dir*28,e.y);c.stroke();line(`${e.name||e.type} #${e.id} ${e.dir>0?'→':'←'} Δlane ${Math.abs(e.y-p.y).toFixed(1)}`,x-70,e.y-177);line(`${a?.name||'idle'} ${A.phase(a)} ${((a?.t||0)*60).toFixed(1)}f`,x-70,e.y-165);line(`armor:${arm} inv:${(e.inv||0).toFixed(2)} wake:${(e.wakeInv||0).toFixed(2)} target:${e===p?g.targetEnemy?.id??'auto':p.id}`,x-70,e.y-153);
if(!a)continue;if(a.powerbomb136){const b=root.NeonCombat.Powerbomb136.landing(g,a);c.strokeStyle=a.impacted136?'#ff4e72':'#ffdc6c';c.strokeRect(b.left-cam,b.top,b.right-b.left,b.bottom-b.top);c.beginPath();c.ellipse(b.x-cam,b.y,a.shockRadius136,a.shockRadius136*.24,0,0,Math.PI*2);c.stroke();line('POWERBOMB: body first / shock second',b.left-cam,b.bottom+14);continue;}const active=A.phase(a)==='active';c.strokeStyle=active?'#ff4e72':'#ffdc6c88';c.setLineDash(active?[]:[4,3]);if(e===p&&a.reina134){const points=root.NeonCombat.Audit135.reinaSegment(g,a),f=a.t*60,[lo,hi]=A.reinaLive[a.combo-1];c.strokeStyle=A.phase(a)==='active'?'#ff4e72':'#ffdc6c';c.beginPath();c.moveTo(points[0].x-cam,points[0].y);for(const t of points.slice(1))c.lineTo(t.x-cam,t.y);c.stroke();}else if(a.knife134){c.beginPath();const [s,t]=a.knife134.blade;c.moveTo(s.x-cam,s.y);c.lineTo(t.x-cam,t.y);c.stroke();}else{let reach=a.reach||65,lane=e===p?32:e.type==='enforcer'?30:24,back=e.type==='enforcer'?22:15;if(e.type==='enforcer'&&['hook','oneTwo','frontKick'].includes(a.name))reach=Math.max(reach,a.name==='frontKick'?120:105);if(a.antiAir){back=35;lane=30;}if(a.name==='clinch'||a.name==='bombGrab'){reach=e.type==='enforcer'?68:46;back=reach;lane=e.type==='enforcer'?30:22;}if(a.name==='taserGrab'){reach=back=56;lane=23;}if(a.bruno102){reach=112;back=22;lane=32;}if(a.times101){reach=a.reach||142;back=22;lane=32;}if(a.name==='gunFire'){reach=e.dir>0?g.camera+960-e.x:e.x-g.camera;back=0;lane=16;}const left=e.dir>0?e.x-back:e.x-reach;c.strokeRect(left-cam,e.y-lane,reach+back,lane*2);line('logical contact zone (ground plane)',left-cam,e.y+lane+12,'#ffdc6c');}c.setLineDash([]);}
if(p.type==='forest'&&root.NeonCombat.Forest177){const q=root.NeonCombat.Forest177.debug(g);line('FOREST '+q.combatState+' · '+(q.move||'no grapple')+' · recovery '+q.recoveryFrames+'f',10,139,q.protected?'#8effb7':'#ffcc8b');}if(root.NeonCombat.Director148){const d=root.NeonCombat.Director148.debug(g);line(`AI pressure ${d.reserved}/${d.budget} · primary ${d.primary??'none'} · secondary ${d.secondary??'none'}`,10,154);}
line('F8: predicates + anatomical contact references · F9: report / export · red active / yellow pending',10,170);const s=A.init(g),recent=s.traces.filter(t=>g.time-t.time<.7).slice(-4);recent.forEach((t,i)=>line(`${t.source?.name||t.source?.type||'?'}→${t.target?.name||t.target?.type||'?'} ${t.attack}: ${t.connected?'HIT '+t.damage:t.reason} Δ${t.depth?.toFixed(1)??'?'}`,12,188+i*14,t.connected?'#74ffb0':'#ffd19b'));c.restore();}
root.NeonCombatAuditView135={draw,export:save,close(){panel=false;if(ui)ui.hidden=true;},toggle:()=>{overlay=!overlay;},dashboard:()=>{panel=!panel;dashboard();}};
})(globalThis);
