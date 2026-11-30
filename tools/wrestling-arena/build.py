"""Package the wrestling arena and check its source and image delivery."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import lzma
import runpy
import shutil
import subprocess
import sys

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[2]
PRIOR = ROOT / 'tools/mt-valor/build.py'
VALOR = runpy.run_path(str(PRIOR))
PUBLISHER = VALOR['PUBLISHER']
ART = PUBLISHER.DIST / 'assets/wrestling-arena'
EXTRA = Path(__file__).with_name('lossless-assets.txt').read_text().splitlines()
ALLEY = Path('assets/hotel-back-alley66.webp')


def compact_alley():
    # Retain the original Grand Hotel art in dist. Encode the shipping copy at
    # full resolution so the arena fits without downscaling its fighters.
    with Image.open(PUBLISHER.DIST / ALLEY) as image:
        metadata = {key: image.info[key] for key in ('icc_profile', 'exif', 'xmp') if key in image.info}
        image.save(PUBLISHER.OUT / ALLEY, quality=96, method=6, **metadata)


def verify_alley():
    original, target = PUBLISHER.DIST / ALLEY, PUBLISHER.OUT / ALLEY
    assert target.stat().st_size < original.stat().st_size
    with Image.open(original) as before, Image.open(target) as after:
        assert before.size == after.size and before.mode == after.mode == 'RGB'
        assert all(before.info.get(k) == after.info.get(k) for k in ('icc_profile', 'exif', 'xmp'))
        histogram = ImageChops.difference(before, after).histogram()
        mse = sum((i % 256) ** 2 * n for i, n in enumerate(histogram))/(before.width * before.height * 3)
        assert mse < 6.1, mse



def verify():
    size = VALOR['verify']()
    verify_alley()
    target = PUBLISHER.OUT / ART.relative_to(PUBLISHER.DIST)
    expected = {'ringside', 'street', 'lobby', 'locker', 'concourse', 'ring', 'live', 'fans', 'brandon', 'staff', 'brandon-extra', 'pin-ref', 'pin-brandon', 'pin-heroes'}
    assert {p.stem for p in target.glob('*.avif')} == expected
    for track in ('announcer.ogg', 'pinfall.ogg'):
        audio = (target / track).read_bytes()
        assert audio.startswith(b'OggS') and audio == (ART / track).read_bytes()
    for stem in sorted(expected):
        name = stem + '.avif'
        assert (target / name).read_bytes() == (ART / name).read_bytes(), name
        with Image.open(target / name) as image:
            if stem in {'fans', 'brandon', 'staff', 'brandon-extra', 'pin-ref', 'pin-brandon', 'pin-heroes'}:
                assert image.mode == 'RGBA' and image.width >= 300 and image.height >= (160 if stem == 'pin-brandon' else 200), name
            else:
                assert image.width >= 1536 and image.height >= 512, name
            if stem in {'live', 'ringside'}:
                assert image.width * 9 == image.height * 16, name
            image.verify()
    manifest = json.loads((PUBLISHER.OUT / '__source342-manifest.json').read_text())
    packed = (PUBLISHER.OUT / manifest['sourceFile']).read_bytes()
    modules = json.loads(lzma.decompress(packed, format=lzma.FORMAT_ALONE))
    for name in ('wrestling-arena.js', 'wrestling-arena-view.js'):
        assert modules[name] == (PUBLISHER.DIST / name).read_text(encoding='utf8'), name
    for name in ('index.html', 'downtown360.html'):
        entry = (PUBLISHER.OUT / name).read_text(encoding='utf8')
        assert all(module in entry for module in ('wrestling-arena.js', 'wrestling-arena-view.js')), name
    return size


def main():
    assert not set(EXTRA).intersection(PUBLISHER.OPTIMIZE + VALOR['AIRSTRIP']['EXTRA'] + VALOR['EXTRA'])
    with TemporaryDirectory(dir=ROOT) as folder:
        staged = Path(folder) / ART.name
        ART.rename(staged)
        try:
            subprocess.run([sys.executable, str(PRIOR)], cwd=ROOT, check=True)
        finally:
            staged.rename(ART)
    with ProcessPoolExecutor(max_workers=5) as pool:
        rows = list(pool.map(PUBLISHER.optimize_lossless, EXTRA))
    compact_alley()
    shutil.copytree(ART, PUBLISHER.OUT / ART.relative_to(PUBLISHER.DIST))
    print(json.dumps({'expandedBytes': verify(), 'plates': 6,
                      'pixelExactBytesSaved': sum(row['savedBytes'] for row in rows)}))


if __name__ == '__main__':
    main()
