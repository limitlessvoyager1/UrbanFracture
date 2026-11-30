'use strict';
// Offline development setup from an already installed, identical locked graph.
// Never fetch, execute package scripts, replace a tree, or change either lockfile.
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),targetTool=path.join(root,'tools/fighter-render'),sourceTool=fs.realpathSync(process.argv[2]||''),receipt=process.argv[3];
if(!receipt||!path.isAbsolute(receipt))throw Error('Supply an absolute receipt path.');
const read=(dir,file)=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
A.deepEqual(read(sourceTool,'package.json'),read(targetTool,'package.json'),'complete dependency manifest must match semantically');
const sourceLock=read(sourceTool,'package-lock.json'),targetLock=read(targetTool,'package-lock.json');
A.deepEqual(sourceLock,targetLock,'complete locked dependency graph must match semantically');
const source=path.join(sourceTool,'node_modules'),target=path.join(targetTool,'node_modules');
A(target.startsWith(root+path.sep));A.notEqual(source,target);A(!fs.existsSync(target),'never replace existing dependencies');
const installed=read(source,'.package-lock.json');
for(const [name,entry]of Object.entries(installed.packages||{}))for(const key of ['version','resolved','integrity'])A.equal(entry[key],targetLock.packages[name]?.[key],'installed package '+name+' '+key);
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),files=[];
function walk(dir,prefix=''){for(const entry of fs.readdirSync(dir)){const rel=path.join(prefix,entry),full=path.join(dir,entry),stat=fs.lstatSync(full);A(!stat.isSymbolicLink(),'do not copy external dependency links');if(stat.isDirectory())walk(full,rel);else files.push({relative:rel,sha256:hash(full),bytes:stat.size});}}
walk(source);
fs.mkdirSync(target);const stage=path.join(target,'.qa499-stage');
A(stage.startsWith(target+path.sep));fs.cpSync(source,stage,{recursive:true,force:false,errorOnExist:true});
for(const file of files)A.equal(hash(path.join(stage,file.relative)),file.sha256,'copied file hash '+file.relative);
for(const entry of fs.readdirSync(stage)){const from=path.resolve(stage,entry),to=path.resolve(target,entry);A(from.startsWith(stage+path.sep)&&to.startsWith(target+path.sep));fs.renameSync(from,to);}
fs.rmdirSync(stage); // Empty directory only; no recursive deletion.
const q=require('../fighter-render/prerequisites.cjs').canvasCheck();A.equal(q.status,'passed');A(q.file.startsWith(target+path.sep),'resolve the checkout-local pinned Canvas');
fs.mkdirSync(path.dirname(receipt),{recursive:true});fs.writeFileSync(receipt,JSON.stringify({scope:'Offline copy of identical locked development dependencies; no network or package scripts',sourceTool,targetTool,installedPackages:Object.keys(installed.packages||{}),files:files.length,bytes:files.reduce((n,q)=>n+q.bytes,0),allCopiedFilesHashVerified:true,packageAndLockUnchanged:true,canvas:q},null,2)+'\n');
console.log(JSON.stringify({files:files.length,bytes:files.reduce((n,q)=>n+q.bytes,0),canvas:q.status,canvasPath:q.file,receipt}));
