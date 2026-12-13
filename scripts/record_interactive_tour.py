#!/usr/bin/env python3
"""
Playwright Auto-Interaction MP4 Recorder for Native Web Interactive Decks.

Drives `window.GuidedTour.runCueForRecording(i, duration)` inside headless Chromium
at 1280x720, captures every virtual laser pointer glide, button click, slider drag,
SVG flowchart highlight, and HTML5 Canvas Turtle animation, then muxes the synced
Gemini 2.5 TTS audio clips into a YouTube-ready H.264 MP4 + aligned .srt subtitles.

Usage:
  python3 scripts/record_interactive_tour.py Python/Slide/interactive/tours/ch03_poc_tour.json
  python3 scripts/record_interactive_tour.py Python/Slide/interactive/tours/ch03_poc_tour.json --no-subtitles
"""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path


def start_static_server(root_dir: Path) -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root_dir))

    class QuietHandler(handler):  # type: ignore[misc]
        def log_message(self, format, *args):
            pass

    class ReusableTCPServer(socketserver.TCPServer):
        allow_reuse_address = True

    server = ReusableTCPServer(("127.0.0.1", 0), QuietHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def format_srt_ts(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_timeline_srt(events: list[dict], out_srt: Path) -> None:
    lines: list[str] = []
    for i, ev in enumerate(events, start=1):
        t0 = ev["start_sec"]
        t1 = t0 + ev["dur_sec"]
        lines.append(str(i))
        lines.append(f"{format_srt_ts(t0)} --> {format_srt_ts(t1)}")
        lines.append(ev["text"].strip())
        lines.append("")
    out_srt.write_text("\n".join(lines), encoding="utf-8")


def mux_video_and_audio(
    webm_path: Path,
    audio_events: list[dict],
    total_sec: float,
    out_mp4: Path,
) -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg not found in PATH. Install with: brew install ffmpeg")

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    fade_start = max(0.0, total_sec - 0.8)

    if not audio_events:
        # Silent preview video
        cmd = [
            ffmpeg,
            "-y",
            "-i",
            str(webm_path),
            "-vf",
            f"fps=30,scale=1280:720:flags=lanczos,fade=t=out:st={fade_start:.2f}:d=0.8",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ]
        subprocess.run(cmd, check=True)
        return

    cmd = [ffmpeg, "-y", "-i", str(webm_path)]
    filter_parts: list[str] = []
    mix_labels: list[str] = []

    for idx, ev in enumerate(audio_events, start=1):
        cmd.extend(["-i", str(ev["audio_path"])])
        delay_ms = int(round(ev["start_sec"] * 1000))
        lbl = f"a{idx}"
        filter_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},apad=whole_dur={total_sec:.3f}[{lbl}]")
        mix_labels.append(f"[{lbl}]")

    amix_in = "".join(mix_labels)
    filter_parts.append(
        f"{amix_in}amix=inputs={len(mix_labels)}:duration=longest:normalize=0,"
        f"afade=t=out:st={fade_start:.2f}:d=0.8[aout]"
    )
    filter_parts.append(
        f"[0:v]fps=30,scale=1280:720:flags=lanczos,fade=t=out:st={fade_start:.2f}:d=0.8[vout]"
    )

    cmd.extend(
        [
            "-filter_complex",
            ";".join(filter_parts),
            "-map",
            "[vout]",
            "-map",
            "[aout]",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-t",
            f"{total_sec:.3f}",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ]
    )
    subprocess.run(cmd, check=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Record interactive slide tour into synced H.264 MP4.")
    parser.add_argument("tour_json", type=Path, help="Path to tour choreography JSON")
    parser.add_argument("--out", type=Path, default=None, help="Output MP4 path")
    parser.add_argument("--no-subtitles", action="store_true", help="Hide burned-in bottom subtitle bar during recording")
    parser.add_argument("--gap", type=float, default=0.5, help="Natural pause (seconds) between cues")
    parser.add_argument("--tail", type=float, default=1.5, help="Hold seconds after final cue before fade-out")
    args = parser.parse_args()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print(
            "ERROR: Python `playwright` is not installed.\n"
            "Install with:\n"
            "  python3 -m pip install playwright\n"
            "  python3 -m playwright install chromium",
            file=sys.stderr,
        )
        return 2

    if not shutil.which("ffmpeg"):
        print(
            "ERROR: `ffmpeg` is not installed.\n"
            "Install on macOS with:\n"
            "  brew install ffmpeg",
            file=sys.stderr,
        )
        return 2

    tour_path = args.tour_json.resolve()
    tour = json.loads(tour_path.read_text(encoding="utf-8"))
    tour_id = tour["tourId"]
    deck_file = tour["deck"]
    tours_dir = tour_path.parent
    deck_dir = tours_dir.parent
    course_slide_dir = deck_dir.parent

    manifest_path = tours_dir / "audio" / tour_id / "manifest.json"
    manifest_cues = {}
    if manifest_path.is_file():
        manifest_cues = json.loads(manifest_path.read_text(encoding="utf-8")).get("cues", {})
        print(f"Loaded Gemini audio manifest: {manifest_path} ({len(manifest_cues)} cues)")
    else:
        print("WARN: No audio manifest found; recording visual choreography preview without audio track.")

    out_mp4 = args.out or (course_slide_dir / "video-tw" / tour_id / f"{tour_id}.mp4")
    out_mp4 = out_mp4.resolve()
    out_srt = out_mp4.with_suffix(".srt")

    server, port = start_static_server(deck_dir)
    sub_flag = "0" if args.no_subtitles else "1"
    url = f"http://127.0.0.1:{port}/{deck_file}?tour={tour_id}&record=1&subtitles={sub_flag}"

    events: list[dict] = []
    audio_events: list[dict] = []

    with tempfile.TemporaryDirectory(prefix="tour_rec_") as tmpdir:
        tmp_path = Path(tmpdir)
        print(f"Recording 1280x720 Chromium session: {url}")
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(
                viewport={"width": 1280, "height": 720},
                device_scale_factor=1,
                record_video_dir=str(tmp_path),
                record_video_size={"width": 1280, "height": 720},
            )
            page = context.new_page()
            rec_t0 = time.monotonic()
            page.goto(url, wait_until="networkidle")
            page.evaluate("() => window.GuidedTour.init()")
            page.wait_for_timeout(450)

            cues = tour.get("cues", [])
            for i, cue in enumerate(cues):
                cid = cue["id"]
                meta = manifest_cues.get(cid, {})
                dur = float(meta.get("duration") or cue.get("estimatedDuration") or 8.0)

                start_sec = time.monotonic() - rec_t0
                print(f"  [{i+1:02d}/{len(cues):02d}] Slide {cue['slide']:02d} | {cid} ({dur:.2f}s) ...", flush=True)

                if meta.get("audio"):
                    audio_p = (deck_dir / meta["audio"]).resolve()
                    if audio_p.is_file():
                        audio_events.append({"start_sec": start_sec, "audio_path": audio_p})

                events.append({"start_sec": start_sec, "dur_sec": dur, "text": cue["text"]})
                page.evaluate("([idx, d]) => window.GuidedTour.runCueForRecording(idx, d)", [i, dur])

                if i < len(cues) - 1:
                    page.wait_for_timeout(int(round(args.gap * 1000)))

            # Hold natural ending buffer before fade-out
            page.wait_for_timeout(int(round(args.tail * 1000)))
            total_sec = time.monotonic() - rec_t0

            video_handle = page.video
            context.close()
            browser.close()
            webm_path = Path(video_handle.path())

        server.shutdown()
        print(f"\nRaw capture finished ({total_sec:.1f}s). Muxing H.264 MP4 + Gemini audio...")
        mux_video_and_audio(webm_path, audio_events, total_sec, out_mp4)
        write_timeline_srt(events, out_srt)

    print(f"MP4 ready : {out_mp4}")
    print(f"SRT ready : {out_srt}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
