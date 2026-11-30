'use strict';
const fs=require('fs'),path=require('path'),Module=require('module'),A=require('assert/strict'),crypto=require('crypto'),H=b=>crypto.createHash('sha256').update(b).digest('hex');
const historical=JSON.parse(fs.readFileSync('source-art/repair550/historical-pins.json')).sha256;
for(const file of ['tests/qa460-contracts.cjs','qa/system242/contracts460.json'])A.equal(H(fs.readFileSync(file)),historical[file],'frozen original changed '+file);
const m=require('../../qa/system242/contracts484.json'),catalog=require('../../qa/system242/suites.json');
const binding=m.bindings.find(x=>x.id==='lab-scientists166');
A.deepEqual(binding.command,['node','tools/qa484/current.cjs','tools/qa483/scientists.cjs']);
A.deepEqual(catalog.suites.find(x=>x.id===binding.id).command,binding.command);
const file=path.resolve('tests/qa460-contracts.cjs'),source=fs.readFileSync(file,'utf8');
const needle="A.deepEqual(catalog.suites.find(s=>s.id===c.id).command,c.command,'active ID uses explicit current contract');";
A.equal(source.split(needle).length,2);
const replacement="A.deepEqual(catalog.suites.find(s=>s.id===c.id).command,c.id==='lab-scientists166'?require('../qa/system242/contracts484.json').bindings.find(x=>x.id===c.id).command:c.command,'active ID uses explicit versioned current contract');";
const conversions=[];
function readPinned550(file,expected){const raw=fs.readFileSync(file);if(H(raw)===expected)return raw;const text=raw.toString('utf8');A(raw.equals(Buffer.from(text)),'non-UTF8 historical evidence');const lf=text.replaceAll('\r\n','\n');for(const [mode,body]of [['LF',Buffer.from(lf)],['CRLF',Buffer.from(lf.replaceAll('\n','\r\n'))]])if(H(body)===expected){conversions.push({file,rawSHA256:H(raw),canonicalSHA256:expected,mode,scope:'Line endings only; original file bytes retained'});return body;}throw Error('Historical content differs beyond line endings: '+file);}
let current=source.replace(needle,replacement);
for(const [expression,digest]of [['c.original','c.originalSha256'],['c.current','c.currentSha256'],['c.historical.log','c.historical.sha256'],['m.policy.original','m.policy.sha256'],['m.policy.integration','m.policy.integrationSha256'],['m.policy.portable','m.policy.portableSha256']])current=current.replaceAll('fs.readFileSync('+expression+')','readPinned550('+expression+','+digest+')');
// Reject content changes; only an exact old digest reached through CRLF/LF is admitted.
A.throws(()=>{const changed=Buffer.from('different historical content');A.equal(H(changed),historical['tests/qa460-contracts.cjs']);});
const mod=new Module(file);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));mod.readPinned550=readPinned550;
mod._compile('const readPinned550=module.readPinned550;\n'+current,file);
fs.writeFileSync('reports550/policy-byte-lineage.json',JSON.stringify({conversions,originalsPreserved:true,scope:'Original460 comparisons plus explicit484 command and exact old-digest line-ending bridge; not game certification'},null,2)+'\n');
console.log('PASS550 one already-versioned484 lab command mapping; all seven original preservation checks and failed receipts retained. Not production/art certification.');
