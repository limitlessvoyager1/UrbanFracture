const fs=require('fs'),A=require('assert/strict');const p='dist/forest504-view.js';let s=fs.readFileSync(p,'utf8');A(!s.includes('hero-size562-v1'));
// Existing primary arm/blade registration solves the unchanged native endpoints
// through the new visual scale, rather than moving hitboxes with the artwork.
const old='k=D.scale*1.10*.95,desired=';A.equal(s.split(old).length,2);s=s.replace(old,"k=D.scale*1.10*.95*(r.HeroSize562?.factor({type:'forest'})??1),desired=");
s+='\n'+fs.readFileSync('tools/repair562/hero-size.js','utf8');fs.writeFileSync(p,s);console.log('Installed identity visual factors; native source untouched.');
