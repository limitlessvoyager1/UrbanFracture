from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[2]
F=Path('C:/Users/spiri/Documents/Codex/2026-11-15/ca/outputs/Release516/Urban_Fracture_Build_515_Repaired/assets')
source=R/'dist/assets'; destination=R/'artwork/assets'
assert source.resolve().is_relative_to(R.resolve()) and destination.resolve().is_relative_to(R.resolve())
destination.parent.mkdir(exist_ok=True)
assert source.is_dir() and not destination.exists()
source.rename(destination)
shutil.copytree(F,destination,dirs_exist_ok=True)
print('Canonical artwork preserved; repaired candidate overlaid without conversion.')
