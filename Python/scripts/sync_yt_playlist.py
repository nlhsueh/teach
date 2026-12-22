#!/usr/bin/env python3
"""Fetch video IDs from a YouTube playlist and map them to Python/gPython/video_manifest.json.

Supports title/stem matching as well as ffprobe vs. yt-dlp duration fingerprinting
(which works even when YouTube Studio upload defaults titled videos "教學影片").
"""
import argparse
import json
import math
import subprocess
import sys
from pathlib import Path

BASE_DIR = Path("/Users/nick-mini-26/oTeach/Python/gPython")
MP4_DIR = BASE_DIR / "mp4"
SRT_DIR = BASE_DIR / "srt"
MANIFEST_PATH = BASE_DIR / "video_manifest.json"
OUT_PATH = BASE_DIR / "youtube_map.json"
YTDLP_BIN = "/Users/nick-mini-26/oTeach/.venv/bin/yt-dlp"
FFPROBE_BIN = "/opt/homebrew/bin/ffprobe"

# Ground-truth pairs directly verified from YouTube Studio filenames during draft publishing
STUDIO_VERIFIED_IDS = {
    "py6-1-2_pandas_lab.mp4": "nC_XoInAZpc",
    "py6-0-1_week6_intro.mp4": "pohtgpGNuOw",
    "py5-6-3_line_stock.mp4": "iJx_lYGdh0I",
    "py5-5-2_tic_tac_toe.mp4": "1EsijBF7TZc",
    "py5-4-1_exceptions.mp4": "ljk2hnghY3U",
    "py5-1-1_functions.mp4": "wPZYugVLYg0",
    "py4-5-1_ibike_data.mp4": "oluNrJPrW7M",
    "py4-4-1_dictionary.mp4": "xpnHtHZ1peI",
    "py4-2-1_tuple.mp4": "GLDcdfSBUTY",
    "py4-1-3_bubble_sort.mp4": "QlyRpBy6n7s",
    "py4-1-2_list_query.mp4": "C1P9AheTymY",
    "py4-1-1_list_intro.mp4": "QiFbdpSl1Gg",
    "py4-0-1_week4_intro.mp4": "8CBAi9BaJTo",
    "py3-3-3_guess_number.mp4": "faA6BCVFs6s",
    "py3-3-2_turtle_draw.mp4": "EZiSZib31nI",
    "py3-3-1_hanxin.mp4": "K1LiyCGWkfU",
    "py3-2-4_break_continue.mp4": "CQcDuwH76MU",
    "py3-2-3_for_range.mp4": "nFuthY8393o",
    "py3-2-2_for_loop.mp4": "XkpOPwiVONs",
    "py3-2-1_while_loop.mp4": "5WidRgmTNcw",
    "py3-1-1_if_else_elif.mp4": "Au8Bt6hM9-c",
    "py3-0-1_week3_intro.mp4": "Sjc5ohx5fNI",
    "py2-6-1_comments.mp4": "HjFpUQOEOLA",
    "py2-5-1_program_errors.mp4": "-wYceBmGLSc",
    "py2-4-1_input_output.mp4": "sEATYirBFCw",
    "py2-3-1_basic_operators.mp4": "t2iCdNtJryc",
    "py2-2-1_variables.mp4": "pjbrs5RV8uA",
    "py2-1-1_program_structure.mp4": "pjnqrCgDAcs",
}


