'use strict';const fs=require('fs'),vm=require('vm'),A=require('assert/strict'),{load}=require('../tools/qa242/runtime.cjs');let checks=0;const ok=(v,m)=>{checks++;A.ok(v,m)},eq=(a,b,m)=>{checks++;A.equal(a,b,m)},r=load(320),{N,sb}=r,els={},listeners={},noop=()=>{};let pads=[];const ctx=new Proxy({canvas:{width:960,height:540}},{get:(o,k)=>o[k]??noop,set:(o,k,v)=>(o[k]=v,true)});const source=fs.readFileSync('tests/diagnostics307-ui.cjs','utf8'),Base=new Function(source.slice(source.indexOf('class El'),source.indexOf('const{N}=load'))+';return El;')();class El extends Base{classList={add(){},remove(){},toggle(){}};set innerHTML(s){super.innerHTML=s;for(const e of this.nodes)Object.setPrototypeOf(e,El.prototype);}get innerHTML(){return super.innerHTML;}after(e){if(this===els['#play'])doc.querySelector('#overlay').append(e);}before(e){doc.querySelector('#pauseLayer').append(e);}querySelectorAll(q){if(q.includes('="')){const m=q.match(/^\[([^=]+)="([^"]+)"\]$/);return m?super.querySelectorAll('*').filter(e=>e.attributes[m[1]]===m[2]):[];}return q.includes(',')?q.split(',').flatMap(k=>super.querySelectorAll(k)):super.querySelectorAll(q);}getContext(){return ctx;}addEventListener(){}focus(){doc.activeElement=this;}matches(){return false;}setPointerCapture(){}click(){if(!this.disabled)super.click();}}
const el=()=>new El,doc={head:new El,body:new El,hidden:false,activeElement:null,querySelector:s=>els[s]??=el(),querySelectorAll:()=>[],createElement:k=>new El(k),addEventListener:noop,hasFocus:()=>true,getElementById:s=>els['#'+s]??=el()};class CombatAudio{impact(){}voice(){}camera128(){}gunshot(){}syncCrowd128(){}}
Object.assign(sb,{window:sb,document:doc,navigator:{getGamepads:()=>pads},Event:class{},HTMLButtonElement:El,Image:class{},NeonAudio:{CombatAudio},PolishedSprites:{ready:new Promise(noop),draw:()=>true},matchMedia:()=>({matches:true}),addEventListener:(k,f)=>listeners[k]=f,requestAnimationFrame:noop});doc.querySelector('#pauseLayer').append(doc.querySelector('#resume'),doc.querySelector('#pauseScene'));const renderFeastFleet=process.env.QA_FEASTFLEET397==='1';if(renderFeastFleet){const values=new Map();sb.localStorage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};El.prototype.showModal=function(){this.open=true;};El.prototype.close=function(){this.open=false;};}
for(const f of['gamepad.js' ,'item319-data.js','item-view319.js','phone323.js',...(renderFeastFleet?['feastfleet-view397.js']:[]),'game.js']){
  let code=fs.readFileSync('dist/'+f,'utf8');
  if(f==='game.js'){
    const startBridge=fs.readFileSync('dist/game360.js','utf8').match(/  titleAllowed:[\s\S]+?(?=  paused:)/)[0];
    code='let cityCampaignUI=null;\n'+code.replace(
      'PhoneUI323?.mount(game,{paused:',
      'PhoneUI323?.mount(game,{\n'+startBridge+'  paused:'
    );
  }
  vm.runInContext(code,sb,{filename:f});
}const run=s=>vm.runInContext(s,sb),g=run('game'),R=N.Reserve320,U=sb.ReserveUI320,F=sb.PhoneUI323,M=N.MasterItems319,pad=(buttons=[],mapping='standard',id='DualSense USB',axes=[0,0])=>({index:0,id,mapping,connected:true,axes,buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0}))});function poll(b=[],mapping='standard',id='DualSense USB',axes=[0,0]){pads=[pad(b,mapping,id,axes)];return run('pollGamepad()');}function key(k,repeat=false){let prevented=false;listeners.keydown({key:k,repeat,target:new El,preventDefault(){prevented=true;}});return prevented;}function setup(){F.close();F.pad({connected:true,rawButtons:[],held:{},pressed:[]});U.close();U.pad({connected:true,rawButtons:[],held:{},pressed:[]});run("ready=true;started=true;paused=false;windowFocused=true;padConnected=false;padUsed=false;padReader.previous={};padNeutral=false;game.reset(0);game.ai=game.reinforce=game.reinforceFinancial=()=>{};game.enemies=[];game.pending=[];game.props=[];game.items=[];game.playing=true;game.encounters222Enabled=false;game.encounter222=null;Object.assign(game.player,{x:300,y:480,cd:0,inv:0});");}function supply(kind='pizza'){M.create(g,kind,300,480);g.tick(1/60,{});}

