'use strict';
// Preserve the pre173 fixtures. Their UI harness omits the later tactics chooser.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Module=require('node:module'),cp=require('node:child_process'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),fixtures=[
 ['tests/forest-controller125.test.cjs','5a41a72a32d0d1aa3e1042202ab44fa8711d8d7e241a572c255c32cf624a0986'],
 ['tests/forest-counter-controller127.test.cjs','b4f91b343fcbfd71dc932a47cb641fd0be0d070625fcb7b2dcb910c4427f4008']
];
if(process.argv[2]==='--fixture'){
 const [file,expected]=fixtures[Number(process.argv[3])],full=path.join(root,file);
 const original=fs.readFileSync(full,'utf8'),canonical=original.replaceAll('\r\n','\n');
 A.equal(crypto.createHash('sha256').update(canonical).digest('hex'),expected,'frozen fixture source');
 const anchor='run("ready=true;game.selectHero(\'forest\');game.playing=false");';
 A.equal(original.split(anchor).length,2,'one explicit setup adaptation');
 const source=original.replace(anchor,'run("ready=true;game.selectHero(\'forest\');game.playing=false;game.gunnerConfirmed173=true");');
 A.equal((source.match(/assert\(/g)||[]).length,(original.match(/assert\(/g)||[]).length,'all original assertions retained');
 const m=new Module(full);m.filename=full;m.paths=Module._nodeModulePaths(path.dirname(full));m._compile(source,full);
}else{
 for(let i=0;i<fixtures.length;i++)cp.execFileSync(process.execPath,[__filename,'--fixture',String(i)],{cwd:root,stdio:'inherit'});
 console.log('PASS Forest499 legacy controller bridge: missing tactics confirmation supplied; frozen assertions unchanged. Simulated controllers only; original raw failures remain recorded.');
}
