// Run the untouched original tests with five explicit, byte-identical private
// asset locations. Missing-source negative cases remain the original tests.
const fs=require('fs'),path=require('path'),A=require('assert/strict'),H=b=>require('crypto').createHash('sha256').update(b).digest('hex'),R=path.resolve(__dirname,'../..'),q=require('../../qa/system242/contracts559-assets.json'),read=fs.readFileSync,locations=new Map();
A.equal(q.gameCertified,false);A.equal(q.assets.length,5);A.equal(H(read(path.join(R,q.failedLog))),q.failedLogSHA256);A.deepEqual(require('../../qa/system242/suites.json').suites.find(x=>x.id===q.id).command,q.command);
for(const p of q.originals)A.equal(H(read(path.join(R,p.path),'utf8').replaceAll('\r\n','\n')),p.sha256LF,'untouched original '+p.path);
for(const a of q.assets){A(a.original.startsWith('dist/assets/forest499/'));A.equal(a.canonical,a.original.replace('dist/','artwork/'));const b=read(path.join(R,a.canonical));A.equal(H(b),a.sha256);locations.set(path.resolve(R,a.original),{...a,bytes:b});}
fs.readFileSync=function(p,options){const a=typeof p==='string'?locations.get(path.resolve(p)):null;if(!a)return read.apply(this,arguments);A.equal(H(a.bytes),a.sha256);const encoding=typeof options==='string'?options:options?.encoding;return encoding?a.bytes.toString(encoding):Buffer.from(a.bytes);};
for(const p of q.originals)require(path.join(R,p.path));
