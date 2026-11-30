from pathlib import Path
p=Path('tools/repair550/forest-proof.cjs');s=p.read_text(encoding='utf-8');assert 'calls550' not in s
s=s.replace("const selection=api.sample519(g),before=snapshot(g)","const calls550=[],draw550=c.drawImage; c.drawImage=function(im,...args){if(im.renderSource)calls550.push(im.renderSource.split('?')[0]);return draw550.call(this,im,...args);};const selection=api.sample519(g),before=snapshot(g)")
s=s.replace("A.equal(snapshot(g),before,'Native unchanged while painting '+label);","c.drawImage=draw550;if(api.frontEligible550(g)){A(calls550.includes('assets/repair550/forest-front-hold.webp'),'actual new front source '+label);if(g.forestGrab501.phase==='hold'&&!g.gunner125.z)A(calls550.includes('assets/repair550/gunner-hold.webp'),'grounded companion source including first contact '+label);}A.equal(snapshot(g),before,'Native unchanged while painting '+label);")
s=s.replace('rows.push({label,file,selection:', 'rows.push({label,file,calls550,selection:')
p.write_text(s,encoding='utf-8')
