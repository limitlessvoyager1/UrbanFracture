'use strict';
require('./test-source.cjs');
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../..'),file=process.argv[2],allowed=['tests/defense496.test.cjs','tests/nightshade-counters496.test.cjs','tests/enemy-feedback497.test.cjs'];
if(!allowed.includes(file))throw Error('Unreviewed target');
const r=require('../forest499/published-runtime.cjs').load(501);if(r.files.includes('broxton497.js')||!r.files.includes('defense496.js')||!r.files.includes('nightshade-counters496.js'))throw Error('Wrong staged native entry');
const full=path.join(root,file),m=new Module(full);m.filename=full;m.paths=Module._nodeModulePaths(path.dirname(full));const req=m.require.bind(m);m.require=id=>id==='./defense496-runtime.cjs'?()=>({N:r.N,context:r.sb}):req(id);
console.log('STAGED_495_NATIVE: '+r.files.length+' owners; exact bank projection; artwork deferred');m._compile(fs.readFileSync(full,'utf8'),full);
