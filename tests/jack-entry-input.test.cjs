'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInContext}=require('node:vm');
const load=require('./enemy-rework-runtime.cjs');

function startEntry(entry){
  const {N,context}=load();
  const listeners={};
  const nodes=new Map();
  const roster=Object.keys(N.HEROES).map(hero=>({...element(),dataset:{hero}}));
  let buttons=[],stick=[0,0];
  function element(){
    return {style:{setProperty(){}},value:'',dataset:{},hidden:false,options:[],children:[],
      getContext:()=>({}),append(...children){this.children.push(...children);},
      replaceChildren(...children){this.children=children;},setAttribute(){},addEventListener(){},
      focus(){this.onfocus?.();},click(){this.onclick?.();},matches(){return false;}};
  }
  const document={hidden:false,body:element(),createElement:element,addEventListener(){},
    querySelector(key){
      const hero=key.match(/^\[data-hero="(.+)"\]$/)?.[1];
      if(hero)return roster.find(node=>node.dataset.hero===hero);
      if(!nodes.has(key))nodes.set(key,element());
      return nodes.get(key);
    },
    querySelectorAll(key){return key==='[data-hero]'?roster:[];}
  };
  Object.assign(context,{document,HTMLButtonElement:class{},Image:class{},matchMedia:()=>({matches:false}),requestAnimationFrame(){},
    addEventListener(type,listener){listeners[type]=listener;},
    PolishedSprites:{ready:new Promise(()=>{}),draw(){}},
    navigator:{getGamepads:()=>[{id:'DualSense Wireless Controller',index:0,mapping:'standard',connected:true,
      axes:stick,buttons:Array.from({length:17},(_,i)=>({pressed:buttons.includes(i),value:Number(buttons.includes(i))}))}]}
  });
  // The Downtown scene and renderer are independently exercised by their own suites.
  if(entry==='game360.js'){
    N.Downtown345={playtestScene:()=>true};
    context.location={search:''};
    context.URLSearchParams=URLSearchParams;
  }
  const run=source=>runInContext(source,context);
  for(const name of ['gamepad.js','jack-protocols-view.js',entry]){
    runInContext(readFileSync(join(__dirname,'../dist',name),'utf8'),context,{filename:name});
  }
  run('ready=true');
  function sample(nextButtons=[],nextStick=[0,0]){
    buttons=nextButtons;stick=nextStick;
    run('pollGamepad()');
  }
  function press(type,key){
    listeners[type]({target:document.body,key,repeat:false,preventDefault(){}});
  }
  return {run,sample,press};
}

for(const [entry,previous] of [['game.js','nightshade'],['game360.js','orion']]){
  test(entry+' carries real roster input to the picker, game start, and R2 activation',()=>{
    const {run,sample}=startEntry(entry);
    run(`chooseHero('${previous}')`);
    sample();
    sample([],[1,0]);
    assert(run("game.selectedHero==='jack'&&JackProtocolView.opened()"));
    sample([],[1,0]);
    sample([0],[1,0]);
    assert(run("game.jackProtocolChoice==='broxton'&&!started"));
    sample();
    sample([0]);
    assert(run("started&&game.playing&&game.player.type==='jack'"));
    sample();
    const energy=run('game.player.defense');
    sample([7]);
    assert.equal(run('NeonCombat.JackProtocols.state(game)?.id'),'broxton');
    assert.equal(energy-run('game.player.defense'),run('game.player.maxDefense*.75'));
    sample([7]);
    assert.equal(energy-run('game.player.defense'),run('game.player.maxDefense*.75'));
  });
  test(entry+' sends the keyboard Unique Action to Jack',()=>{
    const {run,press}=startEntry(entry);
    run("chooseHero('jack');JackProtocolView.pad({held:{down:true},pressed:[]});JackProtocolView.pad({held:{},pressed:['jump']});beginSelectedScene()");
    assert(run("started&&game.player.type==='jack'"));
    press('keydown','f');
    assert.equal(run('game.player.act?.jack'),'protocolSword');
    press('keyup','f');
  });
}


// The build ships both Jack and Niko through this Downtown roster.
test('Downtown shows Niko and lets controller selection start his native hero',()=>{
  const {run,sample}=startEntry('game360.js');
  assert.equal(run(`document.querySelector('[data-hero="niko"]').hidden`),false);
  run("chooseHero('forest')");
  sample();
  sample([],[1,0]);
  assert.equal(run('game.selectedHero'),'niko');
  sample();
  sample([0]);
  assert.equal(run('game.playing'),true);
  assert.equal(run('game.player.type'),'niko');
  assert.equal(run('game.player.maxHp'),110);
});
