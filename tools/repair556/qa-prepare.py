from pathlib import Path
R=Path(__file__).resolve().parents[2]
p=R/'tests/weather555-ui.cjs';s=p.read_text(encoding='utf8');dest=R/'source-archive/repair556/weather555-ui.cjs';dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(p.read_bytes())
s=s.replace('code+=`', '''code=code.replace('class CombatAudio','Object.assign(sb,{setTimeout});class CombatAudio');
code+=`''')
s=s.replace("const weatherTable=body.querySelector('[data-content]').children.find(e=>e.tag==='table');", """ok(body.querySelector('[data-content]').children.some(e=>e.textContent?.includes('Preparing')),'calculation returns control with a loading state');
let weatherTable;const deadline556=Date.now()+30000;while(!(weatherTable=body.querySelector('[data-content]').children.find(e=>e.tag==='table'))){if(Date.now()>deadline556)throw Error('Forecast timed out');await new Promise(done=>setTimeout(done,1));}
F.key({key:'ArrowDown',preventDefault(){}});eq(body.querySelector('[data-content]').scrollTop,180,'D-pad/down scrolls hourly forecast');""")
s=s.replace("const mod={exports:{}};new Function('require','module','exports','__dirname','__filename',code)(require,mod,mod.exports,__dirname,file);", "const mod={exports:{}},AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;new AsyncFunction('require','module','exports','__dirname','__filename','setTimeout',code)(require,mod,mod.exports,__dirname,file,setTimeout).catch(e=>{console.error(e);process.exitCode=1;});")
p.write_text(s,encoding='utf8',newline='\n')
# Exercise the new isolated window-preview controls through the unchanged real home UI fixture.
s=(R/'tests/home434-ui.cjs').read_text(encoding='utf8');anchor="console.log('PASS434 UI Shift/R2 run, release/idle, high-DPI canvas and pause');"
extra="""const live556=q434.environment156,original556=JSON.stringify(live556.reproduction());
hb338.querySelectorAll('button').find(b=>b.textContent==='Window preview').click();
for(const [label,hour,wet]of [['Day clear preview',12,false],['Night clear preview',23,false],['Day rain preview',12,true],['Night rain preview',23,true]]){
 hb338.querySelectorAll('button').find(b=>b.textContent===label).click();const e=q434.environment156.effective();eq(e.hour,hour,'preview clock '+label);eq(e.rain>0,wet,'preview rain '+label);eq(JSON.stringify(live556.reproduction()),original556,'original world never changes');
}
hb338.querySelectorAll('button').find(b=>b.textContent==='Restore live world').click();eq(q434.environment156,live556,'same world object restored');eq(JSON.stringify(live556.reproduction()),original556,'exact world restored');
hb338.querySelectorAll('button').find(b=>b.textContent==='Return to title').click();ok(!sb.HomeUI327.openState,'preview ends with isolated home');
console.log('PASS556 real home UI day/night/rain previews restore exact original world');
"""
assert s.count(anchor)==1;(R/'tests/home556-ui.cjs').write_text(s.replace(anchor,extra+anchor),encoding='utf8',newline='\n')
print('Prepared versioned async Weather fixture and exact isolated home preview UI checks.')
