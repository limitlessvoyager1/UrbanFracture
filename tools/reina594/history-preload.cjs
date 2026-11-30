'use strict';
// Only used by explicitly named historical suites. Never load this for current QA.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),manifest=require('./history-manifest.json'),read=fs.readFileSync;
const archived=path.resolve('reports594/baseline-sources/crowd303.js');
if(crypto.createHash('sha256').update(read(archived)).digest('hex')!==manifest.crowdSHA256)throw Error('594 historical crowd archive changed');
const oldView=path.resolve('reports594/baseline-sources/reina-grip582-view.js');
if(crypto.createHash('sha256').update(read(oldView)).digest('hex')!==manifest.view582SHA256)throw Error('594 historical grip archive changed');
const oldEdge=path.resolve('reports594/baseline-sources/sprite-edge577.js');
if(crypto.createHash('sha256').update(read(oldEdge)).digest('hex')!==manifest.edgeSHA256)throw Error('594 historical edge archive changed');
const map=new Map([[path.resolve('dist/crowd303.js'),archived],[path.resolve('dist/reina-grip582-view.js'),oldView],[path.resolve('dist/sprite-edge577.js'),oldEdge]]);
fs.readFileSync=function(p,...args){return read.call(this,map.get(path.resolve(String(p)))||p,...args);};
