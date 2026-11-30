"""Apply a startup repair to its verified production baseline."""
from hashlib import sha256
import json
import lzma
from pathlib import Path
import argparse
import re
import shutil

DIST = Path(__file__).resolve().parents[2] / "dist"
BASELINE_504 = "56ed2546c4c2346fae46"
BASELINE_505 = "0c9d7c733eca9486b326"
BASELINE_506 = "ef2bcfbff7bad08b1734"
BASELINE_507 = "1bad3507d6e13a7b7daf"
BASELINE_508 = "418826fa5188c1ffecc7"
BASELINE_509 = "2ac843c390acfa35864f"
BASELINE_510 = "ac8dd349b84caa3c2b1d"
PRACTICE_MODULES = (
    "audit-view135.js", "game360.js", "practice282.js",
    "player-resources340.js", "player-resources-ui340.js",
)
HELPER = "startup-artwork.js"
BROXTON_CHAIN_REMOVAL = "broxton-chain-view.js"
MODULES = (
    "game360.js", "sprites.js", "counter-ready499.js", "forest-grab501-view.js",
    "reina-costume.js", "jack-taylor-view.js", "uptown-view113.js",
    "prison-view224.js", "docks-view231.js", "chinatown-view235.js",
    "mall-view236.js", "stadium-view237.js", "subway-view238.js",
    "baylor-view237.js", "highway-view234.js", "hydro-view243.js",
    "workers-view233.js",
)
PAGES = ("index.html", "downtown360.html", "original-game.html")


def selection_build_badge(html, build_number):
    """Use the same release label on the fighter and starting-scene panels."""
    style = (
        '<style id="uf-build-label-style">'
        '.hero-select{position:relative}'
        '.uf-build-label{position:absolute;top:.75rem;right:.875rem;z-index:1;'
        'box-sizing:border-box;padding:.25rem .5rem;border:1px solid #425466;'
        'border-radius:4px;background:#101b29;color:#d6e4ef;font:600 .75rem/1.25 system-ui,sans-serif;'
        'white-space:nowrap;pointer-events:none}'
        '</style>'
    )
    label = f'<span class="uf-build-label">Build {build_number}</span>'
    if 'id="uf-build-label-style"' in html:
        return re.sub(r'<span class="uf-build-label">Build \d+</span>', label, html)
    for opening in (
        '<section class="hero-select" aria-label="Choose your fighter">',
        '<div id="overlay" class="overlay">',
    ):
        if html.count(opening) != 1:
            raise ValueError(f"Missing selection panel: {opening}")
        html = html.replace(opening, opening + label, 1)
    return html.replace("</head>", style + "</head>", 1)


