#!/usr/bin/env python3
"""Batch-generate Traditional Chinese (.srt) subtitles for gPython/mp4/*.mp4 using mlx-whisper."""
import argparse
import sys
import time
from pathlib import Path

import mlx_whisper
from opencc import OpenCC

DEFAULT_MP4_DIR = Path("/Users/nick-mini-26/oTeach/Python/gPython/mp4")
DEFAULT_SRT_DIR = Path("/Users/nick-mini-26/oTeach/Python/gPython/srt")
DEFAULT_MODEL = "mlx-community/whisper-large-v3-turbo"
INITIAL_PROMPT = (
    "以下是逢甲大學薛念林教授的 Python 與資料科學入門課程，請使用繁體中文與正確程式術語："
    "Python、Google Colab、IDLE、Spyder、Anaconda、Pandas、NumPy、List、Tuple、Set、"
    "Dictionary、Lambda、if、else、elif、while、for、range、break、continue、YouBike、iBike。"
)


def fmt_srt_time(seconds: float) -> str:
    ms = max(0, int(round(seconds * 1000)))
    hh, rem = divmod(ms, 3_600_000)
    mm, rem = divmod(rem, 60_000)
    ss, msec = divmod(rem, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{msec:03d}"


def write_srt(segments, out_path: Path, cc: OpenCC) -> int:
    lines = []
    idx = 1
    for seg in segments:
        text = cc.convert(str(seg.get("text", "")).strip())
        if not text:
            continue
        start = fmt_srt_time(float(seg.get("start", 0.0)))
        end = fmt_srt_time(float(seg.get("end", 0.0)))
        lines.append(f"{idx}\n{start} --> {end}\n{text}\n")
        idx += 1
    out_path.write_text("\n".join(lines), encoding="utf-8")
    return idx - 1


def main() -> int:
    ap = argparse.ArgumentParser(description="Batch generate Traditional Chinese SRT subtitles with mlx-whisper")
    ap.add_argument("--mp4-dir", type=Path, default=DEFAULT_MP4_DIR)
    ap.add_argument("--srt-dir", type=Path, default=DEFAULT_SRT_DIR)
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--limit", type=int, default=0, help="Process at most N files (0 = all)")
    ap.add_argument("--overwrite", action="store_true", help="Regenerate existing SRT files")
    args = ap.parse_args()

    args.srt_dir.mkdir(parents=True, exist_ok=True)
    mp4s = sorted(args.mp4_dir.glob("*.mp4"))
    if not mp4s:
        print(f"No .mp4 files found in {args.mp4_dir}", file=sys.stderr)
        return 1

    cc = OpenCC("s2twp")
    done = 0
    skipped = 0
    total = len(mp4s)
    print(f"Found {total} MP4 files. Model: {args.model}", flush=True)

    for i, mp4 in enumerate(mp4s, 1):
        srt_path = args.srt_dir / f"{mp4.stem}.srt"
        if srt_path.exists() and not args.overwrite:
            skipped += 1
            continue
        t0 = time.time()
        print(f"[{i}/{total}] Transcribing {mp4.name} ...", flush=True)
        res = mlx_whisper.transcribe(
            str(mp4),
            path_or_hf_repo=args.model,
            language="zh",
            initial_prompt=INITIAL_PROMPT,
            condition_on_previous_text=False,
        )
        n_seg = write_srt(res.get("segments", []), srt_path, cc)
        elapsed = time.time() - t0
        done += 1
        print(f"  -> Saved {srt_path.name} ({n_seg} cues, {elapsed:.1f}s)", flush=True)
        if args.limit and done >= args.limit:
            break

    print(f"Done! Generated: {done}, Skipped existing: {skipped}, Output: {args.srt_dir}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
