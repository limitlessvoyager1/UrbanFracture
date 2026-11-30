from pathlib import Path
import json,hashlib,difflib
root=Path(__file__).resolve().parents[2];out=root/'tools/gunner505';records=[];diff=[]
def make(file,replacements):
 raw=(root/file).read_bytes();old=raw.decode().replace('\r\n','\n');new=old
 for before,after in replacements:
  assert new.count(before)==1,(file,before[:100],new.count(before));new=new.replace(before,after)
 records.append(dict(file=file,beforeSHA256=hashlib.sha256(raw).hexdigest(),replacements=[dict(before=a,after=b)for a,b in replacements],scope='PROPOSAL ONLY; not applied to dist'))
 diff.extend(difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='a/'+file,tofile='b/'+file))
a=(root/'dist/gunner499.js').read_text()
ready="if(!rollout.enabled||!dog?.enabled"
move=a[a.index('function move(g,t,dt,bite=false)'):a.index('\nconst priorTask=')]
oldgate="if(Math.abs((v.x-d.x)*t.dir499-contactDistance(g,t))<=config.contactTolerance&&Math.abs(d.y-v.y)<=config.lane&&!t.spent){"
newmove=move.replace("const d=g.gunner125,v=t.enemy;", "const d=g.gunner125,v=t.enemy,source=N.Gunner505?.contact?.(g,t);").replace("F.dogMove(g,v.x-t.dir499*contactDistance(g,t),v.y,dt", "F.dogMove(g,source?.stopX??v.x-t.dir499*contactDistance(g,t),source?.stopY??v.y,dt")
make('dist/gunner499.js',[(ready,"if(!rollout.enabled)return N.Gunner505?.readyFor?.(g,v)===true;\n if(!dog?.enabled"),("function contactDistance(g,t){", "function contactDistance(g,t){\n const source=N.Gunner505?.contact?.(g,t);if(source)return source.distance;"),(move,newmove),(oldgate,"const source=N.Gunner505?.contact?.(g,t),touching=source?Math.hypot(d.x-source.stopX,d.y-source.stopY)<=source.tolerance:Math.abs((v.x-d.x)*t.dir499-contactDistance(g,t))<=config.contactTolerance&&Math.abs(d.y-v.y)<=config.lane;\n if(touching&&!t.spent){")])
make('dist/maul175.js',[("const distance=Math.hypot(v.x-d.x,(v.y-d.y)*1.8);", "const source=N.Gunner505?.contact?.(g,t),distance=Math.hypot(v.x-d.x,(v.y-d.y)*1.8);"),("move(g,v.x-t.dir*38,v.y,dt,720);", "move(g,source?.stopX??v.x-t.dir*38,source?.stopY??v.y,dt,720);"),("if(Math.abs(d.x-v.x)<=65&&Math.abs(d.y-v.y)<=26&&", "if((source?Math.hypot(d.x-source.stopX,d.y-source.stopY)<=source.tolerance:Math.abs(d.x-v.x)<=65&&Math.abs(d.y-v.y)<=26)&&")])
(out/'native-geometry-patch.json').write_text(json.dumps(dict(status='ROOT REVIEW/APPLY ONLY; no dist edits performed',bridge='N.Gunner505 validates exact root.Gunner505View identity/sourceVerified/enabled/fixedpairRevision and sourceReady/registered/actor/dog/task refs/finite2Dstop/tolerance<=min(2,maxRootError). No provider means original branches exactly.',changes='Source-correct approach stop/contact may change absolute approach reach/contacttime; all admission ranges/lanes, speeds, leap thresholds/durations, damage/cadence/cooldowns, relative38f/177impact schedules and protectedownership remain unchanged.',records=records),indent=2))
(out/'native-geometry.patch').write_text(''.join(diff));print('proposal guarded replacements',sum(len(q['replacements'])for q in records))
