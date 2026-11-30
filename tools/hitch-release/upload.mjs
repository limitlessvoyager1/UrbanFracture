import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import{createRequire}from'node:module';
const root=path.resolve(import.meta.dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(root,'release567/upload-plan.json'))),host='https://neon-knuckle-arcade.spiritofsuccess.chatgpt.site',require=createRequire(import.meta.url),{verify}=require('../repair550/delivery.cjs'),template=JSON.parse(fs.readFileSync(path.join(root,'qa/system242/cloudflare-html550.json')));
process.stdin.setRawMode?.(true);process.stdin.setEncoding('utf8');process.stderr.write('Ready for private upload credentials on hidden stdin.\n');
const input=await new Promise((ok,bad)=>{let s='';process.stdin.on('data',function read(c){s+=c;if(s.includes('\u0003'))bad(Error('Cancelled'));if(s.includes('\n')||s.includes('\r')){process.stdin.removeListener('data',read);process.stdin.setRawMode?.(false);process.stdin.pause();ok(s);}});});
const cfg=JSON.parse(input);if(cfg.origin!==host)throw Error('Unexpected destination');
const headers={'OAI-Sites-Authorization':'Bearer '+cfg.siteToken,'X-UF-Asset-Write-Key':cfg.writeKey};
const save=q=>{fs.mkdirSync(path.dirname(cfg.reportPath),{recursive:true});fs.writeFileSync(cfg.reportPath,JSON.stringify(q,null,2)+'\n');};
const H=b=>crypto.createHash('sha256').update(b).digest('hex');
async function api(endpoint,init={}){const r=await fetch(host+'/__uf_assets567/'+endpoint,{...init,headers:{...headers,...init.headers},redirect:'error'});if(!r.ok){const e=Error('Private asset endpoint HTTP '+r.status);e.status=r.status;throw e;}return r.json();}
try{
save({status:'waiting-for-deployed-candidate',build:567,release:plan.release,githubStackMerged:false});
let status;const deadline=Date.now()+15*60*1000;while(Date.now()<deadline){try{status=await api('status');break;}catch(e){if(![404,502,503,504].includes(e.status)&&e.status!==undefined)throw e;await new Promise(ok=>setTimeout(ok,10000));}}
if(!status)throw Error('Candidate endpoint did not become available before timeout');if(status.release!==plan.release)throw Error('Different live candidate; upload stopped to preserve other work');
const have=new Set(status.stored),items=Object.entries(plan.files).filter(([n])=>!have.has(n));let next=0,bytes=0;
save({status:'uploading-private-objects',build:567,release:plan.release,missing:items.length});
await Promise.all(Array.from({length:3},async()=>{while(next<items.length){const[n,item]=items[next++],file=path.resolve(root,item.file);if(!file.startsWith(root+path.sep))throw Error('Path escapes source');const b=fs.readFileSync(file);if(b.length!==item.size||H(b)!==item.sha256)throw Error('Candidate bytes changed '+n);await api('object?path='+encodeURIComponent(n),{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:b});bytes+=b.length;console.log(JSON.stringify({stored:n,bytes:item.size}));}}));
const ready=await api('commit',{method:'POST'});if(!ready.ready||ready.release!==plan.release)throw Error('Candidate not verified');
const verified=[];for(const[n,item]of Object.entries(plan.files)){const r=await fetch(host+'/'+n,{headers:{'OAI-Sites-Authorization':'Bearer '+cfg.siteToken},redirect:'error'});if(r.status!==200)throw Error('Live object HTTP '+r.status+' '+n);const result=verify(Buffer.from(await r.arrayBuffer()),item,template.template||template.script||template.normalizedScript||template);verified.push({path:n,expectedSHA256:item.sha256,...result});}
const r=await fetch(host+'/',{headers:{'OAI-Sites-Authorization':'Bearer '+cfg.siteToken},redirect:'error'}),html=await r.text();if(r.status!==200||!html.includes('Build 567'))throw Error('New entry not active');
save({status:'live-body-verification-passed',release:plan.release,build:567,uploadedBytes:bytes,verified,entryStatus:r.status,fullGameCertified:false,browserPlayVerification:'pending',githubStackMerged:false});console.log(JSON.stringify({status:'live-body-verification-passed',build:567,files:verified.length}));
}catch(e){save({status:'failed-or-blocked',build:567,release:plan.release,error:e.message,githubStackMerged:false});console.error(e.message);process.exitCode=1;}
