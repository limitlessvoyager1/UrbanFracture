'use strict';
const fs=require('fs'),crypto=require('crypto');
const H=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const files=['dist/marcus580-view.js','dist/crowd303.js','dist/downtown360.html','tools/reina581/local-panel.js','tools/reina581/local-visual.cjs'];
const clips=fs.readdirSync('reports581/browser-clips').filter(x=>x.endsWith('.webm')).map(x=>({file:'reports581/browser-clips/'+x,sha256:H('reports581/browser-clips/'+x)}));
const scope='controlled local Native fixture';
const q={candidate:'local581',fullCertification:false,livePublished:false,pins:Object.fromEntries(files.map(p=>[p,H(p)])),clips,observations:[
{scope,case:'Classic R frame-step',result:'Corrected flight-tail transition reviewed at frames41,42,44,46,81,101,106,121. Face-down landing, push-up, hands/knees, kneel and guard; no supine flip. Native32damage and floorY480 retained.'},
{scope,case:'Classic R normal / Classic L half speed',result:'Both completed160frames/2.667simulation seconds; all6poses,32damage,28HP. Canvas recordings saved; sampled contact sheets visually inspected.'},
{scope,case:'Royal R and L quarter speed',result:'Actual royal-uniform selection asserted; both completed160frames,all6poses,32damage,28HP. Recordings saved. Right-facing contact sheet inspected; left-facing completion observed interactively.'}
],unresolved:['Pheasant/Blue alternate costumes and defeated-state browser retests remain unperformed: native Chrome occluded by another desktop window.','Natural campaign, physical DualSense/DSX and performance checks untested.','Crowd trial rejected:85to82 original overlap frames but159to160 holdout; existing580source retained.','Four frozen legacy suites remain failing; full release not certified.'],fixtureFinding:'Initial Royal staging failed selection and is excluded. Local fixture corrected through public costume selector and sticky error reporting; no production costume change.'};
fs.writeFileSync('reports581/browser-review.json',JSON.stringify(q,null,2)+'\n');