def probe_duration(mp4_path: Path) -> float:
    cmd = [
        FFPROBE_BIN,
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(mp4_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(proc.stdout.strip())


def main() -> int:
    ap = argparse.ArgumentParser(description="Sync YouTube playlist IDs to gPython manifest")
    ap.add_argument("--playlist", default="https://www.youtube.com/playlist?list=PLNO_ghpOCFzo")
    args = ap.parse_args()

    cmd = [YTDLP_BIN, "--flat-playlist", "--dump-single-json", args.playlist]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        print("yt-dlp failed:", proc.stderr.strip(), file=sys.stderr)
        return proc.returncode

    data = json.loads(proc.stdout)
    raw_entries = data.get("entries") or []

    # Deduplicate playlist entries by YouTube video ID while preserving order
    yt_by_id = {}
    yt_entries = []
    for e in raw_entries:
        vid = e.get("id")
        if not vid or vid in yt_by_id:
            continue
        yt_by_id[vid] = e
        yt_entries.append(e)

    available_yt = [e for e in yt_entries if e.get("duration") is not None]
    private_yt = [e for e in yt_entries if e.get("duration") is None]
    print(
        f"Playlist: {data.get('title')} "
        f"({len(yt_entries)} unique videos: {len(available_yt)} available, {len(private_yt)} private/unavailable)"
    )

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    local_items = []
    for m in manifest:
        fn = m["filename"]
        mp4_path = MP4_DIR / fn
        dur = probe_duration(mp4_path)
        srt_path = SRT_DIR / f"{Path(fn).stem}.srt"
        local_items.append({
            "filename": fn,
            "stem": Path(fn).stem,
            "original_title": m["original_title"],
            "duration": round(dur, 2),
            "dur_sec": int(round(dur)),
            "dur_ceil": int(math.ceil(dur)),
            "has_srt": srt_path.exists(),
        })

    matched_by_file = {}
    used_yt_ids = set()

    # Pass 1: Studio-verified IDs (cross-checked with duration <= 2s diff)
    for item in local_items:
        fn = item["filename"]
        vid = STUDIO_VERIFIED_IDS.get(fn)
        if vid and vid in yt_by_id and yt_by_id[vid].get("duration") is not None:
            yt_dur = int(yt_by_id[vid]["duration"])
            diff = abs(yt_dur - item["dur_sec"])
            if diff <= 2:
                matched_by_file[fn] = (yt_by_id[vid], f"studio_verified (Δ{yt_dur - item['dur_sec']:+d}s)")
                used_yt_ids.add(vid)
            else:
                print(
                    f"WARNING: Studio-verified {fn} ({item['dur_sec']}s) vs {vid} ({yt_dur}s) diff={diff}s",
                    file=sys.stderr,
                )

    # Pass 2: Exact title or stem match for remaining
    for item in local_items:
        fn = item["filename"]
        if fn in matched_by_file:
            continue
        stem_low = item["stem"].lower()
        title_low = item["original_title"].strip().lower()
        for e in available_yt:
            if e["id"] in used_yt_ids:
                continue
            yt_title = (e.get("title") or "").strip().lower().removesuffix(".mp4")
            if yt_title in (stem_low, title_low):
                matched_by_file[fn] = (e, "title_exact")
                used_yt_ids.add(e["id"])
                break

    # Pass 3: Iterative unique duration matching (exact first, then ±1s, then ±2s)
    for max_tol, label in [(0, "exact"), (1, "±1s"), (2, "±2s")]:
        changed = True
        while changed:
            changed = False
            rem_local = [it for it in local_items if it["filename"] not in matched_by_file]
            rem_yt = [e for e in available_yt if e["id"] not in used_yt_ids]
            for it in rem_local:
                cands = [e for e in rem_yt if abs(int(e["duration"]) - it["dur_sec"]) <= max_tol]
                if len(cands) == 1:
                    e = cands[0]
                    # Also ensure no other remaining local item matches this same yt video within max_tol
                    competing = [
                        other for other in rem_local
                        if abs(int(e["duration"]) - other["dur_sec"]) <= max_tol
                    ]
                    if len(competing) == 1:
                        matched_by_file[it["filename"]] = (e, label)
                        used_yt_ids.add(e["id"])
                        changed = True

    videos_out = []
    unmatched_local = []
    ambiguous = []

    for it in local_items:
        fn = it["filename"]
        if fn in matched_by_file:
            e, method = matched_by_file[fn]
            vid = e["id"]
            videos_out.append({
                "filename": fn,
                "original_title": it["original_title"],
                "duration": it["duration"],
                "dur_sec": it["dur_sec"],
                "has_srt": it["has_srt"],
                "youtube_id": vid,
                "youtube_url": f"https://www.youtube.com/watch?v={vid}",
                "yt_duration": int(e["duration"]),
                "match": method,
            })
        else:
            rem_yt = [e for e in available_yt if e["id"] not in used_yt_ids]
            near = [
                {"id": e["id"], "duration": int(e["duration"]), "title": e.get("title")}
                for e in rem_yt
                if abs(int(e["duration"]) - it["dur_sec"]) <= 2
            ]
            if near:
                ambiguous.append({"local": it, "candidates": near})
            else:
                unmatched_local.append(it)

    unmatched_yt = [
        {"id": e["id"], "duration": e.get("duration"), "title": e.get("title")}
        for e in yt_entries
        if e["id"] not in used_yt_ids
    ]

    result = {
        "playlist_url": args.playlist,
        "playlist_title": data.get("title", ""),
        "total_local": len(local_items),
        "matched_count": len(videos_out),
        "ambiguous_count": len(ambiguous),
        "unmatched_local_count": len(unmatched_local),
        "private_or_unavailable_yt_count": len(private_yt),
        "videos": videos_out,
        "ambiguous": ambiguous,
        "unmatched_local": unmatched_local,
        "unmatched_yt": unmatched_yt,
    }
    OUT_PATH.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Saved {OUT_PATH}: matched={len(videos_out)}/{len(local_items)}, "
        f"ambiguous={len(ambiguous)}, unmatched_local={len(unmatched_local)}, "
        f"private_yt={len(private_yt)}"
    )
    return 0 if len(videos_out) == len(local_items) else 1


if __name__ == "__main__":
    raise SystemExit(main())
