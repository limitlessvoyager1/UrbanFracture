from pathlib import Path
import json
p=Path('dist/enemy-feedback-view497.js');s=p.read_text(encoding='utf-8');record=Path('source-art/repair550/import.json');d=json.loads(record.read_text(encoding='utf-8'))
old=json.dumps(d,separators=(',',':'));f=d['aidan']['frames'][5];f['hand'][0]-=4*f['scale'];f['hand'][1]+=3*f['scale']
assert old in s;s=s.replace(old,json.dumps(d,separators=(',',':')))
needle="c.translate(...q.hand);r.CombatView248.weapon(c,kind,";assert needle in s;s=s.replace(needle,"c.translate(...q.hand);if(kind==='crowbar')c.scale(.83,.83);r.CombatView248.weapon(c,kind,")
p.write_text(s,encoding='utf-8',newline='\n');record.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
# Preserve the same measured sockets in the reproducible importer.
p=Path('tools/repair550/import.py');s=p.read_text(encoding='utf-8').replace('(291,165)','(287,168)').replace(needle,"c.translate(...q.hand);if(kind==='crowbar')c.scale(.83,.83);r.CombatView248.weapon(c,kind,");p.write_text(s,encoding='utf-8',newline='\n')
print('Adjusted Aidan phase5 socket and visual-only Gus crowbar length; Native range unchanged')
