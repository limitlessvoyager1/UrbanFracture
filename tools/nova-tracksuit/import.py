"""Register the costume drawings to the original Nova canvases and pack the runtime atlas."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


def transparent_foreground(cell):
    rgba = np.asarray(cell.convert("RGBA")).copy()
    colors = rgba[:, :, :3].astype(np.int16)
    border = np.concatenate([colors[0], colors[-1], colors[:, 0], colors[:, -1]])
    background = np.median(border, axis=0)
    distance = np.max(np.abs(colors - background), axis=2)
    opaque = (distance > 13) & (rgba[:, :, 3] > 80)
    labels, _ = ndimage.label(opaque, structure=np.ones((3, 3)))
    counts = np.bincount(labels.ravel())
    counts[0] = 0
    if not counts.max():
        raise ValueError("The sprite cell is empty.")
    body = labels == counts.argmax()
    body = ndimage.binary_closing(body, iterations=2) | body
    edge = ndimage.binary_dilation(body) & ~body
    alpha = np.zeros(body.shape, dtype=np.uint8)
    alpha[body] = rgba[:, :, 3][body]
    alpha[edge] = np.clip((distance[edge] - 3) * 21, 0, 180).astype(np.uint8)
    rgba[:, :, 3] = alpha
    return Image.fromarray(rgba).crop(Image.fromarray(alpha).getbbox())


def assemble(stage, root, partial):
    manifest = json.loads((stage / "manifest.json").read_text())
    sheets = {}
    size = 208
    row_width = 8
    atlas = Image.new("RGBA", (row_width * size, ((len(manifest) + row_width - 1) // row_width) * size))
    frames, review = {}, {}
    for index, pose in enumerate(manifest):
        name, page, slot = pose["id"], pose["page"], pose["index"]
        source = stage / f"plate-{page}.png"
        if not source.exists() and partial:
            continue
        if page not in sheets:
            sheets[page] = Image.open(source)
        sheet = sheets[page]
        col, row = slot % 3, slot // 3
        cell = sheet.crop((
            round(col * sheet.width / 3), round(row * sheet.height / 3),
            round((col + 1) * sheet.width / 3), round((row + 1) * sheet.height / 3)
        ))
        cutout = transparent_foreground(cell)
        key = Image.open(stage / (name + ".png")).getchannel("A")
        left, top, right, bottom = pose["bounds"]
        width, height = right - left, bottom - top
        sample = cutout.getchannel("A").resize((width, height), Image.Resampling.LANCZOS)
        mask = np.asarray(sample) > 64
        original = np.asarray(key.crop((left, top, right, bottom))) > 64
        score = ((mask & original).sum() / (mask | original).sum()).item()
        ratio_delta = (cutout.width / cutout.height) / (width / height)
        review[name] = {"overlap": round(score, 3), "aspectRatio": round(ratio_delta, 3)}
        cutout.thumbnail((size - 4, size - 4), Image.Resampling.LANCZOS)
        x, y = index % row_width * size + 2, index // row_width * size + 2
        atlas.paste(cutout, (x, y))
        frames[name] = [x, y, cutout.width, cutout.height, left, top, width, height]
    (stage / "registration.json").write_text(json.dumps(review, indent=2) + "\n")
    if not partial:
        atlas.save(root / "dist/assets/sprites/nova-tracksuit.webp", quality=84, method=6, exact=True)
        text = json.dumps(frames, separators=(",", ":"))
        (root / "dist/nova-tracksuit-data.js").write_text(f"globalThis.NovaTracksuitFrames={text};\n")
    print(f"{len(frames)} registered frames")
    print("Lowest overlaps:", sorted(review.items(), key=lambda item: item[1]["overlap"])[:15])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", type=Path)
    parser.add_argument("--partial", action="store_true")
    arguments = parser.parse_args()
    assemble(arguments.stage, Path(__file__).resolve().parents[2], arguments.partial)
