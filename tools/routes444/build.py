"""Reuse the verified bounded package without rewriting its frozen receipts."""
from pathlib import Path
R=Path(__file__).resolve().parents[2]
p=R/'tools/district443/build.py'
s=p.read_text().replace("reports443","reports444")
exec(compile(s,str(p),'exec'),{'__file__':str(p),'__name__':'__main__'})
