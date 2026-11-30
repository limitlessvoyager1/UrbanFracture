'use strict';
// Portable policy cases and the real filesystem case are separately mandatory.
const fs=require('fs'),crypto=require('crypto'),path=require('path'),Module=require('module');
const manifest=require('../../qa/system242/contracts460.json'),file=path.resolve(__dirname,'../../tests/qa242-policy.cjs'),source=fs.readFileSync(file,'utf8');
if(crypto.createHash('sha256').update(source).digest('hex')!==manifest.policy.sha256)throw Error('Frozen policy test changed');
const start=source.indexOf("test('report symlinks/junctions cannot redirect writes"),end=source.indexOf("test('recommendations never approve",start);
if(start<0||end<0||(source.match(/^test\(/gm)||[]).length!==22)throw Error('Unknown policy fixture');
const current=source.slice(0,start)+source.slice(end);
if((current.match(/^test\(/gm)||[]).length!==21)throw Error('Portable policy case lost');
const m=new Module(file);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));m._compile(current,file);
