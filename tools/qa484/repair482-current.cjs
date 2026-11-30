'use strict';
// Authenticated historical482 replay, followed by independent exact current identity.
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),crypto=require('node:crypto'),Module=require('node:module'),A=require('node:assert/strict');
const P=require('./preserved.cjs'),root=path.resolve(__dirname,'../..');
const historical='f646cc58058728f497b650b21e232a3378c23449',parent='c7d974bff974e26f1d09cc21cffe7e54baa651af',file='tests/repair482-preservation.cjs';
const pins={
 [file]:'b9031b565dca6a35f31984526ca778fa31df4aacfe585c09e2c83613d050639e',
 'tools/qa481/production.json':'c7b6ced36fd6d882f6a11afcbc3eadd07fae81ccaa5b7dde0f8ade3997988d03',
 'tools/qa483/production.json':'5504d3d347ebe2e2974ec281dea536f22b62ee8f081fb9d83f4579cf70dc1a16'
};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const blob=b=>crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex');
const git=args=>cp.execFileSync('git',args,{cwd:root,maxBuffer:64*1024*1024});
const relative=p=>path.relative(root,path.resolve(root,String(p))).split(path.sep).join('/');
for(const [p,h]of Object.entries(pins))A.equal(hash(fs.readFileSync(path.join(root,p))),h,'Frozen482 evidence changed '+p);
const before=JSON.parse(fs.readFileSync(path.join(root,'tools/qa481/production.json'))),receipt=JSON.parse(fs.readFileSync(path.join(root,'tools/qa483/production.json')));
A.equal(receipt.baselineCommit,historical);
A.deepEqual(Object.keys(before.files).sort(),Object.keys(receipt.files).sort());
A.equal(Object.keys(receipt.files).length,3337);
A.deepEqual(Object.keys(receipt.files).filter(p=>receipt.files[p].sha256!==before.files[p].sha256),['dist/lab-fighters-view166.js']);
const lab='dist/lab-fighters-view166.js',labBlob='b49954b69bb8e022df9934d707d6564ae031435e';
// Frozen483 updated the lab SHA but retained481's old gitBlob field. Prove both;
// do not rewrite the historical receipt or exempt its changed source bytes.
A.deepEqual(receipt.authorizedDelta,[lab]);
A.equal(receipt.files[lab].gitBlob,'642820d4fbc533e3918f89c063ab4ba84e681fe3');
A.equal(before.files[lab].gitBlob,receipt.files[lab].gitBlob);
A.equal(hash(git(['cat-file','blob',before.files[lab].gitBlob])),before.files[lab].sha256);
A.equal(hash(git(['cat-file','blob',labBlob])),receipt.files[lab].sha256);
const authenticBlob=p=>p===lab?labBlob:receipt.files[p].gitBlob;
const tree=new Map(git(['ls-tree','-rz',historical]).toString().split('\0').filter(Boolean).map(row=>{const m=row.match(/^\d+ blob ([a-f0-9]+)\t(.*)$/s);return m?[m[2],m[1]]:null;}).filter(q=>q&&/^(dist|source-art|art-source[^/]*)\//.test(q[0])));
A.deepEqual([...tree.keys()].sort(),Object.keys(receipt.files).sort(),'Authentic482 production/art tree differs from its frozen receipt');
for(const [p,oid]of tree)A.equal(oid,authenticBlob(p),'Historical Git identity changed '+p);
const fetched=new Map();
function checkout(p){
 const row=receipt.files[p];A(row,'Unknown historical path '+p);
 let bytes=fs.readFileSync(path.join(root,p));
 if(hash(bytes)!==row.sha256){
  if(fetched.has(p))bytes=fetched.get(p);
  else{
   const original=git(['show',historical+':'+p]);A.equal(blob(original),authenticBlob(p),'Historical blob changed '+p);
   if(row.normalization==='none')bytes=original;
   else{
    A.equal(row.normalization,'existing CRLF checkout of LF Git text');
    A.equal(Buffer.from(original.toString('utf8')).equals(original),true,'Historical text is not UTF8 '+p);
    A(!original.includes(Buffer.from('\r\n')),'Recorded LF Git input changed '+p);
    bytes=Buffer.from(original.toString('utf8').replace(/\n/g,'\r\n'));
   }
   fetched.set(p,bytes);
  }
 }
 A.equal(hash(bytes),row.sha256,'Historical checkout bytes differ from exact receipt '+p);
 const canonical=row.normalization==='none'?bytes:Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));
 A.equal(blob(canonical),authenticBlob(p),'Checkout normalization is not proved against authentic Git '+p);
 return Buffer.from(bytes);
}
function directories(files){
 const dirs=new Map([['',new Map()]]);
 for(const p of files){const parts=p.split('/');let parent='';for(let i=0;i<parts.length;i++){const name=parts[i],directory=i<parts.length-1;if(!dirs.has(parent))dirs.set(parent,new Map());dirs.get(parent).set(name,directory);if(directory)parent=parent?parent+'/'+name:name;}}
 return dirs;
}
function replay({mutatePath,extraPath}={}){
 const dirs=directories([...tree.keys(),...(extraPath?[extraPath]:[])]),absolute=path.join(root,file),m=new Module(absolute);m.filename=absolute;m.paths=Module._nodeModulePaths(path.dirname(absolute));
 const read=(p,...args)=>{const rel=relative(p);if(!tree.has(rel))return fs.readFileSync(p,...args);let bytes=checkout(rel);if(rel===mutatePath){bytes=Buffer.from(bytes);bytes[0]^=1;}return typeof args[0]==='string'||args[0]?.encoding?bytes.toString(typeof args[0]==='string'?args[0]:args[0].encoding):bytes;};
 const readdir=(p,options)=>{const rel=relative(p);if(!dirs.has(rel))return fs.readdirSync(p,options);return [...dirs.get(rel)].sort(([a],[b])=>a.localeCompare(b)).map(([name,directory])=>options?.withFileTypes?{name,isDirectory:()=>directory,isFile:()=>!directory,isSymbolicLink:()=>false}:name);};
 const exec=(command,args,...options)=>{
  if(command==='git'&&args[0]==='diff'){
   A.deepEqual(args,['diff','--name-only',parent,'--','dist'],'Unexpected historical command');
   return cp.execFileSync('git',['diff','--name-only',parent,historical,'--','dist'],{cwd:root,...options[0]});
  }
  return cp.execFileSync(command,args,...options);
 };
 const requireOriginal=m.require.bind(m);m.require=id=>id==='fs'?{...fs,readFileSync:read,readdirSync:readdir}:id==='child_process'?{...cp,execFileSync:exec}:requireOriginal(id);
 m._compile(fs.readFileSync(absolute,'utf8'),absolute);
}
function main(){
 process.chdir(root);P.verify();
 // The original test exempts this renderer; independently authenticate it too.
 checkout('dist/lab-fighters-view166.js');
 console.log('HISTORICAL ONLY original482 against authenticated '+historical+'; exact3337 tree and proven recorded checkout bytes');
 replay();
 A.throws(()=>replay({mutatePath:Object.keys(receipt.files).sort()[0]}),/AssertionError/,'Historical changed bytes must reject');
 A.throws(()=>replay({extraPath:'dist/unreviewed482.js'}),/AssertionError/,'Historical unknown path must reject');
 // No global filesystem/process functions were replaced; this uses actual current bytes.
 P.verify();
 const paths=Object.keys(P.receipt.files),changed='dist/jack-taylor-data.js';A(paths.includes(changed));
 A.throws(()=>P.verify(p=>relative(p)===changed?Buffer.concat([fs.readFileSync(p),Buffer.from([1])]):fs.readFileSync(p),paths),/production\/art changed/);
 A.throws(()=>P.verify(fs.readFileSync,[...paths,'dist/unreviewed484.js']),/unknown or missing/);
 A.throws(()=>P.verify(fs.readFileSync,paths.slice(1)),/unknown or missing/);
 console.log('PASS484 original482 historical proof and mutation/path negatives; current published file universe exact production/art and independent current negatives. No historical/current equivalence or owner approval claimed.');
}
module.exports={checkout,replay,main};if(require.main===module)main();
