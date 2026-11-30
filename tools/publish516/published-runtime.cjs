'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{factor}=require('../forest499/published-flint.cjs');
const root=path.resolve(__dirname,'../..'),contract=require('../defense496/package-contract.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function entry(){const source=contract.entrySources?.['index.html'];if(source!=='downtown360.html')throw Error('Published package entry mapping changed');return 'dist/'+source;}
function scripts(){return[...fs.readFileSync(path.join(root,entry()),'utf8').matchAll(/<script\s+src="([^"?]+)(?:\?[^\"]*)?"/g)].map(m=>m[1]);}
const pureData=['nightshade-art344.js','nightshade-art349.js','nightshade-blitz352-data.js','broxton-chokeslam497-data.js','grab-contact497-data.js','flint350-art.js','flint351-art.js','jack-taylor-data.js','broxton-shoulder179-data.js','broxton-backbreaker179-data.js'];
const lateNative=['environment217.js','environment218.js','stabilization241.js','nightshade-drone351.js','nightshade-finish350.js','downtown-rooms350.js','downtown345.js','nightshade-combat349.js','nightshade-repair353.js','flint351.js','bruno-dodge-awareness.js','frankie-ai.js','jack-taylor.js','jack-protocols.js','nightshade-video493-combat.js','defense496.js','nightshade-counters496.js','enemy-feedback497.js','broxton497.js','broxton-shoulder179.js','counter-ready499.js','forest-grab501.js','syndicate-base.js','conquer-city.js','defector-bosses.js','rival-blades.js','vigilante.js','gunner505.js'];
function load(seed=499,flags={},options={}){
 let state=seed>>>0,clock=0;const math=Object.create(Math);math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);class FixedDate extends Date{constructor(...a){super(...(a.length?a:[1770000000000]));}static now(){return 1770000000000+clock*1000;}}
 const sb={console:{log(){},warn(){},error:console.error},Math:math,Date:FixedDate,performance:{now:()=>clock*1000},...flags};sb.window=sb;vm.createContext(sb);
 const all=scripts(),end=all.indexOf('woods139.js');if(end<0||all.at(-1)===undefined||!all.includes('game360.js'))throw Error('Published simulation boundary missing');
 const files=[],owners=Object.create(null),previous=Object.create(null),metadata={entrySource:entry(),entrySHA256:sha(fs.readFileSync(path.join(root,entry()))),packageContractSHA256:sha(fs.readFileSync(path.join(root,'tools/defense496/package-contract.json'))),pureData:[],lateNative:[],factor:null};
 function execute(file,source){vm.runInContext(source??fs.readFileSync(path.join(root,'dist',file),'utf8'),sb,{filename:file});files.push(file);const p=sb.NeonCombat?.Brawler.prototype;if(p)for(const key of Object.getOwnPropertyNames(p)){const d=Object.getOwnPropertyDescriptor(p,key),fn=d.value||d.get;if(typeof fn==='function'&&fn!==previous[key]){(owners[key]??=[]).push(file);previous[key]=fn;}}}
 // Explicit QA control for the fail-closed499 rollout. Normal callers always
 // execute every published Native owner; only this one named module may be
 // omitted in the separately labelled historical-behavior comparison.
 const rolloutControl=options.withoutGunner499ForRolloutControl===true;
 metadata.rolloutControlOmissions=rolloutControl?['gunner499.js']:[];
 if(rolloutControl&&!all.slice(0,end).includes('gunner499.js'))throw Error('Gunner499 rollout control module missing from actual entry');
 for(const file of all.slice(0,end).filter(f=>!f.includes('view')&&!(rolloutControl&&f==='gunner499.js')))execute(file);
 const nativeConfig=()=>{const n=sb.NeonCombat;return JSON.stringify({heroes:n.HEROES,forest:n.Forest177.config,gunner:n.GunnerTactics173.profiles,niko:n.Niko185.config,broxton:n.Broxton179.config,director:n.Director148.config,martial:n.Martial212.config,enemies:n.Enemies210.config});};
 const descriptors=Object.getOwnPropertyDescriptors(sb.NeonCombat.Brawler.prototype),keys=Object.keys(sb.NeonCombat).join('\0'),config=nativeConfig();
 for(const file of pureData){if(!all.includes(file))throw Error('Published pure Native prerequisite missing: '+file);execute(file);const after=Object.getOwnPropertyDescriptors(sb.NeonCombat.Brawler.prototype);if(Object.keys(after).length!==Object.keys(descriptors).length||Object.entries(descriptors).some(([k,d])=>Object.keys(d).some(p=>d[p]!==after[k]?.[p]))||Object.keys(sb.NeonCombat).join('\0')!==keys||nativeConfig()!==config)throw Error('Published pure data changed Native combat: '+file);metadata.pureData.push(file);}
 metadata.visualScale=require('./published-world.cjs').install(fs.readFileSync(path.join(root,'dist/nightshade-world350.js')),sb);
 for(const file of all.filter(f=>lateNative.includes(f)&&!files.includes(f))){if(file==='flint351.js'){const bytes=fs.readFileSync(path.join(root,'dist',file)),parts=factor(Buffer.from(bytes.toString().replaceAll("\r\n","\n")));if(options.wholeFlintControl){const actual=options.wholeFlintControl;if(!actual.Image||typeof actual.PolishedSprites?.draw!=='function')throw Error('Whole Flint control requires actual ready Canvas renderer');sb.Image=actual.Image;sb.PolishedSprites=actual.PolishedSprites;execute(file,bytes.toString());}else execute(file,parts.native);metadata.factor={file,sourceSHA256:parts.sourceSHA256,nativeRanges:parts.nativeRanges,renderRanges:parts.renderRanges,wholeControl:!!options.wholeFlintControl};}else if(file==='counter-ready499.js')execute(file,require('./counter-factor.cjs').parts().native);else execute(file);metadata.lateNative.push(file);}
 for(const file of lateNative)if(!files.includes(file))throw Error('Published Native owner omitted: '+file);
 metadata.sourcePins=Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(path.join(root,'dist',f)))]));
 metadata.coverageGaps=[{files:['nightshade-world350.js','private-airstrip.js','forest-road.js','mt-valor.js','wrestling-arena.js'],reason:'Mixed world/fire and later mission controllers are not installed by this bounded fighter/AI adapter. Full game360 loop, scenes, device hardware and full shipping certification remain untested.'}];
 return{N:sb.NeonCombat,sb,files,owners,seed,clock:t=>clock=t,randomState:()=>state,publishedMetadata:metadata,loadHash:sha(files.map(f=>fs.readFileSync(path.join(root,'dist',f))).join('\n'))};
}
module.exports={load,root,entry,scripts,pureData,lateNative};