const body=doc.body.children.find(e=>e.className==='p323');
const titlePhone=doc.querySelector('#overlay').children.find(e=>e.id==='titlePhoneOpen535');
const previewButton=text=>body.querySelectorAll('button').find(e=>e.textContent.startsWith(text));
ok(titlePhone,'smartphone appears at the title');
doc.querySelector('#sceneSelect').value='hotel-street';
run('started=false; paused=false; game.selectHero("niko"); game.playing=false;');
titlePhone.click();
ok(F.openState&&F.facts().hero==='Niko','title opens the selected hero’s phone');
eq(body.querySelector('[data-phone-mode]').textContent,'APP PREVIEW','title preview status');
ok(!run('started')&&!run('game.playing'),'opening the phone does not start combat');
for(const id of ['messages','promptdrop','astro','pulse','map','missions',...(renderFeastFleet?['feastfleet']:[])]){
  ok(F.render(id),'title can browse '+id);
  eq(F.screen,id,'title app screen '+id);
  if(id==='promptdrop')ok(!previewButton('Save city'),'title cannot save a checkpoint');
  if(id==='astro')ok(body.querySelector('[data-content]').querySelectorAll('button').every(b=>b.disabled),'title cannot request a replacement');
  if(id==='feastfleet'){
    previewButton('Whole Pizza').click();
    ok(previewButton('Confirm order').disabled,'title cannot place a FeastFleet order');
  }
  F.back();
}
key('Escape');
ok(!F.openState&&!run('started'),'closing returns to the start screen');
eq(doc.querySelector('#sceneSelect').value,'hotel-street','closing preserves the selected scene');
eq(doc.activeElement,titlePhone,'closing restores focus to the title button');
poll([]);
poll([2]);
ok(F.openState,'title opens with DualSense Square');
poll([]);
poll([1]);
ok(!F.openState&&!run('started'),'controller closes to the start screen');
run('overlay.hidden=true;');
titlePhone.click();
ok(!F.openState,'unavailable when the title is hidden');
run('overlay.hidden=false;');

