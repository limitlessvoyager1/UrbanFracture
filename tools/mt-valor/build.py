"""Package Mt. Valor and verify the published plates and exact runtime source."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import lzma
import runpy
import shutil
import subprocess
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PRIOR = ROOT / 'tools/private-airstrip/build.py'
AIRSTRIP = runpy.run_path(str(PRIOR))
PUBLISHER = AIRSTRIP['PUBLISHER']
ART = PUBLISHER.DIST / 'assets/mt-valor'
EXTRA = Path(__file__).with_name('lossless-assets.txt').read_text().splitlines()


def verify():
    size = AIRSTRIP['verify']()
    target = PUBLISHER.OUT / ART.relative_to(PUBLISHER.DIST)
    expected = {'foothills', 'overlook', 'upper', 'summit', 'creek-cave', 'crystal-cave', 'laboratory'}
    assert {p.stem for p in target.iterdir()} == expected
    for name in sorted(expected):
        rel = name + '.avif'
        assert (target / rel).read_bytes() == (ART / rel).read_bytes(), rel
        with Image.open(target / rel) as image:
            assert image.width >= 1500 and image.height >= 500, rel
            image.verify()
    manifest = json.loads((PUBLISHER.OUT / '__source342-manifest.json').read_text())
    packed = (PUBLISHER.OUT / manifest['sourceFile']).read_bytes()
    modules = json.loads(lzma.decompress(packed, format=lzma.FORMAT_ALONE))
    for name in ('mt-valor.js', 'mt-valor-view.js', 'messages-ui335.js'):
        assert modules[name] == (PUBLISHER.DIST / name).read_text(encoding='utf8'), name
    for name in ('index.html', 'downtown360.html'):
        entry = (PUBLISHER.OUT / name).read_text(encoding='utf8')
        assert all(s in entry for s in ('mt-valor.js', 'mt-valor-view.js', 'playMtValor')), name
    return size


def main():
    assert not set(EXTRA).intersection(PUBLISHER.OPTIMIZE + AIRSTRIP['EXTRA'])
    with TemporaryDirectory(dir=ROOT) as folder:
        staged = Path(folder) / ART.name
        ART.rename(staged)
        try:
            subprocess.run([sys.executable, str(PRIOR)], cwd=ROOT, check=True)
        finally:
            staged.rename(ART)
    with ProcessPoolExecutor(max_workers=5) as pool:
        rows = list(pool.map(PUBLISHER.optimize_lossless, EXTRA))
    shutil.copytree(ART, PUBLISHER.OUT / ART.relative_to(PUBLISHER.DIST))
    print(json.dumps({'expandedBytes': verify(), 'plates': 7,
                      'pixelExactBytesSaved': sum(row['savedBytes'] for row in rows)}))


if __name__ == '__main__':
    main()
