#!/usr/bin/env python3
"""Bake the selected Quarter Mile venues with the repository's Rust exporter."""
import argparse
import gzip
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def bake(repo, work, packed):
    # The game's exporter is a Rust test appended to render.rs in a temporary
    # source tree, like tools/js-port/export_assets.py. Keep relative includes valid.
    for entry in repo.iterdir():
        if entry.name not in {"native", "target", ".git"}:
            (work / entry.name).symlink_to(entry)
    native = work / "native"
    native.mkdir()
    for entry in (repo / "native").iterdir():
        if entry.name == "src":
            shutil.copytree(entry, native / "src")
        else:
            (native / entry.name).symlink_to(entry)
    with (native / "src/render.rs").open("a") as render:
        render.write((repo / "tools/js-port/export_meshes.rs").read_text())
    env = {**os.environ, "QM_JS_OUT": str(packed)}
    env["CARGO_TARGET_DIR"] = str(Path(env.get("CARGO_TARGET_DIR", repo / "target/js-authoring")).resolve())
    if sys.platform == "darwin" and "AR" not in env:
        env["AR"] = subprocess.check_output(["xcrun", "--find", "ar"], text=True).strip()
    subprocess.run(["cargo", "test", "--release", "-p", "drag-native", "render::export_js_geometry",
                    "--", "--exact"], cwd=work, env=env, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("venues", nargs="+", metavar="VENUE", help="venue slug, such as highway or junkyard")
    parser.add_argument("--repo", type=Path, default=Path.cwd(), help="Quarter Mile root (default: current directory)")
    parser.add_argument("--out", type=Path, help="destination for the .gz files (default: web/public/models)")
    args = parser.parse_args()
    repo = args.repo.resolve()
    if not (repo / "tools/js-port/export_meshes.rs").is_file():
        parser.error("run in the DragRacing repo or pass --repo")
    ids = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        'import { ENV_IDS } from "./web/data/rules.js"; console.log(JSON.stringify(ENV_IDS))',
    ], cwd=repo, text=True))
    unknown = set(args.venues) - set(ids)
    if unknown:
        parser.error(f"unknown venue {', '.join(sorted(unknown))}. Available: {', '.join(ids)}")
    names = ["scenery.mesh"]
    for slug in dict.fromkeys(args.venues):
        names.extend(f"venue-{ids.index(slug)}.{suffix}" for suffix in ("lights", "scene"))
    output = (args.out or repo / "web/public/models").resolve()
    with tempfile.TemporaryDirectory(prefix="qm-track-export-") as tmp:
        work, packed = Path(tmp) / "workspace", Path(tmp) / "packed"
        work.mkdir()
        packed.mkdir()
        bake(repo, work, packed)
        files = {name + ".gz": gzip.compress((packed / name).read_bytes(), compresslevel=6, mtime=0)
                 for name in names}
        output.mkdir(parents=True, exist_ok=True)
        # Publish the library first. Reloading the viewer can then resolve each
        # newly referenced group. Atomic replacement keeps each gzip readable.
        with tempfile.TemporaryDirectory(dir=output, prefix=".qm-track-") as staging:
            for name, data in files.items():
                path = output / name
                if path.is_file() and path.read_bytes() == data:
                    print(f"Current  {path}")
                    continue
                staged = Path(staging) / name
                staged.write_bytes(data)
                staged.replace(path)
                print(f"Packed   {path}")


if __name__ == "__main__":
    main()
