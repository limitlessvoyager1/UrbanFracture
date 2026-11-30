'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../tools/qa484/preserved.cjs'),root=path.resolve(__dirname,'..');
// Exercise the same import interception used by current contracts and child suites.
require('../tools/qa484/preload.cjs');
const consumers=[require('../tools/qa481/preserved.cjs'),require('../tools/qa483/preserved.cjs')];
require('../tools/qa483/preload.cjs');
A.equal(require('../tools/qa481/preserved.cjs'),P,'nested QA483 consumer preload must retain the current guard');
A.equal(require('../tools/qa483/preserved.cjs'),P,'nested preload must retain the current QA483 alias');
A.equal(P.receipt.baselineCommit,'01f3c68b7cbb08ba491f6925db60a5a7bf49aec7');A.equal(P.receipt.previousReceipt.baselineCommit,'242b5bc96b499d0e7339329f1272fbba2066838a');A.equal(P.receipt.previousReceipt.files,3356);A.equal(require('../tools/qa484/published483.json').previousReceipt.baselineCommit,'8c2109f77b520286eaf0a10bcf0edf53e26e88ba');
const files=Object.keys(P.receipt.files);
for(const file of ['dist/jack-taylor.js','dist/jack-taylor-data.js','dist/jack-taylor-view.js','dist/jack-taylor-atlas.webp','dist/jack-taylor-portrait.webp'])A.ok(files.includes(file),'current Jack source/art path is explicitly pinned: '+file);
P.verify();
const mutations=['dist/jack-taylor-data.js','dist/jack-taylor-atlas.webp'];
for(const [index,consumer]of consumers.entries()){
 A.equal(consumer,P,'legacy consumer imports must resolve the current guard');
 const changed=mutations[index],read=file=>{
  const bytes=fs.readFileSync(file);
  return path.relative(root,file).split(path.sep).join('/')===changed?Buffer.concat([bytes,Buffer.from([1])]):bytes;
 };
 A.throws(()=>consumer.verify(read,files),error=>error.message.includes('QA-only production/art changed: '+changed),'legacy imports retain exact Jack runtime/art byte protection');
}
A.throws(()=>consumers[0].verify(fs.readFileSync,[...files,'dist/qa484-unreviewed-jack.js']),/unknown or missing production\/art path/);
A.throws(()=>consumers[1].verify(fs.readFileSync,files.filter(file=>file!=='dist/jack-taylor-portrait.webp')),/unknown or missing production\/art path/);
const historical=require('../qa/system242/contracts481.json').contracts[0];
A.equal(P.original(historical.id).originalSha256,historical.originalSha256,'current alias retains the frozen original-contract lookup');
console.log('PASS484 both legacy consumer imports use the current published491 pin; changed Jack source/art, unknown runtime path and missing Jack portrait reject; frozen original lookup retained');

A(files.includes('dist/forest-road.js'));A(files.includes('dist/assets/forest-road/granite-switchback.webp'));A.throws(()=>P.verify(p=>path.relative(root,p).split(path.sep).join('/')==='dist/forest-road.js'?Buffer.concat([fs.readFileSync(p),Buffer.from([1])]):fs.readFileSync(p),files),/production\/art changed/);
