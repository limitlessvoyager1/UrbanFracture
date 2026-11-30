"""Package the Obsidian Ridge route within the existing static hosting limit."""
from concurrent.futures import ProcessPoolExecutor
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import lzma
import shutil
import subprocess
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'dist/assets/private-airstrip'
EXTRA = Path(__file__).with_name('lossless-assets.txt').read_text().splitlines()
SPEC = spec_from_file_location('syndicate_publisher', ROOT / 'tools/syndicate-base/build.py')
PUBLISHER = module_from_spec(SPEC)
sys.modules[SPEC.name] = PUBLISHER
SPEC.loader.exec_module(PUBLISHER)


def verify():
    target = PUBLISHER.OUT / ART.relative_to(PUBLISHER.DIST)
    names = {'runway.avif', 'apron.avif', 'gate.avif', 'hangar.avif'}
    assert {p.name for p in target.iterdir()} == names
    for name in sorted(names):
        assert (target / name).read_bytes() == (ART / name).read_bytes(), name
        with Image.open(target / name) as image:
            assert image.width >= 1920 and image.height >= 640, name
            image.verify()
    size = PUBLISHER.verify()
    manifest = json.loads((PUBLISHER.OUT / '__source342-manifest.json').read_text())
    packed = (PUBLISHER.OUT / manifest['sourceFile']).read_bytes()
    modules = json.loads(lzma.decompress(packed, format=lzma.FORMAT_ALONE))
    for name in ('private-airstrip.js', 'private-airstrip-view.js', 'airport309.js', 'messages-ui335.js'):
        assert modules[name] == (PUBLISHER.DIST / name).read_text(encoding='utf8'), name
    for name in ('index.html', 'downtown360.html'):
        entry = (PUBLISHER.OUT / name).read_text(encoding='utf8')
        assert all(script in entry for script in ('private-airstrip.js', 'private-airstrip-view.js')), name
    return size


def main():
    assert not set(EXTRA).intersection(PUBLISHER.OPTIMIZE)
    with TemporaryDirectory(dir=ROOT) as folder:
        staged = Path(folder) / ART.name
        ART.rename(staged)
        try:
            subprocess.run([sys.executable, str(SPEC.origin)], cwd=ROOT, check=True)
        finally:
            staged.rename(ART)
    with ProcessPoolExecutor(max_workers=5) as pool:
        rows = list(pool.map(PUBLISHER.optimize_lossless, EXTRA))
    shutil.copytree(ART, PUBLISHER.OUT / ART.relative_to(PUBLISHER.DIST))
    print(json.dumps({'expandedBytes': verify(), 'airstripPlates': 4,
                      'pixelExactBytesSaved': sum(row['savedBytes'] for row in rows)}))


if __name__ == '__main__':
    main()
