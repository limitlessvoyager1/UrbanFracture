"""Run the existing package verifier while preserving its historical receipt."""
from pathlib import Path
R=Path(__file__).resolve().parents[2]
original=R/'tools/orion384/verify.py'
source=original.read_text(encoding='utf-8')
old="R/'reports384/package-verification.json'"
assert source.count(old)==1
source=source.replace(old,"R/'reports433/package-verification.json'")
exec(compile(source,str(original),'exec'),{'__file__':str(original),'__name__':'__main__'})
