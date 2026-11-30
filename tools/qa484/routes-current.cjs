'use strict';
const fs=require('fs'),path=require('path'),Module=require('module'),crypto=require('crypto'),A=require('assert/strict'),root=path.resolve(__dirname,'../..'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const pins={"tests/routes444.cjs":"26bfc92dc9ef25d8fcf336df7bd2112ec7c5bf3b83b844a232e5756cf31551a7","tests/route74-rebuild.cjs":"47c91685f822f637f7242e60d979a5437fb88eaf0b1f67356dcfec38d14e3295","tools/routes444/fixture.cjs":"b9952974a6735799b21a63651e2b5ebb890ee1dac22e26b5f130c8cda0efe9ae","tools/routes445/fixture444.cjs":"a52a08f93506c5f066ca56e8777df8290e82572a384e58ac4f541d75444ccd0b"};
function source(p){const b=fs.readFileSync(path.join(root,p));if(pins[p])A.equal(hash(b),pins[p]);return b.toString();}
function compile(rel,s){const file=path.join(root,rel),m=new Module(file);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));m._compile(s,file);return m.exports;}
require('./preserved.cjs').verify();for(const p of Object.keys(pins))source(p);
let fixture=source('tools/routes445/fixture444.cjs');
const old=".replace('assert.equal(assets.size, 10);','assert.equal(assets.size, 7);')",replacement=".replace('assert.equal(assets.size, 10);',\"assert.deepEqual([...assets.keys()].sort(),['woods-route74.webp','stop-route74.webp','homes-route74.webp','sedan.webp','sedan-wreck.webp','wagon.webp','wagon-wreck.webp'].sort());\")";
A.equal(fixture.split(old).length,2);fixture=fixture.replace(old,replacement);const current=compile('tools/routes445/fixture444.cjs',fixture),load=Module._load;
Module._load=function(id,parent,...args){if(id==='../tools/routes444/fixture.cjs'&&parent.filename===path.join(root,'tests/routes444.cjs'))return current;return load.call(this,id,parent,...args);};
console.log('CURRENT484 sourcepins',JSON.stringify(pins),'versionedFixture445SHA',hash(fs.readFileSync('tools/routes445/fixture444.cjs')));
// Original assertion body is executed byte-for-byte. Only the fixture import is routed.
try{compile('tests/routes444.cjs',source('tests/routes444.cjs'));}finally{Module._load=load;}

process.once('beforeExit',()=>require('./preserved.cjs').verify());
