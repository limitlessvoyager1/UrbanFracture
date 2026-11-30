from pathlib import Path
import json
p=Path('dist/legthrow-view286.js');s=p.read_text()
data={n:json.loads(Path('source-art/repair538/pass7/'+n+'-import.json').read_text()) for n in ['niko','marcus']}
hands=[[311,115],[264,100],[269,283],[280,381],[310,397],[285,343],[255,204],[245,122]]
for i,(x,y) in enumerate(hands):
 q=data['niko']['frames'][i];q['hand']=[(x+i%4*384-q['rect'][0]-q['root'][0])*q['scale'],(y+i//4*512-q['rect'][1]-q['root'][1])*q['scale']]
block='''
// Repair543: common-scale authored bodies; native action and recovery clocks unchanged.
const family543=DATA,images543={niko:new Image(),marcus:new Image()};
const ready543=Promise.all(Object.keys(images543).map(name=>new Promise(done=>{const im=images543[name];im.onload=()=>done(true);im.onerror=()=>done(false);im.src=family543[name].src;})));S.ready=Promise.all([S.ready,ready543]);
function familyIndex543(s){const n=s.frame;return n<10?0:n<31?-1:n<40?0:n<63?1:n<67?2:n<82?3:n<137?4:n<149?5:n<161?6:7;}
function familyDraw543(c,name,index){const im=images543[name],q=family543[name].frames[index];if(!im.naturalWidth)return false;c.imageSmoothingEnabled=true;c.drawImage(im,...q.rect,q.x,q.y,q.w,q.h);return true;}
function familyHands543(s){const i=familyIndex543(s);return images543.niko.naturalWidth&&i>=0?[family543.niko.frames[i].hand.map((x,n)=>x/(n?.87:.9))]:handPoints541[s.pose];}
function marcusEligible543(f){return !!(r.EnemyFeedbackView497?.canonicalMarcus539(f)&&images543.marcus.naturalWidth);}
'''.replace('DATA',json.dumps(data,separators=(',',':')))
s=s.replace('const M=(a,b,u)=>a+(b-a)*u;', 'const M=(a,b,u)=>a+(b-a)*u;'+block)
s=s.replace('const hand=[49.5,-19.575],','const hand=images543.niko.naturalWidth?family543.niko.frames[4].hand:[49.5,-19.575],')
s=s.replace('hands=handPoints541[s.pose];let grip=null','hands=familyHands543(s);let grip=null')
s=s.replace("const key=kevin?", "const mi=impact?0:s.frame<31?1:s.frame<40?0:s.frame<63?2:3,marcus=marcusEligible543(f);const key=marcus?'marcus543/'+mi:kevin?")
s=s.replace('if(kevin)return r.EnemyFeedbackView497.kevinBody541', "if(marcus)return familyDraw543(c,'marcus',mi);if(kevin)return r.EnemyFeedbackView497.kevinBody541")
s=s.replace('q.reactionSource541=kevin?',"q.reactionSource541=marcus?{src:family543.marcus.src,index:mi}:kevin?")
# Hand occlusion uses the same new source pixels and common scale as the hero.
needle='function gripHands541(c,v,s,z){'
replacement='''function gripHands541(c,v,s,z){if(images543.niko.naturalWidth&&s.frame>=37&&s.frame<63){const q=family543.niko.frames[familyIndex543(s)],p=z.p,[x,y]=q.hand,k=q.scale,rad=7;c.save();c.translate((p.x-v.x)/(v.dir*z.vs),(p.y-v.y)/z.vs);c.scale(s.action.dir185/v.dir*z.hs/z.vs,z.hs/z.vs);c.drawImage(images543.niko,q.rect[0]+(x-q.x-rad)/k,q.rect[1]+(y-q.y-rad)/k,2*rad/k,2*rad/k,x-rad,y-rad,2*rad,2*rad);c.restore();return;}'''
s=s.replace(needle,replacement)
s=s.replace("if(f.type==='niko'&&s?.action===f.act&&s.pose>=0&&atlas.naturalWidth)","if(f.type==='niko'&&s?.action===f.act&&(s.pose>=0||images543.niko.naturalWidth)&&atlas.naturalWidth)")
s=s.replace('if(!punchHero541(c,s))paint(c,s.pose);',"if(!punchHero541(c,s)){const i=familyIndex543(s);if(i>=0&&images543.niko.naturalWidth){c.save();c.scale(1/.9,1/.87);familyDraw543(c,'niko',i);c.restore();f.family543={source:family543.niko.src,index:i};}else paint(c,s.pose);}")
s=s.replace('r.LegThrowView286={','r.LegThrowView286={family543,images543,ready543,familyIndex543,familyHands543,marcusEligible543,')
p.write_text(s,newline='\r\n')

