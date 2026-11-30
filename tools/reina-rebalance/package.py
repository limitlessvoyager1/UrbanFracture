"""Overlay the reviewed Reina changes on the retained Build 503 site output."""
import hashlib
import json
import lzma
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUILD_503_REVISION = "8acbd80c3221822e1784"
MODULES = (
    "attack297.js", "audit135.js", "charge130.js", "combat134.js",
    "counters248.js", "defense496.js", "game.js", "game360.js", "plane304.js",
    "reina-hook272.js", "reina-stance378.js", "reina-view381.js",
    "reina-view382.js", "reina119.js", "reina123.js", "reina279.js",
    "reina381.js", "style310.js", "tornado130.js", "unique311.js",
)
MAIN_PAGES = ("index.html", "downtown360.html")
LEGACY_PAGE = "original-game.html"
MODULE_REFERENCE = re.compile(r'UF342\("([^"]+)"\)')


def prepare(baseline: Path, output: Path) -> None:
    manifest = json.loads((baseline / "__source342-manifest.json").read_text())
    if manifest["revision"] != BUILD_503_REVISION:
        raise ValueError("Expected the retained Build 503 site output")
    original_archive = (baseline / manifest["sourceFile"]).read_bytes()
    if hashlib.sha256(original_archive).hexdigest() != manifest["sha256"]:
        raise ValueError("Build 503 source archive checksum mismatch")

    bank = json.loads(lzma.decompress(original_archive, format=lzma.FORMAT_ALONE))
    legacy_html = (baseline / LEGACY_PAGE).read_text()
    for name in set(MODULE_REFERENCE.findall(legacy_html)).intersection(MODULES):
        alias = "pre-reina-" + name
        bank[alias] = bank[name]
        legacy_html = legacy_html.replace(f'UF342("{name}")', f'UF342("{alias}")')
    for name in MODULES:
        if name not in bank:
            raise ValueError(f"Build 503 is missing {name}")
        bank[name] = (ROOT / "dist" / name).read_text()

    # Sort keys so aliases have a stable order across Python processes.
    payload = json.dumps(bank, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()
    packed = lzma.compress(payload, format=lzma.FORMAT_ALONE, preset=4)
    digest = hashlib.sha256(packed).hexdigest()
    revision = digest[:20]
    source_name = f"__source342-{revision}.lzma"
    loader_name = f"__code342-{revision}.js"
    loader = (baseline / manifest["loaderFile"]).read_text()
    if loader.count(manifest["sourceFile"]) != 1:
        raise ValueError("Build 503 loader reference is ambiguous")

    pages = {name: (baseline / name).read_text() for name in MAIN_PAGES}
    pages[LEGACY_PAGE] = legacy_html
    for name, html in pages.items():
        if html.count(manifest["loaderFile"]) != 1:
            raise ValueError(f"{name} does not reference the Build 503 loader once")
        if set(MODULE_REFERENCE.findall(html)).difference(bank):
            raise ValueError(f"{name} references modules missing from the source archive")

    shutil.copytree(baseline, output)
    (output / manifest["sourceFile"]).unlink()
    (output / manifest["loaderFile"]).unlink()
    (output / source_name).write_bytes(packed)
    (output / loader_name).write_text(loader.replace(manifest["sourceFile"], source_name))
    for name, html in pages.items():
        (output / name).write_text(html.replace(manifest["loaderFile"], loader_name))
    (output / "__source342-manifest.json").write_text(json.dumps({
        "revision": revision, "sourceFile": source_name, "loaderFile": loader_name,
        "sha256": digest,
    }, indent=2) + "\n")
    print(f"Packaged {revision} from Build 503 with {len(MODULES)} reviewed Reina modules")


if __name__ == "__main__":
    prepare(*(Path(arg).resolve() for arg in sys.argv[1:]))
