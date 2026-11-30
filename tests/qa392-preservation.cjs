'use strict';const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),P=require('../tools/qa395/preserved.cjs'),R=require('../tools/qa395/preservation.json'),old=require('../tools/qa394/preservation.json');for(let r=R;r.previousReceipt;){const bytes=fs.readFileSync(r.previousReceipt);A.equal(crypto.createHash('sha256').update(bytes).digest('hex'),r.previousReceiptSHA256,'historical receipt immutable');r=JSON.parse(bytes);}A.deepEqual(Object.keys(R.authorizedSourceDelta).sort(),['dist/combat-view248.js','dist/downtown-view351.js','dist/flint351.js','dist/reina-view381.js','dist/reina-view382.js','dist/reina-view383.js'].sort(),'only explicit current Reina393/394changes');A.deepEqual(Object.keys(R.authorizedSourceAdditions).sort(),['dist/index.html','dist/downtown360.html','dist/orion395.js','dist/orion395-data.js','dist/orion-view395.js'].sort(),'explicit new move and entrypoint guard coverage');for(const[f,d]of Object.entries(R.authorizedSourceDelta))A.equal(d.before,old.files[f],'reviewed prior source '+f);for(const[f,h]of Object.entries(P.files))A.equal(h,R.authorizedSourceAdditions[f]||R.authorizedSourceDelta[f]?.after||old.files[f],'explicit current source '+f);const current=require('../tools/qa397/preserved.cjs');
let n=0;
for(const file of Object.keys(current.files)){A.equal(current.verify(file),true);n++;}
for(const file of ['dist/game.js','dist/game360.js','dist/phone323.js','dist/powerbomb136.js',
    'dist/index.html','dist/downtown360.html']){
  const bytes=current.fromBefore(file);
  if(file.endsWith('.html')){
    const tag='<script src="financial.js?v=316"></script><script src="feastfleet-economy396.js?v=396"></script>';
    const html=bytes.toString();
    A.equal(html.split(tag).length,2,'known FeastFleet economy entry');
    P.verify(file,()=>Buffer.from(html.replace(tag,'<script src="financial.js?v=316"></script>')));
  }else P.verify(file,()=>bytes);
}
A.throws(()=>current.verify('dist/feastfleet-delivery397.js',()=>Buffer.from('corrupt')),/outside the declared/);
n++;
for(const file of ['dist/game.js','dist/nightshade-ammo-view256.js','dist/orion391.js','dist/orion395.js','dist/reina-view382.js']){A.throws(()=>P.verify(file,p=>Buffer.concat([fs.readFileSync(p),Buffer.from('\n// unauthorized gameplay change\n')])),/Gameplay changed during test-only QA repair/);n++;}A.throws(()=>P.verify('dist/unreviewed.js'),/Unreviewed QA preservation path/);A.ok(fs.readFileSync('tools/resolution342/preserved.cjs','utf8').includes('09bb59f80b054cbd2bacdfa0840cecc74cae2027'),'historical verifier retained');console.log('PASS395 versioned preservation',n,'exact source checks; immutable history and explicit source deltas');
