from pathlib import Path
R=Path(__file__).resolve().parents[2]
def update(n,old,new):
 p=R/'dist'/n;s=p.read_text(encoding='utf8');assert s.count(old)==1,(n,old[:60]);p.write_text(s.replace(old,new),encoding='utf8',newline='\n')
update('enemy-feedback-view497.js',"if(f.act){if(['hook','oneTwo','marcusCombo'].includes(f.act.name)&&!f.act.antiAir)return{family:'marcusPunch',index:r.EnemyView281.attackFrame(f.act)};return null;}","""if(f.act){const a=f.act;
 if(a.step209||a.name==='enemyStep210')return{family:'marcusWalk',index:Math.floor((((f.walkPhase||0)%1)+1)%1*8)};
 if(['hook','oneTwo','marcusCombo','punch','uppercut'].includes(a.name))return{family:'marcusPunch',index:r.EnemyView281.attackFrame(a)};
 if(a.name==='streetFeint209')return{family:'marcusPunch',index:[0,1,2,1,0][Math.min(4,Math.floor(a.t/Math.max(.01,a.total)*5))]};
 if(['streetDisarm209','guardRaise210'].includes(a.name))return{family:'marcusPunch',index:0};
 return null;}""")
waiting="""// Settled supports hold a readable stance while the hero is down or choosing a wake response.
// The primary, committed actions, paired actors and actors still approaching retain native behavior.
function wait556(g,e,s){
 const p=g.player,locked=p.hp>0&&(p.down>0||N.Defense496?.wakePending(g));
 const valid=locked&&free(g,e)&&e.id!==s.primary&&!D.prune(g).some(q=>q.enemy===e)&&
  Math.abs(e.x-p.x)<=180&&Math.abs(e.y-p.y)<=65&&
  !g.enemies.some(v=>v!==e&&live(g,v)&&Math.abs(v.x-e.x)<C.bodyClearance&&Math.abs(v.y-e.y)<C.bodyDepth);
 if(!valid){delete e.waiting556;return false;}
 e.waiting556={reason:'settled support awaiting hero wake response',at:g.time};e.walk=0;e.running=false;
 e.dir=Math.sign(p.x-e.x)||e.dir;if(e.crowd303)e.crowd303.moved=false;return true;
}
"""
update('crowd303.js','D.beforeAI=function(g,e,dt){',waiting+'D.beforeAI=function(g,e,dt){')
update('crowd303.js','const p=g.player,anti=', 'if(wait556(g,e,s))return true;const p=g.player,anti=')
# Keep a resolved holding pose out of the post-tick separation projection; entry requires clear spacing.
update('crowd303.js','function separate554(g,e,b,elapsed){','function separate554(g,e,b,elapsed){if(e.waiting556&&(g.player.down>0||N.Defense496?.wakePending(g))&&free(g,e))return false;')
update('crowd303.js','N.Crowd303={separate554,','N.Crowd303={wait556,separate554,')
update('pcbi316.js','definitions[id].campaignOnly&&!N.ConquerCity?.leopardOuting(g)','definitions[id].campaignOnly&&!practice&&!N.ConquerCity?.leopardOuting(g)')
# Keep the same forecast calculation, but yield between bounded chunks in the UI path.
update('environment156.js','$23.UrbanEnvironment156.forecast555=function(source){','function* forecastSteps556(source){')
update('environment156.js','if(i)preview.advance(perHour);','if(i){for(let left=perHour;left>1e-8;){const dt=Math.min(60,left);preview.advance(dt);left-=dt;yield null;}}')
anchor="};\nif(typeof module!=='undefined')module.exports=$23.UrbanEnvironment156;"
api="""}
$23.UrbanEnvironment156.forecast555=function(source){const job=forecastSteps556(source);let q;do{q=job.next();}while(!q.done);return q.value;};
$23.UrbanEnvironment156.forecastAsync556=async function(source,{yieldControl=()=>new Promise(done=>$23.setTimeout(done,0))}={}){
 const job=forecastSteps556(source);let q;do{q=job.next();if(!q.done)await yieldControl();}while(!q.done);return q.value;
};
if(typeof module!=='undefined')module.exports=$23.UrbanEnvironment156;"""
update('environment156.js',anchor,api)
update('phone323.js',"function draw(){panel.replaceChildren();let f;try{f=r.UrbanEnvironment156.forecast555(game.environment156);}catch{panel.append(el('p','World weather is not ready. Start a scene and try again.'));return;}","""async function draw(){const token=String(Number(panel.dataset.forecastRequest556||0)+1);panel.dataset.forecastRequest556=token;
 const alive=()=>panel.dataset.forecastRequest556===token&&r.PhoneUI323.screen==='weather';
 panel.replaceChildren(el('p','Preparing the next 24 hours…'));let f;try{f=await r.UrbanEnvironment156.forecastAsync556(game.environment156,{yieldControl:async()=>{await new Promise(done=>r.setTimeout(done,0));if(!alive())throw Error('Forecast cancelled');}});}catch{if(alive())panel.replaceChildren(el('p','World weather is not ready. Start a scene and try again.'));return;}if(!alive())return;panel.replaceChildren();""")
update('phone323.js',"else if(z6.has(screen)&&", "else if(screen==='weather'&&['arrowdown','arrowup','w','s'].includes(k)){const p=$('[data-content]');p.scrollTop+=['arrowup','w'].includes(k)?-180:180;}else if(z6.has(screen)&&")
# Isolated home-test controls: no normal home, campaign, economy or save path is changed.
update('home-ui327.js',"function end(){", "let windowPreviewOriginal556=null,windowPreviewOpen556=false;\nfunction restoreWindows556(){if(windowPreviewOriginal556){g.environment156=windowPreviewOriginal556;windowPreviewOriginal556=null;}}\nfunction end(){restoreWindows556();windowPreviewOpen556=false;")
update('home-ui327.js',"button(top,'Smartphone · M',phone);", "button(top,'Smartphone · M',phone);if(testSource)button(top,'Window preview',()=>{windowPreviewOpen556=!windowPreviewOpen556;render();});")
update('home-ui327.js',"shell.append(top);canvas=el('canvas');", """shell.append(top);if(testSource&&windowPreviewOpen556){const panel=el('section');panel.setAttribute('role','group');panel.setAttribute('aria-label','Home window weather preview');panel.append(el('p','Temporary window previews in this isolated home test. The original world is restored unchanged.'));
 for(const [label,hour,weather]of [['Day clear preview',12,'clear'],['Night clear preview',23,'clear'],['Day rain preview',12,'heavyRain'],['Night rain preview',23,'heavyRain']])button(panel,label,()=>{windowPreviewOriginal556??=g.environment156;g.environment156=r.UrbanEnvironment156.Environment.load(windowPreviewOriginal556.reproduction(),{replay:true});g.environment156.setOverride({hour,weather,temperatureF:65,intensity:1,clockPaused:true});notice.textContent=label+' active · original world held unchanged.';});
 button(panel,'Restore live world',()=>{restoreWindows556();notice.textContent='Original live world restored.';});shell.append(panel);}canvas=el('canvas');""")
print('Installed bounded Marcus, settled support, practice, responsive forecast and isolated home-preview corrections.')
