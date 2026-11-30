from pathlib import Path
s=Path('tools/forest519/installed-proof.cjs').read_text(encoding='utf-8').replace("const out='reports519/installed'","const out='reports550/forest-installed'").replace('Artwork remains legacy501, not certified high resolution.','Front ordinary Marcus hold/release uses550 high-resolution atlas; rear and throw artwork remains legacy501 and unaccepted.')
Path('tools/repair550/forest-proof.cjs').write_text(s,encoding='utf-8')
s=Path('tests/direct-start-director-admission.cjs').read_text(encoding='utf-8')
s=s.replace("'flint','sato','akari'","'flint','akari'")
s=s.replace("'eligible light admitted'","'eligible light admitted '+type+'/'+path+'/'+i")
s=s.replace('both paths, eight families','both paths, seven generic-action families')
s+='''\n// Saito rejects the obsolete generic kick; exercise the actual authored controller instead.\nfor(const path of ['start','enemyAct']){\n const {g,e,N,requests}=setup(['sato']);\n eq(g[path](e,'kick',1.8,.3,{damage:5,reach:110}),false,'Saito rejects obsolete generic kick');\n eq(requests.length,0,'obsolete action never reaches admission');\n N.Martial212.begin(g,e,'martialCombo');\n ok(e.act?.martial212,'actual Saito controller action admitted');\n eq(requests.length,1,'actual Saito action uses one Director request');\n eq(N.Director148.config.budget,3,'budget remains three');\n eq(N.Director148.config.maxAttackers,2,'offensive cap remains two');\n}\n'''
Path('tests/direct-admission550.cjs').write_text(s,encoding='utf-8')
s=Path('tests/niko-air191.cjs').read_text(encoding='utf-8')
s=s.replace("const {N,make,run}=require('./government190.cjs'),assert=require('node:assert/strict');",'''const assert=require('node:assert/strict'),{N}=require('../tools/qa242/runtime.cjs').load(550);
function make(hero){const g=new N.Brawler();g.selectHero(hero);Object.assign(g,{playing:true,pending:[],enemies:[],props:[],items:[],encounters222Enabled:false,encounter222:null});g.ai=g.reinforce=g.reinforceFinancial=()=>{};Object.assign(g.player,{x:500,prevX:500,y:475,prevY:475,inv:0,wakeInv:0,cd:0});return g;}
function run(g,s,input={}){for(let n=0;n<s*120;n++)g.tick(1/120,input);}
''')
Path('tests/niko-air550.cjs').write_text(s,encoding='utf-8')