setup();ok(!F.open(),'phone cannot open during active gameplay');eq(run('paused'),false,'no implicit gameplay pause');
run('pause(true)');ok(F.open(),'opens through existing pause');eq(F.screen,'home','home screen');eq(F.facts().hero,g.player.name,'native hero');eq(F.facts().location,N.ZONES[g.zone].name,'native area');
const snap=()=>JSON.stringify({time:g.time,p:g.player,enemies:g.enemies,items:g.items,wallet:M.state(g).wallet,score:g.score,lives:g.lives});const before=snap();
for(const id of ['messages','promptdrop','astro','pulse','map','missions']){ok(F.render(id),'registered app '+id);eq(F.screen,id,'app view');F.back();eq(F.screen,'home','back to home');}
eq(snap(),before,'browsing cannot mutate combat, wallet, inventory or hero state');
run("draw=()=>{};events=()=>{};globalThis.OutdoorLevelTemplate162={audio:{update(){}}};loop(1000);loop(1016);loop(1033);simulationFrame265({attack:true});");eq(snap(),before,'native loop and direct simulation stepping frozen');
run('pause(false)');ok(run('paused'),'resume cannot bypass phone modal');
run('paused=false;loop(1049);paused=true;');eq(snap(),before,'phone freeze independent of pause flag');
for(const k of ['j','l','g','f','i','F9','F8']){ok(key(k),'phone consumes '+k);eq(snap(),before,'input does not change gameplay '+k);}
F.render('messages');F.back();key('ArrowRight');key('Enter');eq(F.screen,'promptdrop','keyboard grid select');key('Escape');eq(F.screen,'home','Escape returns home');key('Escape');ok(!F.openState&&run('paused'),'close returns to pause without resuming');eq(snap(),before,'close no gameplay mutation');
run('document.activeElement=null;pause(true);');key('ArrowDown');eq(doc.activeElement.id,'phoneOpen323','pause menu keyboard selects smartphone');key('Enter');ok(F.openState,'pause menu Enter opens');F.close();
for(const [mapping,id,confirm,down]of [['standard','DualSense USB',0,13],['standard','DualSense Wireless Controller',0,13],['sony','Wireless Controller 054c',1,16],['standard','Xbox 360 Controller (DSX)',0,13]]){
 setup();poll([],mapping,id);run('pause(true)');poll([down],mapping,id);eq(doc.activeElement.id,'phoneOpen323','D-pad pause select '+id);poll([],mapping,id);poll([confirm],mapping,id);ok(F.openState&&run('paused'),'confirm opens '+id);poll([confirm],mapping,id);eq(F.screen,'home','held open button not reused '+id);poll([],mapping,id);poll([confirm],mapping,id);eq(F.screen,'messages','fresh confirm opens app '+id);poll([],mapping,id);poll([mapping==='sony'?2:1],mapping,id);eq(F.screen,'home','Circle back '+id);poll([],mapping,id);poll([mapping==='sony'?2:1],mapping,id);ok(!F.openState&&run('paused'),'Circle closes to pause '+id);poll([],mapping,id);
}
setup();poll([]);run('pause(true)');poll([13]);poll([]);poll([0]);poll([]);F.pad({connected:false,changed:true,held:{},pressed:[],rawButtons:[]});F.pad({connected:true,changed:true,held:{jump:true},pressed:['jump'],rawButtons:[0]});eq(F.screen,'home','reconnect confirm held ignored');F.pad({connected:true,held:{},pressed:[],rawButtons:[]});F.pad({connected:true,held:{right:true},pressed:['right'],rawButtons:[15]});F.pad({connected:true,held:{},pressed:[],rawButtons:[]});F.pad({connected:true,held:{jump:true},pressed:['jump'],rawButtons:[0]});eq(F.screen,'promptdrop','stick or direction sample selects app');F.close();
setup();run('pause(true);sceneMenuOpen=true;');ok(!F.open(),'scene picker blocks phone');run('sceneMenuOpen=false;');g.transition={};ok(!F.open(),'scripted transition blocks phone');g.transition=null;U.open();ok(!F.open(),'reserve modal blocks phone');U.close();
for(const hero of Object.keys(N.HEROES)){setup();g.selectHero(hero);g.playing=true;run('pause(true)');g.player.act={name:'committed',t:.1,total:1};g.player.stun=.2;const a=snap();ok(F.open(),'paused reads allowed mid-action '+hero);F.render('missions');F.close();eq(snap(),a,'phone cannot bypass committed action '+hero);}
setup();run('pause(true)');F.open();let capture;const savedAdd=sb.addEventListener;sb.addEventListener=(k,f,c)=>{if(k==='keydown'&&c)capture=f;};vm.runInContext(fs.readFileSync('dist/audit-view135.js','utf8'),sb);sb.addEventListener=savedAdd;let stopped=false;capture({key:'ArrowRight',preventDefault(){},stopImmediatePropagation(){stopped=true;}});ok(stopped,'developer capture delegates phone keys and stops propagation');capture({key:'Enter',preventDefault(){},stopImmediatePropagation(){}});eq(F.screen,'promptdrop','actual developer capture permits phone app activation');capture({key:'F9',preventDefault(){},stopImmediatePropagation(){}});eq(F.screen,'promptdrop','F9 cannot open developer over phone');F.close();
setup();run('pause(true)');F.open();vm.runInContext(fs.readFileSync('dist/playback265.js','utf8'),sb);sb.PrecisionLab265={state:null,bind(game,b){this.state=N.Playback265.create(game);this.bridge=b;}};vm.runInContext(fs.readFileSync('dist/game.js','utf8').split('\n').find(s=>s.startsWith('globalThis.PrecisionLab265?.bind(game,')),sb);sb.PrecisionLab265.state.enabled=true;sb.PrecisionLab265.state.paused=true;eq(sb.PrecisionLab265.bridge.allowed(),false,'developer inspection cannot step under phone');const pt=g.time;for(const n of [1,5,10])eq(N.Playback265.step(sb.PrecisionLab265.state,n,{},sb.PrecisionLab265.bridge.tick,sb.PrecisionLab265.bridge.allowed()),0,'manual step denied '+n);eq(g.time,pt,'manual denied steps preserve world clock');F.close();sb.PrecisionLab265=null;
if (renderFeastFleet) {
  setup();run('pause(true)');F.open();
  ok(F.render('feastfleet'),'FeastFleet opens as a real phone app');
  const search = text => body.querySelectorAll('*').find(e => e.textContent === text);
  ok(search('FeastFleet can’t deliver here. Try an eligible outdoor area.'),'ineligible phone message');
  F.close();
  sb.NeonScenes71.start(g,'hotel-street');g.playing=true;
  g.player.x=3530;g.player.y=480;g.camera=3360;g.zoneClear=true;g.enemies=[];g.pending=[];
  M.state(g).wallet=30000;
  g.environment156.setOverride({hour:1,clockPaused:true});
  F.open();
  F.render('feastfleet');
  ok(search('No restaurants are open. Order from 9:00 AM until 1:00 AM (in-game time).'),'closed app shows the reopening window');
  search('Whole Pizza · $6,000 · +25% max HP').click();
  ok(search('Confirm order').disabled,'closed hours disable confirmation');
  eq(M.state(g).wallet,30000,'closed hours do not charge the player');
  g.environment156.setOverride({hour:9,clockPaused:true});
  F.render('feastfleet');
  search('Whole Pizza · $6,000 · +25% max HP').click();
  search('Confirm order').click();
  eq(M.state(g).wallet,24000,'phone confirm submits real order');
  g.environment156.setOverride({hour:1,clockPaused:true});
  F.render('feastfleet');
  ok(search('Whole Pizza · 45s until dispatch'),'paid order remains due after closing');
  F.close();run('pause(false)');
  for(let i=0;i<2880;i++)N.FeastFleet397.advance(g,1/60);
  eq(g.feastCourier397?.phase,'wait','courier waits for person');
  g.player.x=3665;g.player.y=480;
  for(let i=0;i<30;i++)N.FeastFleet397.advance(g,1/60);
  sb.FeastFleetView397.sync(g);
  const tipDialog=doc.body.children.find(e=>e.attributes['aria-label']==='Tip your FeastFleet courier');
  ok(tipDialog?.open,'handoff opens optional tip dialog');
  sb.FeastFleetView397.pad({held:{},pressed:['dodge']});
  eq(tipDialog.open,false,'controller can decline tip');
  eq(g.feastCourier397.phase,'return','courier leaves after declining');
}
console.log('PASS323 smartphone native loop, keyboard, controller and isolation',checks);
