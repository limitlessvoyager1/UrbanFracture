from pathlib import Path
import runpy
R=Path(__file__).resolve().parents[2]
runpy.run_path(str(R/'tools/audit472/verify.py'),run_name='__main__')
