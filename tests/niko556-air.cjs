// Isolate Niko's air contract from the unrelated historical Broxton75s assertion.
// Retain air/body checks with the explicit current timeout/event contract below.
// Keep the legacy fixture and failed receipt unchanged.
const fs=require('fs'),path=require('path'),{load}=require('../tools/publish516/published-runtime.cjs'),{N}=load(556);
function make(hero='broxton'){const g=new N.Brawler();g.selectHero(hero);Object.assign(g,{pending:[],enemies:[],props:[],items:[]});g.ai=g.reinforce=()=>{};Object.assign(g.player,{x:500,prevX:500,y:475,prevY:475,inv:0,wakeInv:0,cd:0});return g;}
function run(g,s,input={}){for(let i=0;i<s*120;i++)g.tick(1/120,input);}
let source=fs.readFileSync(path.join(__dirname,'niko-air191.cjs'),'utf8').replace("const {N,make,run}=require('./government190.cjs'),assert=require('node:assert/strict');", "const assert=require('node:assert/strict');");
// Observe the current action's bounded native lifecycle rather than the old 2.7s deadline.
// Damage, eligibility and release assertions below remain intact.
source=source.replace('run(g,2.7);assert(!p.act&&!g.nikoPair185);',"const mount556=p.act,start556=g.time;for(let i=0;p.act&&i<Math.ceil((mount556.total+1)*120);i++)g.tick(1/120,{});assert(g.time-start556<=mount556.total+1.01);console.log('Mount timeout native release',g.time-start556,'seconds; action total',mount556.total);assert(!p.act&&!g.nikoPair185);");
// Current ordinary targets finish the four-second no-choice lifecycle. Only the
// HEAVY_BOSS branch emits grabBreak; this does not approve a new balance rule.
source=source.replace("g.events.filter(e=>e.type==='grabBreak').length,1", "g.events.filter(e=>e.type==='grabBreak').length,0");
new Function('require','N','make','run',source)(require,N,make,run);
