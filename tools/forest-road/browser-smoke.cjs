'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {createRequire}=require('node:module');

const requireRender=createRequire(path.join(__dirname,'../fighter-render/package.json'));
const dist=path.resolve(__dirname,'../../dist');
const types={'.js':'text/javascript','.html':'text/html','.avif':'image/avif',
 '.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.css':'text/css'};
const scenes=['entrance','abandoned-vehicles','rockslide-bend','ranger-station','overlook','lake-bridge','base-approach'];

function serve(request,response){
 const pathname=new URL(request.url,'http://127.0.0.1').pathname;
 const file=path.resolve(dist,'.'+decodeURIComponent(pathname));
 if(!file.startsWith(dist+path.sep)){response.writeHead(403).end();return;}
 const stream=fs.createReadStream(file);
 stream.once('error',()=>response.writeHead(404).end());
 stream.once('open',()=>{
  response.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
  stream.pipe(response);
 });
 response.once('close',()=>stream.destroy());
}

async function waitForGame(page){
 await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:95000});
}

async function verify(browser,origin,filename){
 const page=await browser.newPage({viewport:{width:1100,height:650}});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 try{
  await page.goto(origin+'/'+filename,{waitUntil:'load',timeout:95000});
  await waitForGame(page);
  for(const key of scenes){
   const sample=await page.evaluate(key=>{
    game.selectHero('reina');
    const section=ForestRoad.levels[key];
    begin(section.zone,section.id);
    paused=true;
    draw();
    return {key:game.forestRoad?.key,playing:ForestRoad.active(game),width:canvas.width,height:canvas.height};
   },key);
   assert(sample.playing&&sample.width>0&&sample.height>0,filename);
   assert.equal(sample.key,key);
  }
  await page.evaluate(()=>{
   game.player.hp=61;
   game.player.defense=70;
   game.zoneClear=true;
   game.forestRoad.cleared.push('base-approach');
   UrbanEnvironmentUI156.save(game);
  });
  await page.reload({waitUntil:'load',timeout:95000});
  await waitForGame(page);
  const button=page.locator('#continueWorld156');
  assert(await button.isVisible(),filename+' must offer a saved Forest Road checkpoint');
  await button.click();
  const resumed=await page.evaluate(()=>({key:game.forestRoad?.key,hero:game.player.type,
   cleared:game.zoneClear,hp:game.player.hp,energy:game.player.defense}));
  assert.deepEqual(resumed,{key:'base-approach',hero:'reina',cleared:true,hp:61,energy:70},filename);
  assert.deepEqual(errors,[],filename);
  console.log('PASS Forest Road scenes and Continue Saved World in '+filename);
 }finally{
  await page.close();
 }
}

async function main(){
 const {chromium}=requireRender('playwright');
 const pinned=requireRender('./package.json').devDependencies.playwright;
 assert.equal(requireRender('playwright/package.json').version,pinned);
 const server=http.createServer(serve);
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({
   headless:true,executablePath:process.env.UF_CHROMIUM_EXECUTABLE||undefined
  });
  const origin='http://127.0.0.1:'+server.address().port;
  for(const filename of ['index.html','downtown360.html'])await verify(browser,origin,filename);
 }finally{
  await browser?.close();
  server.close();
 }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
