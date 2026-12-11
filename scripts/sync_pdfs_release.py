#!/usr/bin/env python3
"""
Sync course PDFs with GitHub Releases (tag: 'pdfs') so PDFs stay off Git / GitHub Pages
while preserving stable download URLs across computers and on nlhsueh.github.io/teach.

Naming convention (collision-free):
  repo/path/to/file.pdf  <-->  repo__path__to__file.pdf

Usage:
  python3 scripts/sync_pdfs_release.py --upload     # Upload new/changed local PDFs + manifest
  python3 scripts/sync_pdfs_release.py --download   # Download missing/outdated PDFs locally
  python3 scripts/sync_pdfs_release.py --status     # Compare local PDFs vs Release manifest
"""

import argparse
import concurrent.futures
import hashlib
import json
import os
import pathlib
import shutil
import subprocess
import tempfile

REPO = "nlhsueh/teach"
TAG = "pdfs"
MANIFEST_NAME = "pdfs-manifest.json"
REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent


def encode_asset_name(rel_path: str) -> str:
    rel = rel_path.replace("\\", "/").lstrip("./")
    if "__" in rel:
        raise ValueError(f"Path cannot contain '__': {rel}")
    return rel.replace("/", "__")


def decode_asset_name(asset_name: str) -> str:
    return asset_name.replace("__", "/")


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def find_local_pdfs() -> list[pathlib.Path]:
    out = []
    skip_dirs = {".git", "target", "node_modules", ".venv", "__pycache__"}
    for root, dirs, files in os.walk(REPO_ROOT):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for fn in files:
            if fn.lower().endswith(".pdf"):
                out.append(pathlib.Path(root) / fn)
    return sorted(out)


def ensure_release_exists():
    chk = subprocess.run(["gh", "release", "view", TAG, "-R", REPO], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if chk.returncode != 0:
        subprocess.run(
            [
                "gh", "release", "create", TAG,
                "-R", REPO,
                "--title", "Course Slides & Lecture PDFs",
                "--notes", "Hosted course slides and lecture PDFs for https://nlhsueh.github.io/teach/ (auto-synced via scripts/sync_pdfs_release.py).",
            ],
            check=True,
        )


def fetch_remote_manifest() -> dict:
    with tempfile.TemporaryDirectory() as td:
        res = subprocess.run(
            ["gh", "release", "download", TAG, "-R", REPO, "-p", MANIFEST_NAME, "-D", td, "--clobber"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        mf = pathlib.Path(td) / MANIFEST_NAME
        if res.returncode == 0 and mf.exists():
            return json.loads(mf.read_text(encoding="utf-8"))
    return {"tag": TAG, "repo": REPO, "files": {}}


def upload_batch(batch_items: list[tuple[pathlib.Path, str]]):
    with tempfile.TemporaryDirectory() as td:
        staged = []
        for src, asset_name in batch_items:
            dst = pathlib.Path(td) / asset_name
            shutil.copy2(src, dst)
            staged.append(str(dst))
        subprocess.run(
            ["gh", "release", "upload", TAG, "-R", REPO, "--clobber"] + staged,
            check=True,
        )


def cmd_upload(force: bool = False):
    ensure_release_exists()
    manifest = fetch_remote_manifest()
    remote_files = manifest.get("files", {})

    # Check actual existing release assets too in case manifest lagged
    existing_assets_raw = subprocess.check_output(
        ["gh", "release", "view", TAG, "-R", REPO, "--json", "assets", "-q", ".assets[].name"],
        text=True,
    )
    existing_assets = {line.strip() for line in existing_assets_raw.splitlines() if line.strip()}

    local_pdfs = find_local_pdfs()
    to_upload: list[tuple[pathlib.Path, str, str, str, int]] = []
    new_manifest_files = dict(remote_files)

    for p in local_pdfs:
        rel = p.relative_to(REPO_ROOT).as_posix()
        asset = encode_asset_name(rel)
        sz = p.stat().st_size
        digest = sha256_file(p)
        prev = remote_files.get(rel)
        if not force and prev and prev.get("sha256") == digest and asset in existing_assets:
            continue
        to_upload.append((p, rel, asset, digest, sz))
        new_manifest_files[rel] = {
            "asset": asset,
            "size": sz,
            "sha256": digest,
            "url": f"https://github.com/{REPO}/releases/download/{TAG}/{asset}",
        }

    print(f"Local PDFs: {len(local_pdfs)}, needing upload: {len(to_upload)}", flush=True)
    if to_upload:
        batches = [
            [(item[0], item[2]) for item in to_upload[i : i + 10]]
            for i in range(0, len(to_upload), 10)
        ]
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
            futs = {ex.submit(upload_batch, b): idx for idx, b in enumerate(batches, 1)}
            for fut in concurrent.futures.as_completed(futs):
                fut.result()
                print(f"  Uploaded batch {futs[fut]}/{len(batches)}", flush=True)

    manifest_out = {"tag": TAG, "repo": REPO, "files": dict(sorted(new_manifest_files.items()))}
    with tempfile.TemporaryDirectory() as td:
        mf_path = pathlib.Path(td) / MANIFEST_NAME
        mf_path.write_text(json.dumps(manifest_out, indent=2, ensure_ascii=False), encoding="utf-8")
        subprocess.run(["gh", "release", "upload", TAG, "-R", REPO, "--clobber", str(mf_path)], check=True)
    print(f"Synced manifest ({len(new_manifest_files)} PDFs) to Release '{TAG}'.", flush=True)


def cmd_download():
    manifest = fetch_remote_manifest()
    files = manifest.get("files", {})
    if not files:
        print("No manifest found in release.")
        return
    need = []
    for rel, info in files.items():
        dst = REPO_ROOT / rel
        if not dst.exists() or sha256_file(dst) != info["sha256"]:
            need.append((rel, info["asset"], dst))
    print(f"Remote PDFs: {len(files)}, missing/outdated locally: {len(need)}")
    if not need:
        return
    with tempfile.TemporaryDirectory() as td:
        for rel, asset, dst in need:
            subprocess.run(
                ["gh", "release", "download", TAG, "-R", REPO, "-p", asset, "-D", td, "--clobber"],
                check=True,
                stdout=subprocess.DEVNULL,
            )
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(pathlib.Path(td) / asset), str(dst))
            print(f"  Downloaded {rel}")


def main():
    ap = argparse.ArgumentParser(description="Sync PDFs with GitHub Release 'pdfs'")
    ap.add_argument("--upload", action="store_true", help="Upload new/changed local PDFs")
    ap.add_argument("--download", action="store_true", help="Download missing/outdated PDFs from Release")
    ap.add_argument("--force", action="store_true", help="Force re-upload all PDFs")
    args = ap.parse_args()
    if args.upload:
        cmd_upload(force=args.force)
    elif args.download:
        cmd_download()
    else:
        ap.print_help()


if __name__ == "__main__":
    main()
