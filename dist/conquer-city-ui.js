(function(root){
'use strict';
const K=root.ConquerCity;
function mount(g,bridge){
 const header=document.querySelector('main > header');
 const hero=document.querySelector('.hero-select'),hud=document.querySelector('#cabinet'),pause=document.querySelector('#pauseLayer > div');
 if(!hero||!hud||!pause)return null;
 const panel=document.createElement('section');
 panel.className='city-campaign-picker';
 panel.setAttribute('aria-label','Campaign selection');
 panel.innerHTML=`<div class="city-campaign-tabs"><button type="button" data-campaign="save">Save the City</button><button type="button" data-campaign="conquer">Conquer the City</button><small>L2 · Change campaign</small></div><p data-campaign-description></p>
 <div data-city-roster hidden>
  <div class="city-roster-art"><img data-costume-art src="assets/kiyomi-city/kiyomi.webp" width="320" height="440" alt="Kiyomi in Syndicate Uniform"></div>
  <div><h2>Syndicate Operatives</h2><img data-costume-portrait src="assets/kiyomi-city/portrait.webp" width="80" height="80" alt="Kiyomi portrait"><button type="button" data-kiyomi aria-pressed="true"><strong>Kiyomi</strong><br>Aggressive martial arts</button>
   <p>${K.actors.kiyomi.description}</p><fieldset class="city-costumes"><legend>Costume</legend>${K.actors.kiyomi.costumes.map(id=>'<button type="button" data-costume="'+id+'" aria-pressed="false">'+K.costumeFor(id).name+'</button>').join('')}</fieldset><p>Movement and combat settings are provisional.</p>
   <button type="button" data-launch>Enter headquarters</button><button type="button" data-continue>Continue headquarters</button>
  </div>
 </div>`;
 if(header)header.after(panel);
 else hero.before(panel);
 const style=document.createElement('style');
 style.textContent=`.city-campaign-picker{margin:14px 0;padding:14px;border:1px solid #5a4a49;border-radius:10px;background:#14141d;color:#f6f0ec}.city-campaign-picker[hidden],.hero-select[hidden],.city-campaign-picker [hidden],[data-city-ui][hidden],.city-notoriety[hidden],.city-dev[hidden]{display:none!important}.city-campaign-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.city-campaign-tabs [aria-pressed=true]{border-color:#d4af67;outline:1px solid #d4af67}.city-campaign-tabs small{color:#d8c9c1}.city-campaign-picker [data-city-roster]{display:grid;grid-template-columns:minmax(140px,1fr) 1fr;gap:18px;margin-top:14px;align-items:center;padding:16px;background:linear-gradient(120deg,#181c26,#3b1725);border:1px solid #805765;border-radius:8px}.city-roster-art img{display:block;width:100%;height:auto;max-height:360px;object-fit:contain}.city-campaign-picker [data-city-roster] button{margin:4px 4px 4px 0}.city-costumes{border:0;padding:0;margin:12px 0}.city-costumes button[aria-pressed=true]{outline:1px solid #d4af67;color:#fff2cc}.city-notoriety{margin:8px 0;padding:10px 14px;background:#181723;border:1px solid #5a4a49;color:#fff;border-radius:8px}.city-notoriety ol{display:flex;gap:5px;padding:0;list-style:none;margin:8px 0 0}.city-notoriety li{flex:1;height:6px;border:1px solid #61606c;border-radius:4px}.city-notoriety li[data-filled]{background:var(--city-alert)}.city-notoriety.flash{animation:city-alert-flash .35s ease-out}@keyframes city-alert-flash{50%{border-color:#f9d08a;background:#392836}}.city-dev{background:#1a1722;padding:10px;color:#fff;border:1px solid #7a636b;border-radius:8px}.city-dev label,.city-dev button{margin:4px}.city-dev input{width:65px}.city-dev output{display:block;margin:8px 0;white-space:pre-wrap}@media(max-width:570px){.city-campaign-picker [data-city-roster]{grid-template-columns:1fr}.city-roster-art img{max-height:270px}}`;
 document.head.append(style);
 const banner=document.createElement('section');
 banner.className='city-notoriety';banner.hidden=true;
 banner.setAttribute('aria-label','Notoriety');
 banner.innerHTML='<strong aria-live="polite"></strong> <span></span><ol aria-label="Five alert levels"></ol>';
 hud.before(banner);
 const directory=document.createElement('details');
 directory.className='city-notoriety';directory.hidden=true;
 directory.innerHTML='<summary>Base directory</summary><p data-city-here></p><p data-city-doors></p><dl></dl>';
 banner.after(directory);
 for(const room of K.facilities()){
  const term=document.createElement('dt'),desc=document.createElement('dd');
  term.textContent=room.name;desc.textContent=room.purpose;
  directory.querySelector('dl').append(term,desc);
 }
 K.notoriety.levels.forEach((x,i)=>{
  const li=document.createElement('li');li.setAttribute('aria-label','Alert '+(i+1)+' · '+x.name);banner.querySelector('ol').append(li);
 });
 const saveBtn=document.createElement('button'),returnBtn=document.createElement('button'),devBtn=document.createElement('button');
 const districts=document.createElement('fieldset');
 districts.dataset.cityUi='';districts.hidden=true;
 const districtTitle=document.createElement('legend');
 districtTitle.textContent='Deploy to district';
 districts.append(districtTitle);
 for(const [key,stage] of Object.entries({...root.SyndicateBase.fieldRooms,...K.specialDistricts})){
  const b=document.createElement('button');
  b.type='button';b.textContent=stage.title;
  b.onclick=()=>{if(K.deploy(g,key)){bridge.resume();sync();}};
  districts.append(b);
 }
 const bossReview=document.createElement('fieldset');
 bossReview.dataset.cityUi='';
 const reviewTitle=document.createElement('legend');
 reviewTitle.textContent='Defector boss practice';
 bossReview.append(reviewTitle);
 const arena=document.createElement('select');
 arena.setAttribute('aria-label','Defector practice arena');
 for(const [value,label] of [['bunker','Open arena'],['brig','Confined arena']]){
  const option=document.createElement('option');option.value=value;option.textContent=label;arena.append(option);
 }
 bossReview.append(arena);
 for(const [id,profile] of Object.entries(root.NeonCombat.Defectors543?.profiles??{})){
  const b=document.createElement('button');
  b.type='button';b.textContent=profile.name;
  b.onclick=()=>{if(root.NeonCombat.Defectors543.startReview(g,id,arena.value)){bridge.resume();sync();}};
  bossReview.append(b);
 }
 const fieldReturn=document.createElement('button');
 fieldReturn.type='button';fieldReturn.dataset.cityUi='';fieldReturn.hidden=true;
 fieldReturn.textContent='Return to headquarters';
 fieldReturn.onclick=()=>{if(K.returnHQ(g)){bridge.resume();sync();}};
 const fieldRetry=document.createElement('button');
 fieldRetry.type='button';fieldRetry.dataset.cityUi='';fieldRetry.hidden=true;
 fieldRetry.textContent='Retry federal response';
 fieldRetry.onclick=()=>{if(K.retryDistrict(g)){bridge.resume();sync();}};
 const rivals=document.createElement('fieldset');
 rivals.dataset.cityUi='';rivals.hidden=true;
 const rivalTitle=document.createElement('legend');
 rivalTitle.textContent='Rival blade encounters';
 rivals.append(rivalTitle);
 for(const [id,label] of [['harrow','Harrow'],['wraith','Wraith'],['pair','Harrow & Wraith']]){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;
  b.onclick=()=>{if(root.NeonCombat.RivalBlades.start(g,id)){bridge.resume();sync();}};
  rivals.append(b);
 }
 const bulkheads=document.createElement('fieldset');
 bulkheads.dataset.cityUi='';bulkheads.hidden=true;
 const bulkheadsTitle=document.createElement('legend');
 bulkheadsTitle.textContent='The Bulkheads';
 bulkheads.append(bulkheadsTitle);
 const B=root.NeonCombat.Bulkheads;
 for(const [id,members] of Object.entries(B?.encounters??{})){
  const b=document.createElement('button');
  b.type='button';
  b.textContent=members.length===3?'Full crew':members.map(key=>B.profiles[key].name).join(' & ');
  b.onclick=()=>{if(B.start(g,id)){bridge.resume();sync();}};
  bulkheads.append(b);
 }
 const heroBosses=document.createElement('fieldset');
 heroBosses.dataset.cityUi='';heroBosses.hidden=true;
 const challengeTitle=document.createElement('legend');
 challengeTitle.textContent='Hero Boss Challenges';
 heroBosses.append(challengeTitle);
 const H=root.NeonCombat.HeroBosses;
 for(const [id,profile] of Object.entries(H?.profiles??{})){
  const b=document.createElement('button');
  b.type='button';b.textContent=profile.name;
  b.onclick=()=>{if(H.start(g,id)){bridge.resume();sync();}};
  heroBosses.append(b);
 }
 const hitchPay=document.createElement('button');
 hitchPay.type='button';hitchPay.dataset.cityUi='';hitchPay.hidden=true;
 hitchPay.textContent='Pay $4,500 to leave holding';
 hitchPay.onclick=()=>{if(root.NeonCombat.Hitch.pay(g)){bridge.resume();sync();}};
 pause.append(hitchPay);
 pause.append(districts,bossReview,rivals,bulkheads,heroBosses,fieldRetry,fieldReturn);
 for(const b of [saveBtn,returnBtn,devBtn]){b.type='button';b.hidden=true;b.dataset.cityUi='';pause.append(b);}
 saveBtn.textContent='Save headquarters';returnBtn.textContent='Return to character selection';devBtn.textContent='Notoriety diagnostics';
 const dev=document.createElement('div');dev.className='city-dev';dev.hidden=true;
 dev.innerHTML='<h3>Campaign diagnostics</h3><output aria-live="polite"></output><label>Exact score <input type="number" min="0" max="100" value="0"></label><button type="button" data-score>Set score</button><button type="button" data-minus>−10</button><button type="button" data-plus>+10</button><button type="button" data-reset>Reset Notoriety</button><div data-alerts></div>';
 pause.append(dev);
 let mode=K.SAVE,alertSeen=0,scoreSeen=-1,roomSeen='',controllerEdge='',lastHero=null,selectedCostume=K.defaultCostume;
 const saveTab=panel.querySelector('[data-campaign=save]'),ctab=panel.querySelector('[data-campaign=conquer]');
 const roster=panel.querySelector('[data-city-roster]'),card=panel.querySelector('[data-kiyomi]');
 const costumeButtons=[...panel.querySelectorAll('[data-costume]')];
 const artwork=panel.querySelector('[data-costume-art]'),portrait=panel.querySelector('[data-costume-portrait]');
 function selectCostume(id){
  const costume=K.costumeFor(id);
  selectedCostume=id;
  artwork.src='assets/kiyomi-city/'+costume.art;
  artwork.alt='Kiyomi in '+costume.name;
  portrait.src='assets/kiyomi-city/'+costume.portrait;
  for(const button of costumeButtons)button.setAttribute('aria-pressed',String(button.dataset.costume===id));
 }
 for(const button of costumeButtons)button.onclick=()=>selectCostume(button.dataset.costume);
 selectCostume(selectedCostume);
 const launch=panel.querySelector('[data-launch]'),load=panel.querySelector('[data-continue]');
 const choose=(id,focus=false)=>{
  mode=id;
  panel.querySelector('[data-campaign-description]').textContent=id===K.SAVE
   ?'Fight the Syndicate, protect the city, and dismantle its criminal operations.'
   :'Rise through the Syndicate, expand its influence, and overcome those who oppose its control.';
  hero.hidden=id===K.CONQUER;
  roster.hidden=id!==K.CONQUER;
  bridge.titleMode(id);
  saveTab.setAttribute('aria-pressed',String(id===K.SAVE));
  ctab.setAttribute('aria-pressed',String(id===K.CONQUER));
  load.hidden=!K.read();
  launch.disabled=!bridge.ready();
  if(focus)(id===K.CONQUER?card:saveTab).focus();
 };
 function begin(resume){
  if(!bridge.ready())return;
  const data=resume?K.read():null;
  if(resume&&!data)return;
  lastHero=g.selectedHero==='kiyomi'?lastHero:g.selectedHero;
  if(!bridge.start(data,selectedCostume))return;
  if(data)selectCostume(data.campaign.costume);
  panel.hidden=true;
  hero.hidden=true;
  sync();
 }
 saveTab.onclick=()=>choose(K.SAVE);
 ctab.onclick=()=>choose(K.CONQUER);
 launch.onclick=()=>begin(false);
 load.onclick=()=>begin(true);
 saveBtn.onclick=()=>{saveBtn.textContent=K.save(g)?'Headquarters saved':'Save unavailable';};
 returnBtn.onclick=()=>{
  if(!K.save(g)){saveBtn.textContent='Save unavailable';}
  bridge.leave(lastHero);
  panel.hidden=false;dev.hidden=true;choose(K.CONQUER,true);sync();
 };
 devBtn.onclick=()=>{dev.hidden=!dev.hidden;refreshDev();};
 const change=delta=>{K.change(g,delta,{source:'developer',developer:true});sync();};
 const set=n=>{if(Number.isFinite(n))change(n-K.context(g).score);};
 dev.querySelector('[data-score]').onclick=()=>set(dev.querySelector('input').valueAsNumber);
 dev.querySelector('[data-minus]').onclick=()=>change(-10);
 dev.querySelector('[data-plus]').onclick=()=>change(10);
 dev.querySelector('[data-reset]').onclick=()=>set(0);
 K.notoriety.levels.forEach((row,i)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent='Alert '+(i+1);b.onclick=()=>set(row.min);
  dev.querySelector('[data-alerts]').append(b);
 });
 function refreshDev(){
  if(dev.hidden||!K.safe(g))return;
  const d=K.context(g),c=g.campaignCity.lastChange;
  dev.querySelector('output').textContent=[
   `${root.SyndicateBase.headquarters[g.syndicateBase.key].name} · Safe zone · Faction ${d.faction}`,
   'Hostiles '+g.enemies.length+' · Queued '+g.pending.length+' · AI admission disabled',
   `Score ${d.score} · Alert ${d.alert} · Mission ${d.mission??'None'}`,
   `Animation ${g.player.act?.name??(g.player.jump?'jump':g.player.walk?'movement':'idle')}`,
   c?`Last change ${c.before} → ${c.after} · ${c.source}`:'No Notoriety changes'
  ].join('\n');
 }
 function sync(){
  const enabled=K.safe(g),field=K.field(g);
  const defector=root.NeonCombat.Defectors543?.review(g);
  const rival=root.NeonCombat.RivalBlades?.review(g);
  const bulkhead=root.NeonCombat.Bulkheads?.outing(g);
  const heroBoss=H?.active(g);
  rivals.hidden=!enabled;bulkheads.hidden=!enabled||!B;heroBosses.hidden=!enabled||!H;
  fieldRetry.hidden=!heroBoss&&!bulkhead&&!rival&&!defector&&!K.leopardOuting(g)&&!K.courthouseOuting(g)&&!K.martialOuting(g);
  fieldRetry.textContent=heroBoss?'Retry hero challenge':bulkhead?'Retry Bulkheads encounter':rival?'Retry rival encounter':defector?'Retry defector practice':K.leopardOuting(g)?'Retry federal response':K.martialOuting(g)?'Retry dojo patrol checkpoint':'Retry courthouse checkpoint';
  districts.hidden=!enabled;bossReview.hidden=!enabled;const captive=root.NeonCombat.Hitch?.captive(g);
  fieldReturn.hidden=!field||captive&&!g.zoneClear;
  hitchPay.hidden=!captive||g.zoneClear;
  hitchPay.disabled=!!captive&&root.NeonCombat.MasterItems319.state(g).wallet<root.NeonCombat.Hitch.fee;
  if(field)fieldReturn.textContent=g.zoneClear&&(!K.courthouseOuting(g)||root.Government182.section(g)===3)&&(!K.martialOuting(g)||root.Chinatown235.section(g)===3)?'Return to headquarters · Area clear':'Withdraw to headquarters';

  banner.hidden=!enabled;
  directory.hidden=!enabled;
  if(enabled&&roomSeen!==g.syndicateBase.key){
   roomSeen=g.syndicateBase.key;
   directory.querySelector('[data-city-here]').textContent='You are in '+root.SyndicateBase.headquarters[roomSeen].name+'.';
   const exits=root.SyndicateBase.portalList(g);
   directory.querySelector('[data-city-doors]').textContent='District outings are available in Pause. Doors from here: '+exits.map(q=>q.label).join(', ')+'. Approach a marked entrance and press Up.';
  }else if(!enabled)roomSeen='';
  for(const b of [saveBtn,returnBtn,devBtn])b.hidden=!enabled;
  if(!enabled){alertSeen=0;scoreSeen=-1;launch.disabled=!bridge.ready();return;}
  const d=K.context(g);
  if(scoreSeen!==d.score){
   banner.style.setProperty('--city-alert',K.notoriety.levels[d.alert-1].color);
   banner.querySelector('strong').textContent=`Alert ${d.alert} · ${d.name}`;
   banner.querySelector('span').textContent=`${d.score}/${K.notoriety.max} · ${d.next==null?'Maximum alert':d.next+' for next alert'}`;
   banner.querySelectorAll('li').forEach((item,i)=>item.toggleAttribute('data-filled',i<d.alert));
   if(alertSeen&&alertSeen!==d.alert){banner.classList.remove('flash');void banner.offsetWidth;banner.classList.add('flash');}
   alertSeen=d.alert;scoreSeen=d.score;
  }
  refreshDev();
 }
 function pad(state){
  if(!state?.connected)return false;
  if(K.active(g)&&bridge.paused()){
   if(state.pressed.includes('pause')||state.pressed.includes('dodge')){document.querySelector('#resume').click();return true;}
   const buttons=[...pause.querySelectorAll('button')].filter(b=>!b.closest('[hidden]')&&!b.disabled&&b.id!=='phoneOpen323');
   const d=state.held.up||state.held.left?-1:state.held.down||state.held.right?1:0;
   if(d&&buttons.length&&String(d)!==controllerEdge){
    const at=buttons.indexOf(document.activeElement);
    buttons[(Math.max(0,at)+d+buttons.length)%buttons.length]?.focus();
   }
   controllerEdge=String(d);
   if(state.pressed.includes('jump')&&buttons.includes(document.activeElement))document.activeElement.click();
   return true;
  }
  if(bridge.inGame())return false;
  if(state.pressed.includes('grab')){choose(mode===K.SAVE?K.CONQUER:K.SAVE,true);return true;}
  if(mode!==K.CONQUER)return false;
  const buttons=[saveTab,ctab,card,...costumeButtons,launch,load].filter(b=>!b.hidden&&!b.disabled);
  const h=state.held;
  const d=h.left||h.up?-1:h.right||h.down?1:0;
  if(d&&String(d)!==controllerEdge){
   const i=buttons.indexOf(document.activeElement);
   buttons[(i+d+buttons.length)%buttons.length]?.focus();
  }
  controllerEdge=String(d);
  if(state.pressed.includes('dodge'))choose(K.SAVE,true);
  if(state.pressed.includes('jump')||state.pressed.includes('pause')){
   const button=document.activeElement;
   ((button!==card&&buttons.includes(button))?button:launch).click();
  }
  return true;
 }
 addEventListener('keydown',e=>{
  if(mode!==K.CONQUER||bridge.inGame())return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();choose(K.SAVE,true);}
  else if(e.key==='Enter'&&e.target===card){e.preventDefault();e.stopImmediatePropagation();begin(false);}
  else if(!panel.contains(e.target)){e.stopImmediatePropagation();}
 },true);
 addEventListener('pagehide',()=>{if(K.safe(g))K.save(g);});
 choose(K.SAVE);
 return {sync,pad,mode:()=>mode,diagnostics(){if(K.safe(g)){dev.hidden=false;refreshDev();return true;}return false;}};
}
root.ConquerCityUI={mount};
})(globalThis);
