'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),A=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),out=path.resolve(root,'../../../outputs/Repair500/generated-evidence'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
A(!fs.existsSync(path.join(root,'reports242/run.lock')),'QA runner active');
const git=args=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32e6}).split('\0').filter(Boolean),safe=p=>p==='DIRECTOR148-results.json'||/^reports[^/]*\//.test(p);
const changed=git(['diff','HEAD','--name-only','-z']).filter(safe),other=git(['ls-files','--others','--exclude-standard','-z']).filter(safe),rows=[];
for(const rel of new Set([...changed,...other])){const source=path.resolve(root,rel);A(source.startsWith(root+path.sep));A(!fs.lstatSync(source).isSymbolicLink());const b=fs.readFileSync(source),h=hash(b),dest=path.resolve(out,h,rel);A(dest.startsWith(out+path.sep));fs.mkdirSync(path.dirname(dest),{recursive:true});if(fs.existsSync(dest))A.equal(hash(fs.readFileSync(dest)),h);else fs.writeFileSync(dest,b);A.equal(hash(fs.readFileSync(dest)),h);rows.push({path:rel,sha256:h,preservedAt:dest,untracked:other.includes(rel)});}
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'manifest-'+Date.now()+'.json'),JSON.stringify(rows,null,2)+'\n');
if(changed.length)cp.execFileSync('git',['restore','--',...changed],{cwd:root});
for(const q of rows.filter(q=>q.untracked)){const file=path.resolve(root,q.path);A.equal(hash(fs.readFileSync(file)),q.sha256);A.equal(hash(fs.readFileSync(q.preservedAt)),q.sha256);fs.unlinkSync(file);}
console.log(JSON.stringify({preserved:rows.length,restoredGeneratedOnly:changed.length,removedVerifiedDuplicateFiles:other.length}));
