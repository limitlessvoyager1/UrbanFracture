const fs=require('fs'),{load}=require('../publish516/published-runtime.cjs'),{N}=load(555),rows=[];
for(const option of N.Practice278.options(new N.Brawler()).filter(q=>q.available)){
 const g=new N.Brawler();g.selectHero('niko');try{N.Practice282.setup(g,{id:option.id});rows.push({id:option.id,status:'setup-passed',enemies:g.enemies.length});}catch(e){rows.push({id:option.id,status:'setup-failed',error:e.message});}
}
const old=JSON.parse(fs.readFileSync('reports548/regression/front-choreography-review.json'));
fs.mkdirSync('reports555',{recursive:true});fs.writeFileSync('reports555/triage.json',JSON.stringify({practiceSetup:rows,choreographyFindings:old.findings.filter(q=>q.status!=='resolved'),fullCertification:false},null,2)+'\n');
console.log(JSON.stringify({options:rows.length,setupFailures:rows.filter(q=>q.status==='setup-failed'),unresolvedChoreography:old.findings.filter(q=>q.status!=='resolved').map(q=>q.id)}));
