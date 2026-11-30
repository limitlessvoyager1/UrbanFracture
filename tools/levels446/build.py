"""Reuse the bounded publisher while keeping prior frozen packaging receipts intact."""
from pathlib import Path
import os,subprocess,sys
R=Path(__file__).resolve().parents[2]
V=R/'reports446'; V.mkdir(exist_ok=True)
saved={str(p.relative_to(R)):p.read_bytes() for p in (R/'reports445').rglob('*') if p.is_file()}
try:
    subprocess.run([sys.executable,str(R/'tools/routes445/build.py')],cwd=R,check=True,env={**os.environ,'UF_FINAL_HOSPITAL_PACKAGE':'1'})
    # Original two roof plates remain in source/Git but are no longer loaded.
    import hashlib,json
    omissions=[]
    for name in ['roof-hospital.avif','roof-annex-hospital.avif']:
        rel='assets/hospital-rebuild/'+name;p=R/'out'/rel
        if p.exists():
            assert p.read_bytes()==(R/'dist'/rel).read_bytes()
            omissions.append({'path':rel,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()});p.unlink()
    output=R/'out'
    expanded=sum(((p.stat().st_size+511)//512)*512+512 for p in output.rglob('*') if p.is_file())
    expanded+=sum(512 for p in output.rglob('*') if p.is_dir())+1024
    assert expanded<268435456,expanded
    (V/'roof-omissions.json').write_text(json.dumps(omissions,indent=2))
    for p in (R/'reports445').rglob('*'):
        if p.is_file() and (str(p.relative_to(R)) not in saved or p.read_bytes()!=saved[str(p.relative_to(R))]):
            q=V/'packaging'/p.relative_to(R/'reports445');q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(p.read_bytes())
finally:
    for rel,b in saved.items():(R/rel).write_bytes(b)
