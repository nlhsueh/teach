#!/usr/bin/env python3
"""
Sync SQA per-slide zh-TW MP3 narration files with GitHub Releases
(tag per chapter: sqa-audio-ch01 .. sqa-audio-ch10) so MP3 files never enter Git
or bloat GitHub Pages while remaining playable everywhere and syncable across machines.

Usage:
  python3 scripts/sync_sqa_audio_release.py --chapter 5 --upload
  python3 scripts/sync_sqa_audio_release.py --chapter 5 --download
"""

import argparse
import concurrent.futures
import hashlib
import json
import pathlib
import shutil
import subprocess
import tempfile

REPO = "nlhsueh/teach"
REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
AUDIO_BASE_DIR = REPO_ROOT / "SQA" / "Slide" / "html" / "audio"


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def release_tag(ch: int) -> str:
    return f"sqa-audio-ch{ch:02d}"


def manifest_name(ch: int) -> str:
    return f"sqa-audio-ch{ch:02d}-manifest.json"


def ensure_release_exists(tag: str, ch: int) -> None:
    chk = subprocess.run(
        ["gh", "release", "view", tag, "-R", REPO],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if chk.returncode != 0:
        subprocess.run(
            [
                "gh",
                "release",
                "create",
                tag,
                "-R",
                REPO,
                "--title",
                f"SQA Chapter {ch:02d} Chinese Voice Narration",
                "--notes",
                f"Hosted zh-TW narration MP3s for SQA Unit {ch:02d} on https://nlhsueh.github.io/teach/SQA/ (auto-synced via scripts/sync_sqa_audio_release.py).",
            ],
            check=True,
        )


def fetch_remote_manifest(tag: str, mf_name: str) -> dict:
    with tempfile.TemporaryDirectory() as td:
        res = subprocess.run(
            ["gh", "release", "download", tag, "-R", REPO, "-p", mf_name, "-D", td, "--clobber"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        mf = pathlib.Path(td) / mf_name
        if res.returncode == 0 and mf.exists():
            return json.loads(mf.read_text(encoding="utf-8"))
    return {"tag": tag, "repo": REPO, "files": {}}


def upload_batch(tag: str, paths: list[pathlib.Path]) -> None:
    subprocess.run(
        ["gh", "release", "upload", tag, "-R", REPO, "--clobber"] + [str(p) for p in paths],
        check=True,
    )


def cmd_upload(ch: int, force: bool = False) -> None:
    tag = release_tag(ch)
    mf_name = manifest_name(ch)
    ch_dir = AUDIO_BASE_DIR / f"ch{ch:02d}"
    if not ch_dir.exists():
        raise FileNotFoundError(f"Audio directory not found: {ch_dir}")

    local_mp3s = sorted(ch_dir.glob("p*.mp3"))
    if not local_mp3s:
        print(f"No MP3 files found in {ch_dir}")
        return

    ensure_release_exists(tag, ch)
    manifest = fetch_remote_manifest(tag, mf_name)
    remote_files = manifest.get("files", {})

    existing_raw = subprocess.check_output(
        ["gh", "release", "view", tag, "-R", REPO, "--json", "assets", "-q", ".assets[].name"],
        text=True,
    )
    existing_assets = {line.strip() for line in existing_raw.splitlines() if line.strip()}

    to_upload: list[pathlib.Path] = []
    new_manifest_files = dict(remote_files)

    for p in local_mp3s:
        fn = p.name
        sz = p.stat().st_size
        digest = sha256_file(p)
        prev = remote_files.get(fn)
        if not force and prev and prev.get("sha256") == digest and fn in existing_assets:
            continue
        to_upload.append(p)
        new_manifest_files[fn] = {
            "size": sz,
            "sha256": digest,
            "url": f"https://github.com/{REPO}/releases/download/{tag}/{fn}",
        }

    print(f"[{tag}] Local MP3s: {len(local_mp3s)}, needing upload: {len(to_upload)}", flush=True)
    if to_upload:
        batches = [to_upload[i : i + 10] for i in range(0, len(to_upload), 10)]
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
            futs = {ex.submit(upload_batch, tag, b): idx for idx, b in enumerate(batches, 1)}
            for fut in concurrent.futures.as_completed(futs):
                fut.result()
                print(f"  Uploaded batch {futs[fut]}/{len(batches)}", flush=True)

    manifest_out = {"tag": tag, "repo": REPO, "files": dict(sorted(new_manifest_files.items()))}
    with tempfile.TemporaryDirectory() as td:
        mf_path = pathlib.Path(td) / mf_name
        mf_path.write_text(json.dumps(manifest_out, indent=2, ensure_ascii=False), encoding="utf-8")
        subprocess.run(["gh", "release", "upload", tag, "-R", REPO, "--clobber", str(mf_path)], check=True)
    print(f"Synced manifest ({len(new_manifest_files)} MP3s) to Release '{tag}'.", flush=True)


def cmd_download(ch: int) -> None:
    tag = release_tag(ch)
    mf_name = manifest_name(ch)
    ch_dir = AUDIO_BASE_DIR / f"ch{ch:02d}"
    manifest = fetch_remote_manifest(tag, mf_name)
    files = manifest.get("files", {})
    if not files:
        print(f"No manifest found in Release '{tag}'.")
        return

    ch_dir.mkdir(parents=True, exist_ok=True)
    need = []
    for fn, info in files.items():
        dst = ch_dir / fn
        if not dst.exists() or sha256_file(dst) != info["sha256"]:
            need.append((fn, dst))

    print(f"[{tag}] Remote MP3s: {len(files)}, missing/outdated locally: {len(need)}")
    if not need:
        return

    with tempfile.TemporaryDirectory() as td:
        for fn, dst in need:
            subprocess.run(
                ["gh", "release", "download", tag, "-R", REPO, "-p", fn, "-D", td, "--clobber"],
                check=True,
                stdout=subprocess.DEVNULL,
            )
            shutil.move(str(pathlib.Path(td) / fn), str(dst))
            print(f"  Downloaded {fn}")


def main():
    ap = argparse.ArgumentParser(description="Sync SQA narration MP3s with GitHub Releases")
    ap.add_argument("--chapter", type=int, required=True, help="Chapter number (e.g. 5)")
    ap.add_argument("--upload", action="store_true", help="Upload new/changed local MP3s")
    ap.add_argument("--download", action="store_true", help="Download missing/outdated MP3s locally")
    ap.add_argument("--force", action="store_true", help="Force re-upload all chapter MP3s")
    args = ap.parse_args()
    if args.upload:
        cmd_upload(args.chapter, force=args.force)
    elif args.download:
        cmd_download(args.chapter)
    else:
        ap.print_help()


if __name__ == "__main__":
    main()