def package(baseline, output, build_number=None, shoulder_review=False, backbreaker_review=False):
    old = json.loads((baseline / "__source342-manifest.json").read_text())
    packed = (baseline / old["sourceFile"]).read_bytes()
    revision = old["revision"]
    overlays = {
        BASELINE_504: MODULES,
        BASELINE_505: ("broxton-necklace-view498.js",),
        BASELINE_506: PRACTICE_MODULES,
        BASELINE_507: ("practice282.js",),
        BASELINE_508: ("practice282.js", "game360.js", "audit-view135.js"),
        BASELINE_510: (
            "broxton359-data.js", "broxton-gait359.js", "broxton-view497.js",
            "backup-view365.js", "counter-ready499.js", "broxton-costume-art.js", "broxton-gloves499.js",
            "broxton-necklace-view498.js", "broxton-body359.js", "broxton-chokeslam497-view.js",
            "broxton179.js", "broxton497.js", "broxton-chokeslam497-data.js", "game360.js",
            "wrestling-arena-view.js",
        ),
        BASELINE_509: ("broxton179.js", "broxton-view179.js", "game360.js", "grab-view497.js"),
    }
    if revision not in overlays or sha256(packed).hexdigest() != old["sha256"]:
        raise ValueError("Expected a verified production baseline")
    install_retry = revision == BASELINE_504
    broxton_review = revision == BASELINE_510
    if shoulder_review and not broxton_review:
        raise ValueError("The shoulder block review requires the Broxton release baseline")
    backbreaker = revision == BASELINE_509
    modules = json.loads(lzma.decompress(packed, format=lzma.FORMAT_ALONE))
    for name in overlays[revision]:
        if name not in modules:
            raise ValueError(f"Missing published module {name}")
        modules[name] = (DIST / name).read_text()
    if broxton_review:
        modules[BROXTON_CHAIN_REMOVAL] = (DIST / BROXTON_CHAIN_REMOVAL).read_text()
        entry = "function paintFighter(c,f,t,scale) {"
        main_renderer = modules["game360.js"]
        original_renderer = modules["original-game360.js"]
        if original_renderer.count(entry) != 1:
            raise ValueError("Unexpected original fighter renderer")
        prone_handler = main_renderer.split(entry, 1)[1].splitlines()[1]
        if "BroxtonChokeslam497View?.proneVictim" not in prone_handler:
            raise ValueError("Missing Broxton prone renderer")
        handlers = prone_handler
        if backbreaker_review:
            start = main_renderer.index("  const pair=f.pairVisual;", main_renderer.index(entry))
            stop = main_renderer.index("  if(globalThis.KiyomiCityView", start)
            handlers += "\n" + main_renderer[start:stop].rstrip()
            sort = ".sort((a,b)=>globalThis.OrionView384?.foregroundLift"
            if original_renderer.count(sort) != 1:
                raise ValueError("Unexpected original fighter sort")
            order = ("a.pairVisual?.kneeContact&&a.pairVisual.owner===b?1:"
                     "b.pairVisual?.kneeContact&&b.pairVisual.owner===a?-1:")
            original_renderer = original_renderer.replace(sort, sort.replace("=>", "=>" + order))
        modules["original-game360.js"] = original_renderer.replace(entry, entry + "\n" + handlers)
    if backbreaker_review:
        if not broxton_review:
            raise ValueError("The Broxton fixes require the Broxton release baseline")
        for name in ("broxton-backbreaker179-data.js", "broxton-backbreaker179-view.js",
                     "spear137.js", "spear137-view.js", "paired-motion.js", "broxton-reactions513-data.js"):
            modules[name] = (DIST / name).read_text()
    if shoulder_review:
        for name in ("broxton-lariat244-view.js", "broxton-shoulder179-data.js", "broxton-shoulder179.js"):
            modules[name] = (DIST / name).read_text()
    if install_retry:
        modules[HELPER] = (DIST / HELPER).read_text()
    packed = lzma.compress(
        json.dumps(modules, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode(),
        format=lzma.FORMAT_ALONE, preset=4,
    )
    checksum = sha256(packed).hexdigest()
    revision = checksum[:20]
    source = f"__source342-{revision}.lzma"
    loader = f"__code342-{revision}.js"
    loader_code = (baseline / old["loaderFile"]).read_text()
    marker = '<script>UF342("core.js");</script>'
    pages = {}
    for name in PAGES:
        html = (baseline / name).read_text()
        if html.count(marker) != 1 or html.count(old["loaderFile"]) != 1:
            raise ValueError(f"Unexpected entry point layout in {name}")
        if install_retry:
            html = html.replace(marker, f'<script>UF342("{HELPER}");</script>' + marker)
        if broxton_review:
            body = '<script>UF342("broxton-body359.js");</script>'
            if body not in html:
                raise ValueError(f"Missing Broxton body renderer in {name}")
            html = html.replace(body, f'<script>UF342("{BROXTON_CHAIN_REMOVAL}");</script>' + body, 1)
        if shoulder_review:
            shoulder_entry = '<script>UF342("broxton497.js");</script>'
            if html.count(shoulder_entry) != 1:
                raise ValueError(f"Missing Broxton combat module in {name}")
            html = html.replace(
                shoulder_entry, shoulder_entry
                + '<script>UF342("broxton-shoulder179-data.js");UF342("broxton-shoulder179.js");</script>',
            )
        if backbreaker_review:
            view = '<script>UF342("broxton-view497.js");</script>'
            if html.count(view) != 1:
                raise ValueError(f"Missing Broxton core view in {name}")
            html = html.replace(view, '<script>UF342("broxton-reactions513-data.js");</script>' + view)
            entry = '<script>UF342("broxton497.js");</script>'
            if html.count(entry) != 1:
                raise ValueError(f"Missing Broxton combat module in {name}")
            html = html.replace(entry, entry
                + '<script>UF342("broxton-backbreaker179-data.js");UF342("broxton-backbreaker179-view.js");</script>')
        unknown = set(re.findall(r'UF342\("([^"]+)"\)', html)).difference(modules)
        if unknown:
            raise ValueError(f"Missing modules for {name}: {unknown}")
        if build_number is not None:
            html = selection_build_badge(html, build_number)
        pages[name] = html.replace(old["loaderFile"], loader)

    shutil.copytree(baseline, output)
    if backbreaker_review:
        # Keep the retired atlases in source while staying within the expanded
        # archive size limit. The shipping renderers use other pose sets.
        for name in ("broxton-clinch-v4.webp", "broxton-grapples-v2.webp"):
            if any(Path(name).stem in source for source in (*modules.values(), *pages.values())):
                raise ValueError(f"The obsolete Broxton atlas {name} is still referenced")
            (output / "assets/sprites" / name).unlink(missing_ok=True)
        shutil.copytree(DIST / "assets/broxton-backbreaker", output / "assets/broxton-backbreaker")
        for name in ("reactions", "recovery", "combat"):
            atlas = f"assets/broxton497/{name}-513.webp"
            shutil.copyfile(DIST / atlas, output / atlas)
    if shoulder_review:
        shutil.copytree(DIST / "assets/broxton-shoulder", output / "assets/broxton-shoulder")
    if broxton_review:
        for art in (
            "assets/bank-elevator-v2.webp",
            "assets/broxton498/chain-removal.webp",
            "assets/broxton497/grab-special-navy-opening.webp",
            "assets/broxton497/grab-special-burgundy-opening.webp",
        ):
            shutil.copyfile(DIST / art, output / art)
        replacements = {
            **{f"assets/broxton369/{mode}-review.webp": f"assets/broxton369/{mode}.webp"
               for mode in ("walk", "run")},
            **{f"assets/broxton497/burgundy-{i}-review.webp": f"assets/broxton497/burgundy-{i}.webp"
               for i in range(4)},
            "assets/broxton366/call-review.webp": "assets/broxton366/call.webp",
            "assets/broxton-costumes/call-review.webp": "assets/broxton-costumes/call.webp",
            **{f"assets/broxton-costumes/{mode}-review.webp": f"assets/broxton-costumes/{mode}.webp"
               for mode in ("walk", "run")},
        }
        for new, old_art in replacements.items():
            shutil.copyfile(DIST / new, output / new)
            (output / old_art).unlink()
    if backbreaker:
        names = ["backbreaker-navy", "backbreaker-burgundy", *(f"navy-{i}" for i in range(4))]
        for sprite in names:
            name = f"assets/broxton497/{sprite}.webp"
            shutil.copyfile(DIST / name, output / name)
    for name in (old["sourceFile"], old["loaderFile"]):
        (output / name).unlink()
    (output / source).write_bytes(packed)
    (output / loader).write_text(loader_code.replace(old["sourceFile"], source))
    for name, html in pages.items():
        (output / name).write_text(html)
    (output / "__source342-manifest.json").write_text(json.dumps({
        "revision": revision, "sourceFile": source, "loaderFile": loader, "sha256": checksum,
    }, indent=2) + "\n")
    print(f"Packaged startup repair {revision}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--build-number", type=int)
    parser.add_argument("--shoulder-review", action="store_true")
    parser.add_argument("--backbreaker-review", action="store_true")
    args = parser.parse_args()
    package(args.baseline.resolve(), args.output.resolve(), args.build_number, args.shoulder_review, args.backbreaker_review)
