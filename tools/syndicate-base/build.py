"""Build the retained live game, then add the base within the static archive cap."""
from concurrent.futures import ProcessPoolExecutor
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import lzma
import os
import shutil
import subprocess
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / 'dist'
OUT = ROOT / 'out'
BASE_ART = DIST / 'assets/syndicate-base'
CAP = 268435456
OPTIMIZE = Path(__file__).with_name('lossless-assets.txt').read_text().splitlines()


def optimize_lossless(relative):
    shipping = OUT / relative
    original = (DIST / relative).read_bytes()
    assert shipping.read_bytes() == original, relative
    assert b'VP8L' in original[12:70] and b'VP8 ' not in original[12:70], relative
    with Image.open(BytesIO(original)) as image:
        metadata = {k: image.info[k] for k in ('icc_profile', 'exif', 'xmp') if k in image.info}
        assert not getattr(image, 'is_animated', False), relative
        result = BytesIO()
        image.save(result, format='WEBP', lossless=True, quality=100, method=6, exact=True, **metadata)
        encoded = result.getvalue()
        with Image.open(BytesIO(encoded)) as new:
            assert new.size == image.size and new.mode == image.mode and new.tobytes() == image.tobytes(), relative
            assert all(new.info.get(k) == v for k, v in metadata.items()), relative
    if len(encoded) < len(original):
        shipping.write_bytes(encoded)
    return {'path': relative, 'sourceHash': sha256(original).hexdigest(),
            'savedBytes': len(original) - shipping.stat().st_size}


def verify():
    manifest = json.loads((OUT / '__source342-manifest.json').read_text())
    packed = (OUT / manifest['sourceFile']).read_bytes()
    modules = json.loads(lzma.decompress(packed, format=lzma.FORMAT_ALONE))
    for name in ('syndicate-base.js', 'syndicate-base-view.js', 'game.js', 'game360.js'):
        assert modules[name] == (DIST / name).read_text(encoding='utf8'), name
    for filename in ('index.html', 'downtown360.html'):
        entry = (OUT / filename).read_text(encoding='utf8')
        assert all(key in entry for key in ('playSyndicateBase', 'syndicate-base.js', 'syndicate-base-view.js')), filename
    for art in BASE_ART.glob('*.avif'):
        assert (OUT / art.relative_to(DIST)).read_bytes() == art.read_bytes(), art
        with Image.open(art) as image:
            assert image.width >= 820 and image.height >= 430, art
            image.verify()
    size = sum(((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512
               for p in OUT.rglob('*')) + 1024
    assert size < CAP, size
    return size


def main():
    # Exercise the existing exact-source publisher before the additional, independently
    # verified art is copied into its bounded static output.
    with TemporaryDirectory(dir=ROOT) as directory:
        staged = Path(directory) / BASE_ART.name
        BASE_ART.rename(staged)
        try:
            subprocess.run([sys.executable, 'tools/repair456/build.py'], cwd=ROOT, check=True,
                           env={**os.environ, 'PYTHONUTF8': '1'})
        finally:
            staged.rename(BASE_ART)
    with ProcessPoolExecutor(max_workers=5) as pool:
        receipt = list(pool.map(optimize_lossless, OPTIMIZE))
    shutil.copytree(BASE_ART, OUT / BASE_ART.relative_to(DIST))
    print(json.dumps({'expandedBytes': verify(), 'cap': CAP, 'art': len(list(BASE_ART.glob('*.avif'))),
                      'pixelExactBytesSaved': sum(x['savedBytes'] for x in receipt),
                      'originalSourceAssetsUnchanged': True}))


if __name__ == '__main__':
    main()
