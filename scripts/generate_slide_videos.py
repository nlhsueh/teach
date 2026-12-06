#!/usr/bin/env python3
"""
Automated Marp Slide-to-Video Generator (MP4 + SRT + YouTube Descriptions)
Implements AGENTS.md Section 3.9 Video Production Standards:
  1. Smooth 3-part ending per section:
     - Natural spoken closing wrap-up with "Up Next" preview (Scheme 3)
     - 1.5s freeze-frame hold + 0.8s fade-out on the final slide (Scheme 1)
     - 4.5s academic Outro Card for YouTube End Screen (Scheme 2)
  2. CCQ / Quiz slide handling:
     - Never reads question/options verbatim
     - Speaks a short guiding prompt inviting viewers to pause and think
     - Holds 10.0 seconds of silent thinking time on the slide
  3. Auto-generates `youtube_descriptions.md` in the output video folder
"""

import argparse
import asyncio
import json
import os
import re
import shutil
import subprocess
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import List, Optional, Tuple

import edge_tts
import pymupdf  # PyMuPDF
from PIL import Image, ImageDraw, ImageFont

VIDEO_W = 1280
VIDEO_H = 720
FPS = 30
AUDIO_SR = 48000

SLIDE_GAP_SEC = 0.55        # Natural pause between regular slides
CCQ_PAUSE_SEC = 10.0        # 10s thinking pause on CCQ / Quiz slides
LAST_SLIDE_HOLD_SEC = 1.5   # Freeze-frame hold after final sentence
LAST_SLIDE_FADE_SEC = 0.8   # Fade-out duration on last slide
OUTRO_DURATION_SEC = 4.5    # Academic Outro card duration (YouTube End Screen friendly)


@dataclass
class SlideData:
    page_num: int           # 1-based PDF page index
    raw_md: str
    heading: str
    header_directive: str
    is_ccq: bool
    is_fill_blank: bool
    note_text: str


@dataclass
class SectionSpec:
    sec_id: str             # e.g. "4.1"
    title_en: str           # e.g. "Foundations of System Modeling"
    title_zh: str           # e.g. "系統塑模基礎"
    slug: str               # e.g. "slide04_1_foundations_of_system_modeling"
    slides: List[SlideData] = field(default_factory=list)
    zh_headings: List[str] = field(default_factory=list)


def strip_frontmatter(md_text: str) -> str:
    if md_text.startswith("---\n"):
        end = md_text.find("\n---\n", 4)
        if end != -1:
            return md_text[end + 5:]
    return md_text


def clean_html_md(text: str) -> str:
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_narration(slide_md: str) -> str:
    comments = re.findall(r"<!--(.*?)-->", slide_md, flags=re.S)
    real_notes = []
    for c in comments:
        c_strip = c.strip()
        if not c_strip:
            continue
        if re.match(r"^(_?class|header|footer|paginate|backgroundColor|color|id|style)\s*:", c_strip):
            continue
        real_notes.append(c_strip)

    if not real_notes:
        return ""

    note = "\n".join(real_notes)
    # Remove bilingual glossary footer (💡 難字與專業術語解說：...)
    note = re.split(r"(?:💡\s*)?難字與專業術語解說\s*[:：]", note)[0]
    # Remove any leftover Chinese-only parentheticals if any
    note = clean_html_md(note)
    # Expand common symbols for natural English TTS
    note = note.replace("➔", " to ").replace("→", " to ").replace("↔", " and ")
    note = note.replace("<<include>>", "include").replace("<<extend>>", "extend")
    note = note.replace("«include»", "include").replace("«extend»", "extend")
    note = re.sub(r"\s+", " ", note).strip()

    # Drop repetitive per-slide summary sentences unless the slide narration is genuinely dense (>= 140 words)
    summary_re = re.compile(
        r"\s*(?:To summarize this slide(?:,\s*remember this key takeaway)?\s*[:：]|Key takeaway\s*[:：])\s*.*$",
        flags=re.I,
    )
    m_sum = summary_re.search(note)
    if m_sum:
        body_before = note[: m_sum.start()].strip()
        if len(body_before.split()) < 140:
            note = body_before

    return note


def parse_marp_slides(md_path: Path) -> List[SlideData]:
    raw = md_path.read_text(encoding="utf-8")
    body = strip_frontmatter(raw)
    chunks = re.split(r"\n---\n", body)
    slides: List[SlideData] = []
    for idx, chunk in enumerate(chunks, 1):
        h_match = re.search(r"^#{1,3}\s+(.+)$", chunk, flags=re.M)
        heading = clean_html_md(h_match.group(1)) if h_match else ""
        hdr_match = re.search(r"<!--\s*header:\s*'([^']*)'\s*-->", chunk)
        hdr = hdr_match.group(1).strip() if hdr_match else ""
        is_answer_slide = "answer" in heading.lower() and ("concept check" in heading.lower() or "ccq" in heading.lower())
        is_fill_blank = "fill-blank-container" in chunk or "fill-in-the-blank" in heading.lower()
        is_ccq = (
            ("ccq-columns" in chunk or "concept check question" in heading.lower())
            and not is_answer_slide
        )
        note_text = extract_narration(chunk)
        slides.append(SlideData(
            page_num=idx,
            raw_md=chunk,
            heading=heading,
            header_directive=hdr,
            is_ccq=is_ccq,
            is_fill_blank=is_fill_blank,
            note_text=note_text,
        ))
    return slides


def slugify(text: str, max_words: int = 4) -> str:
    clean = re.sub(r"[^a-zA-Z0-9\s]", " ", text.lower())
    words = [w for w in clean.split() if w not in ("the", "and", "of", "with", "for", "a", "an", "in")]
    return "_".join(words[:max_words]) or "section"


def group_into_sections(
    en_slides: List[SlideData],
    chapter_num: int,
    tw_slides: Optional[List[SlideData]] = None,
) -> List[SectionSpec]:
    sec_re = re.compile(rf"^{chapter_num}\.(\d+)\s+(.+)$")
    sections: List[SectionSpec] = []
    preamble: List[SlideData] = []

    for idx, s in enumerate(en_slides):
        m = sec_re.match(s.header_directive) or sec_re.match(s.heading)
        # Only start a new section on a lead slide or first occurrence of a new sec_id
        if m:
            sec_id = f"{chapter_num}.{m.group(1)}"
            sec_title_en = m.group(2).strip()
            if not sections or sections[-1].sec_id != sec_id:
                sec_title_zh = sec_title_en
                if tw_slides and idx < len(tw_slides):
                    tw_s = tw_slides[idx]
                    m_tw = sec_re.match(tw_s.header_directive) or sec_re.match(tw_s.heading)
                    if m_tw:
                        sec_title_zh = m_tw.group(2).strip()
                slug = f"slide{chapter_num:02d}_{m.group(1)}_{slugify(sec_title_en)}"
                new_sec = SectionSpec(
                    sec_id=sec_id,
                    title_en=sec_title_en,
                    title_zh=sec_title_zh,
                    slug=slug,
                    slides=[],
                    zh_headings=[],
                )
                if not sections and preamble:
                    new_sec.slides.extend(preamble)
                    preamble = []
                sections.append(new_sec)

        if sections:
            sections[-1].slides.append(s)
            if tw_slides and idx < len(tw_slides):
                tw_h = tw_slides[idx].heading
                if tw_h and not sec_re.match(tw_h) and tw_h not in sections[-1].zh_headings:
                    sections[-1].zh_headings.append(tw_h)
        else:
            preamble.append(s)

    return sections


def is_blank_overflow_page(page) -> bool:
    """Detect accidental Marp PDF overflow pages containing only header, footer, and page number."""
    if len(page.get_images()) > 0:
        return False
    lines = [ln.strip() for ln in page.get_text().splitlines() if ln.strip()]
    # Typical blank Marp page has <= 3 short lines (header, footer, page number)
    return len(lines) <= 3 and sum(len(ln) for ln in lines) < 120


def render_pdf_pages(pdf_path: Path, out_img_dir: Path, expected_count: Optional[int] = None) -> List[Path]:
    out_img_dir.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(str(pdf_path))
    pages = list(doc)
    if expected_count is not None and len(pages) > expected_count:
        filtered = [p for p in pages if not is_blank_overflow_page(p)]
        if len(filtered) == expected_count:
            print(f"  [INFO] Filtered {len(pages) - len(filtered)} blank overflow PDF page(s) to match {expected_count} MD slides.")
            pages = filtered

    paths: List[Path] = []
    for i, page in enumerate(pages, 1):
        # Compute scale to exact 1280x720
        rect = page.rect
        sx = VIDEO_W / rect.width
        sy = VIDEO_H / rect.height
        mat = pymupdf.Matrix(sx, sy)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        if img.size != (VIDEO_W, VIDEO_H):
            img = img.resize((VIDEO_W, VIDEO_H), Image.Resampling.LANCZOS)
        p = out_img_dir / f"page_{i:03d}.png"
        img.save(p, "PNG")
        paths.append(p)
    return paths


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = (
        [
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
            "/Library/Fonts/Arial Bold.ttf",
        ]
        if bold
        else [
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
            "/Library/Fonts/Arial.ttf",
        ]
    )
    for c in candidates:
        if os.path.exists(c):
            try:
                return ImageFont.truetype(c, size)
            except Exception:
                pass
    return ImageFont.load_default()


def render_outro_card(
    out_path: Path,
    course: str,
    chapter_num: int,
    sec: SectionSpec,
    next_sec: Optional[SectionSpec],
    instructor: str,
) -> Path:
    img = Image.new("RGB", (VIDEO_W, VIDEO_H), (11, 25, 44))
    draw = ImageDraw.Draw(img)

    # Subtle vertical gradient (deep academic navy)
    for y in range(VIDEO_H):
        t = y / VIDEO_H
        r = int(11 + (24 - 11) * t)
        g = int(25 + (56 - 25) * t)
        b = int(44 + (96 - 44) * t)
        draw.line([(0, y), (VIDEO_W, y)], fill=(r, g, b))

    # Top accent bar
    draw.rectangle([0, 0, VIDEO_W, 8], fill=(56, 189, 248))

    # Subtle decorative card frame
    draw.rounded_rectangle(
        [96, 84, VIDEO_W - 96, VIDEO_H - 84],
        radius=20,
        fill=(18, 41, 70),
        outline=(56, 189, 248),
        width=2,
    )

    f_badge = load_font(22, bold=True)
    f_title = load_font(42, bold=True)
    f_sub = load_font(28, bold=False)
    f_next_lbl = load_font(22, bold=True)
    f_next_val = load_font(32, bold=True)
    f_footer = load_font(22, bold=False)

    # Course & Chapter badge
    badge_txt = f"{course.upper()}  |  CHAPTER {chapter_num}"
    draw.text((150, 130), badge_txt, fill=(125, 211, 252), font=f_badge)

    # Completed section title
    draw.text((150, 182), f"Completed: {sec.sec_id}", fill=(148, 163, 184), font=f_sub)
    title_line = sec.title_en if len(sec.title_en) <= 44 else sec.title_en[:41] + "..."
    draw.text((150, 224), title_line, fill=(255, 255, 255), font=f_title)

    # Divider
    draw.line([(150, 305), (VIDEO_W - 150, 305)], fill=(51, 85, 125), width=2)

    # Up Next box (positioned cleanly in upper-middle so YouTube End Screen cards at bottom-right/left fit nicely)
    if next_sec:
        draw.text((150, 336), "UP NEXT", fill=(250, 204, 21), font=f_next_lbl)
        next_line = f"{next_sec.sec_id}  {next_sec.title_en}"
        if len(next_line) > 50:
            next_line = next_line[:47] + "..."
        draw.text((150, 374), next_line, fill=(224, 242, 254), font=f_next_val)
    else:
        draw.text((150, 336), f"END OF CHAPTER {chapter_num}", fill=(74, 222, 128), font=f_next_lbl)
        draw.text(
            (150, 374),
            "Review the interactive HTML slides & practice quizzes!",
            fill=(224, 242, 254),
            font=f_next_val,
        )

    # Footer
    draw.text(
        (150, VIDEO_H - 150),
        f"{instructor}  ·  Dept. of Information Engineering and Computer Science, Feng Chia University",
        fill=(148, 163, 184),
        font=f_footer,
    )

    img.save(out_path, "PNG")
    return out_path


def build_slide_script(
    slide: SlideData,
    sec: SectionSpec,
    is_last_in_section: bool,
    next_sec: Optional[SectionSpec],
    chapter_num: int,
) -> Tuple[str, float]:
    """Returns (spoken_text, post_silence_seconds)."""
    if slide.is_ccq:
        q_label = slide.heading or "this Concept Check Question"
        spoken = (
            f"Now let's pause for {q_label} on {sec.title_en}. "
            "Take a moment to read the scenario and options on screen, "
            "and feel free to pause the video while you think through your answer."
        )
        post_pause = CCQ_PAUSE_SEC
    elif slide.is_fill_blank:
        q_label = slide.heading.replace("🧩", "").strip() or "this Fill-in-the-Blank Quiz"
        spoken = (
            f"Now let's try {q_label} to check your grasp of the key terms from this chapter. "
            "Take a look at the word bank and prompts on screen, "
            "and feel free to pause the video while you work through each blank."
        )
        post_pause = CCQ_PAUSE_SEC
    else:
        spoken = slide.note_text
        if not spoken:
            spoken = slide.heading or f"Section {sec.sec_id}: {sec.title_en}."
        post_pause = SLIDE_GAP_SEC

    if is_last_in_section:
        if next_sec:
            wrap = (
                f" That wraps up Section {sec.sec_id}, {sec.title_en}. "
                f"In the next video, we will explore Section {next_sec.sec_id}, {next_sec.title_en}. "
                "See you there!"
            )
        else:
            wrap = (
                f" That wraps up Section {sec.sec_id} and completes Chapter {chapter_num}. "
                "Be sure to review the interactive slides and practice exercises. Thanks for watching!"
            )
        spoken = (spoken + wrap).strip()
        if not (slide.is_ccq or slide.is_fill_blank):
            post_pause = LAST_SLIDE_HOLD_SEC

    return spoken, post_pause


async def synthesize_tts(
    text: str,
    voice: str,
    out_mp3: Path,
    sem: asyncio.Semaphore,
) -> List[Tuple[float, float, str]]:
    """Synthesizes MP3 and returns list of (start_sec, end_sec, sentence_text)."""
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text, voice)
                boundaries: List[Tuple[float, float, str]] = []
                with open(out_mp3, "wb") as f:
                    async for chunk in comm.stream():
                        if chunk["type"] == "audio":
                            f.write(chunk["data"])
                        elif chunk["type"] == "SentenceBoundary":
                            st = chunk["offset"] / 1e7
                            dur = chunk["duration"] / 1e7
                            boundaries.append((st, st + dur, chunk["text"].strip()))
                return boundaries
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))
    return []


def probe_duration(media_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        text=True,
    ).strip()
    return float(out)


def fmt_srt_time(sec: float) -> str:
    sec = max(0.0, sec)
    ms = int(round(sec * 1000))
    h, rem = divmod(ms, 3600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(cues: List[Tuple[float, float, str]], out_srt: Path) -> None:
    lines = []
    for idx, (st, en, txt) in enumerate(cues, 1):
        lines.append(str(idx))
        lines.append(f"{fmt_srt_time(st)} --> {fmt_srt_time(en)}")
        lines.append(txt)
        lines.append("")
    out_srt.write_text("\n".join(lines), encoding="utf-8")


def run_ffmpeg(cmd: List[str]) -> None:
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed:\n{' '.join(cmd)}\n{res.stderr[-1200:]}")


def build_slide_segment(
    img_path: Path,
    audio_mp3: Path,
    total_dur: float,
    out_mp4: Path,
    fade_out_sec: float = 0.0,
) -> None:
    vf_parts = [f"scale={VIDEO_W}:{VIDEO_H}", "format=yuv420p"]
    if fade_out_sec > 0.0:
        fade_start = max(0.0, total_dur - fade_out_sec)
        vf_parts.append(f"fade=t=out:st={fade_start:.3f}:d={fade_out_sec:.3f}:color=0x0b192c")
    vf = ",".join(vf_parts)
    # Pad audio with silence to exact total_dur and convert to 48kHz stereo AAC
    af = f"aresample={AUDIO_SR},aformat=channel_layouts=stereo,apad=whole_dur={total_dur:.3f}"
    run_ffmpeg([
        "ffmpeg", "-y",
        "-loop", "1", "-framerate", str(FPS), "-i", str(img_path),
        "-i", str(audio_mp3),
        "-t", f"{total_dur:.3f}",
        "-vf", vf,
        "-af", af,
        "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k", "-ar", str(AUDIO_SR), "-ac", "2",
        "-movflags", "+faststart",
        str(out_mp4),
    ])


def build_outro_segment(img_path: Path, duration: float, out_mp4: Path) -> None:
    fade_out_st = max(0.0, duration - 0.6)
    vf = (
        f"scale={VIDEO_W}:{VIDEO_H},format=yuv420p,"
        f"fade=t=in:st=0:d=0.5:color=0x0b192c,"
        f"fade=t=out:st={fade_out_st:.3f}:d=0.6:color=0x0b192c"
    )
    run_ffmpeg([
        "ffmpeg", "-y",
        "-loop", "1", "-framerate", str(FPS), "-i", str(img_path),
        "-f", "lavfi", "-i", f"anullsrc=channel_layout=stereo:sample_rate={AUDIO_SR}",
        "-t", f"{duration:.3f}",
        "-vf", vf,
        "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k", "-ar", str(AUDIO_SR), "-ac", "2",
        "-movflags", "+faststart",
        str(out_mp4),
    ])


def build_multiframe_slide_segment(
    frames: List[Tuple[Path, float]],
    audio_mp3: Path,
    total_dur: float,
    out_mp4: Path,
    work_dir: Path,
    fade_out_sec: float = 0.0,
) -> None:
    """Build a slide MP4 segment from 1 or more interactive keyframe PNGs + audio."""
    if len(frames) == 1:
        build_slide_segment(frames[0][0], audio_mp3, total_dur, out_mp4, fade_out_sec=fade_out_sec)
        return

    # Write ffmpeg concat demuxer file for variable-duration keyframes
    flist = work_dir / f"frames_{out_mp4.stem}.txt"
    lines = []
    for p, dur in frames:
        lines.append(f"file '{p.resolve().as_posix()}'")
        lines.append(f"duration {max(0.1, dur):.3f}")
    # Repeat last frame per ffmpeg concat demuxer requirement
    lines.append(f"file '{frames[-1][0].resolve().as_posix()}'")
    flist.write_text("\n".join(lines), encoding="utf-8")

    vf_parts = [f"fps={FPS}", f"scale={VIDEO_W}:{VIDEO_H}", "format=yuv420p"]
    if fade_out_sec > 0.0:
        fade_start = max(0.0, total_dur - fade_out_sec)
        vf_parts.append(f"fade=t=out:st={fade_start:.3f}:d={fade_out_sec:.3f}:color=0x0b192c")
    vf = ",".join(vf_parts)
    af = f"aresample={AUDIO_SR},aformat=channel_layouts=stereo,apad=whole_dur={total_dur:.3f}"
    run_ffmpeg([
        "ffmpeg", "-y",
        "-f", "concat", "-safe", "0", "-i", str(flist),
        "-i", str(audio_mp3),
        "-t", f"{total_dur:.3f}",
        "-vf", vf,
        "-af", af,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k", "-ar", str(AUDIO_SR), "-ac", "2",
        "-movflags", "+faststart",
        str(out_mp4),
    ])


class InteractiveSlideRecorder:
    """Drives compiled Marp HTML in headless Chromium (async Playwright) to capture fragments, hover zoom, and laser pointer."""

    def __init__(self, html_path: Path):
        self.html_url = html_path.resolve().as_uri()
        self._pw = None
        self._browser = None
        self._page = None

    async def __aenter__(self):
        from playwright.async_api import async_playwright
        self._pw = await async_playwright().start()
        self._browser = await self._pw.chromium.launch(headless=True)
        ctx = await self._browser.new_context(viewport={"width": VIDEO_W, "height": VIDEO_H})
        self._page = await ctx.new_page()
        await self._page.goto(self.html_url + "#1", wait_until="load")
        await self._page.wait_for_timeout(450)
        await self._inject_overlay()
        return self

    async def __aexit__(self, exc_type, exc, tb):
        if self._browser:
            await self._browser.close()
        if self._pw:
            await self._pw.stop()

    async def _inject_overlay(self):
        await self._page.add_style_tag(content="""
            .bespoke-marp-osc { display: none !important; opacity: 0 !important; }
            #aggy-laser {
                position: fixed;
                left: -100px;
                top: -100px;
                width: 20px;
                height: 20px;
                margin-left: -10px;
                margin-top: -10px;
                border-radius: 50%;
                background: radial-gradient(circle, #ffffff 0%, #ff2d55 32%, rgba(255, 23, 68, 0.85) 58%, rgba(255, 23, 68, 0) 76%);
                box-shadow: 0 0 14px 6px rgba(255, 23, 68, 0.55);
                pointer-events: none;
                z-index: 999999;
                display: none;
            }
            img.aggy-force-zoom {
                transform: scale(1.38) !important;
                transform-origin: right bottom !important;
                z-index: 220 !important;
                position: relative !important;
                background-color: #f8fafc !important;
                border-radius: 10px !important;
                box-shadow: 0 16px 40px rgba(15, 23, 42, 0.28) !important;
            }
        """)
        await self._page.evaluate("""() => {
            if (!document.getElementById('aggy-laser')) {
                const dot = document.createElement('div');
                dot.id = 'aggy-laser';
                document.body.appendChild(dot);
            }
        }""")

    async def _set_laser(self, x: Optional[float], y: Optional[float]):
        if x is None or y is None:
            await self._page.evaluate("() => { const d = document.getElementById('aggy-laser'); if (d) d.style.display = 'none'; }")
        else:
            cx = max(24.0, min(VIDEO_W - 24.0, float(x)))
            cy = max(24.0, min(VIDEO_H - 24.0, float(y)))
            await self._page.evaluate(
                "([x, y]) => { const d = document.getElementById('aggy-laser'); if (d) { d.style.display = 'block'; d.style.left = x + 'px'; d.style.top = y + 'px'; } }",
                [cx, cy],
            )

    async def _goto_slide(self, page_num: int):
        await self._page.mouse.move(4, 4)
        await self._set_laser(None, None)
        await self._page.evaluate(f"() => {{ location.hash = '#{page_num}'; }}")
        await self._page.wait_for_timeout(180)
        await self._page.evaluate("""() => {
            const sec = document.querySelector('svg.bespoke-marp-active section');
            if (!sec) return;
            sec.querySelectorAll('img.is-inplace-zoomed, img.aggy-force-zoom').forEach(im => {
                im.classList.remove('is-inplace-zoomed', 'aggy-force-zoom');
            });
        }""")

    async def _inspect_active_slide(self) -> dict:
        return await self._page.evaluate("""() => {
            const sec = document.querySelector('svg.bespoke-marp-active section');
            if (!sec) return {frags: 0, isLead: true, zoomImg: null, points: []};
            const isLead = sec.classList.contains('lead') || sec.classList.contains('full-image-slide') || sec.classList.contains('outline-slide');
            const frags = sec.querySelectorAll('[data-marpit-fragment]').length;

            let zoomImg = null;
            const imgSelectors = '.content-figure img, .split73 img, .split64 img, .card img, .two-columns img';
            for (const im of sec.querySelectorAll(imgSelectors)) {
                if (im.classList.contains('emoji') || im.classList.contains('name-card')) continue;
                if (im.closest('.ccq-logo')) continue;
                const r = im.getBoundingClientRect();
                if (r.width >= 90 && r.height >= 70 && r.width < 880 && r.height < 520) {
                    zoomImg = {x: r.x + r.width * 0.5, y: r.y + r.height * 0.5, w: r.width, h: r.height};
                    break;
                }
            }

            const points = [];
            const candidates = sec.querySelectorAll('h2, .card h3, blockquote, ul > li, ol > li');
            for (const el of candidates) {
                const st = getComputedStyle(el);
                if (st.visibility === 'hidden' || parseFloat(st.opacity) < 0.2) continue;
                const r = el.getBoundingClientRect();
                if (r.width < 30 || r.height < 12 || r.y < 30 || r.y > 675) continue;
                points.push({x: Math.min(r.x + 26, r.x + r.width * 0.25), y: r.y + Math.min(r.height * 0.5, 18)});
            }
            return {frags, isLead, zoomImg, points};
        }""")

    async def _get_latest_fragment_point(self) -> Optional[Tuple[float, float]]:
        pt = await self._page.evaluate("""() => {
            const sec = document.querySelector('svg.bespoke-marp-active section');
            if (!sec) return null;
            const cur = sec.querySelector('[data-bespoke-marp-current-fragment]');
            if (!cur) return null;
            const target = cur.querySelector('h3, strong, li') || cur;
            const r = target.getBoundingClientRect();
            if (r.width < 10 || r.height < 10) return null;
            return {x: Math.min(r.x + 28, r.x + r.width * 0.25), y: r.y + Math.min(r.height * 0.45, 22)};
        }""")
        return (pt["x"], pt["y"]) if pt else None

    async def _hover_zoom_image(self, enable: bool) -> Optional[Tuple[float, float]]:
        if enable:
            info = await self._page.evaluate("""() => {
                const sec = document.querySelector('svg.bespoke-marp-active section');
                if (!sec) return null;
                const imgSelectors = '.content-figure img, .split73 img, .split64 img, .card img, .two-columns img';
                for (const im of sec.querySelectorAll(imgSelectors)) {
                    if (im.classList.contains('emoji') || im.classList.contains('name-card')) continue;
                    if (im.closest('.ccq-logo')) continue;
                    const r = im.getBoundingClientRect();
                    if (r.width >= 90 && r.height >= 70 && r.width < 880 && r.height < 520) {
                        im.classList.add('is-inplace-zoomed');
                        return {x: r.x + r.width * 0.5, y: r.y + r.height * 0.5};
                    }
                }
                return null;
            }""")
            if not info:
                return None
            await self._page.mouse.move(info["x"], info["y"])
            await self._page.wait_for_timeout(320)
            zoomed = await self._page.evaluate("""() => {
                const sec = document.querySelector('svg.bespoke-marp-active section');
                const im = sec ? sec.querySelector('img.is-inplace-zoomed') : null;
                if (!im) return null;
                if (getComputedStyle(im).transform === 'none') {
                    im.classList.add('aggy-force-zoom');
                }
                const r = im.getBoundingClientRect();
                return {x: r.x + r.width * 0.5, y: r.y + r.height * 0.48};
            }""")
            await self._page.wait_for_timeout(240)
            return (zoomed["x"], zoomed["y"]) if zoomed else (info["x"], info["y"])
        else:
            await self._page.mouse.move(4, 4)
            await self._page.evaluate("""() => {
                const sec = document.querySelector('svg.bespoke-marp-active section');
                if (!sec) return;
                sec.querySelectorAll('img.is-inplace-zoomed, img.aggy-force-zoom').forEach(im => {
                    im.classList.remove('is-inplace-zoomed', 'aggy-force-zoom');
                });
            }""")
            await self._page.wait_for_timeout(220)
            return None

    async def capture_slide_frames(
        self,
        slide: SlideData,
        audio_dur: float,
        total_dur: float,
        frame_dir: Path,
    ) -> List[Tuple[Path, float]]:
        """Captures interactive keyframes (fragments, hover zoom, laser pointer) summing to total_dur."""
        await self._goto_slide(slide.page_num)
        info = await self._inspect_active_slide()
        frags = info["frags"]
        is_lead = info["isLead"]
        has_zoom_img = info["zoomImg"] is not None
        points = info["points"]

        frames: List[Tuple[Path, float]] = []
        fidx = 0

        async def snap(dur: float):
            nonlocal fidx
            fidx += 1
            p = frame_dir / f"p{slide.page_num:03d}_f{fidx:02d}.png"
            await self._page.screenshot(path=str(p))
            frames.append((p, dur))

        # 1. CCQ / Fill-in-the-blank: reveal everything immediately, clean screen for 10s thinking pause
        if slide.is_ccq or slide.is_fill_blank:
            for _ in range(frags):
                await self._page.keyboard.press("Space")
                await self._page.wait_for_timeout(90)
            await self._set_laser(None, None)
            await snap(total_dur)
            return frames

        # 2. Lead / Title / Full-image slide: clean single frame (no clutter)
        if is_lead and frags == 0 and not has_zoom_img:
            await self._set_laser(None, None)
            await snap(total_dur)
            return frames

        # 3. Interactive slide WITH fragments (Space-key reveals synced to narration!)
        if frags > 0:
            has_zoom_step = has_zoom_img and audio_dur >= 10.0
            total_steps = (1 + frags) + (2 if has_zoom_step else 0)
            step_dur = audio_dur / total_steps
            tail_pause = max(0.0, total_dur - audio_dur)

            if points:
                await self._set_laser(points[0]["x"], points[0]["y"])
            await snap(step_dur)

            for k in range(frags):
                await self._page.keyboard.press("Space")
                await self._page.wait_for_timeout(200)
                pt = await self._get_latest_fragment_point()
                if pt:
                    await self._set_laser(pt[0], pt[1])
                is_final_step = (k == frags - 1) and not has_zoom_step
                await snap(step_dur + (tail_pause if is_final_step else 0.0))

            if has_zoom_step:
                zpt = await self._hover_zoom_image(True)
                if zpt:
                    await self._set_laser(zpt[0], zpt[1])
                await snap(step_dur * 1.25)
                await self._hover_zoom_image(False)
                await self._set_laser(None, None)
                await snap(max(0.2, step_dur * 0.75 + tail_pause))
            return frames

        # 4. Slide WITHOUT fragments, WITH zoomable figure image
        if has_zoom_img and audio_dur >= 8.0:
            d1 = audio_dur * 0.34
            d2 = audio_dur * 0.44
            d3 = max(0.3, total_dur - d1 - d2)
            if points:
                await self._set_laser(points[0]["x"], points[0]["y"])
            await snap(d1)
            zpt = await self._hover_zoom_image(True)
            if zpt:
                await self._set_laser(zpt[0], zpt[1])
            await snap(d2)
            await self._hover_zoom_image(False)
            if len(points) >= 2:
                await self._set_laser(points[-1]["x"], points[-1]["y"])
            else:
                await self._set_laser(None, None)
            await snap(d3)
            return frames

        # 5. Regular content slide without fragments or zoomable image -> glide laser across 2-3 talking points
        if len(points) >= 2 and audio_dur >= 8.0:
            pick_idxs = [0, len(points) // 2, len(points) - 1] if len(points) >= 3 else [0, 1]
            picks = []
            for pi in pick_idxs:
                if pi not in picks:
                    picks.append(pi)
            each = audio_dur / len(picks)
            tail_pause = max(0.0, total_dur - audio_dur)
            for idx_i, pi in enumerate(picks):
                await self._set_laser(points[pi]["x"], points[pi]["y"])
                await snap(each + (tail_pause if idx_i == len(picks) - 1 else 0.0))
            return frames

        await self._set_laser(None, None)
        await snap(total_dur)
        return frames


def concat_segments(seg_paths: List[Path], out_mp4: Path, work_dir: Path) -> None:
    list_file = work_dir / "concat_list.txt"
    list_file.write_text(
        "\n".join(f"file '{p.resolve().as_posix()}'" for p in seg_paths),
        encoding="utf-8",
    )
    run_ffmpeg([
        "ffmpeg", "-y",
        "-f", "concat", "-safe", "0", "-i", str(list_file),
        "-c", "copy",
        "-movflags", "+faststart",
        str(out_mp4),
    ])


def format_mmss(sec: float) -> str:
    s = int(round(sec))
    return f"{s // 60}:{s % 60:02d}"


def write_youtube_descriptions(
    out_dir: Path,
    course: str,
    chapter_num: int,
    chapter_title_en: str,
    chapter_title_zh: str,
    instructor: str,
    sections: List[SectionSpec],
    durations: dict,
) -> Path:
    md_lines = [
        f"# 📺 YouTube 上架標題與說明 — {course} Chapter {chapter_num}",
        "",
        f"> 本檔由 `scripts/generate_slide_videos.py` 自動產生，可直接複製貼上至 YouTube Studio。",
        "",
        "| 小節 | 影片檔名 | 時長 | 頁數範圍 |",
        "| :---: | :--- | :---: | :---: |",
    ]
    for sec in sections:
        mp4_p = out_dir / f"{sec.slug}.mp4"
        dur_val = durations.get(sec.sec_id)
        if dur_val is None and mp4_p.exists():
            try:
                dur_val = probe_duration(mp4_p)
                durations[sec.sec_id] = dur_val
            except Exception:
                dur_val = 0.0
        dur_s = format_mmss(dur_val or 0.0)
        p_start = sec.slides[0].page_num
        p_end = sec.slides[-1].page_num
        md_lines.append(f"| **{sec.sec_id}** | `{sec.slug}.mp4` | `{dur_s}` | P{p_start}–P{p_end} ({len(sec.slides)} 頁) |")
    md_lines.append("")
    md_lines.append("---")
    md_lines.append("")

    for idx, sec in enumerate(sections, 1):
        # Build concise < 100 char bilingual YouTube title
        yt_title = f"SE Ch {sec.sec_id}: {sec.title_en} | {sec.title_zh}"
        if len(yt_title) > 98:
            yt_title = f"SE Ch {sec.sec_id}: {sec.title_en[:58]} | {sec.title_zh[:22]}"

        # Collect distinct key headings (EN & ZH)
        en_bullets = []
        for s in sec.slides:
            h = s.heading
            if (
                h
                and not h.startswith(sec.sec_id)
                and h.lower() != course.lower()
                and "roadmap" not in h.lower()
                and h not in en_bullets
            ):
                en_bullets.append(h)
        en_bullets = en_bullets[:6]
        zh_bullets = [h for h in sec.zh_headings if "課程藍圖" not in h and "軟體工程" not in h][:6]

        en_block = "\n".join(f"• {b}" for b in en_bullets) if en_bullets else f"• Core concepts of {sec.title_en}"
        zh_block = "\n".join(f"• {b}" for b in zh_bullets) if zh_bullets else f"• {sec.title_zh} 核心觀念與實務應用"

        dur_s = format_mmss(durations.get(sec.sec_id, 0.0))
        desc = (
            f"{course} — Chapter {chapter_num}: {chapter_title_en}\n"
            f"Section {sec.sec_id}: {sec.title_en} ({sec.title_zh})\n\n"
            f"📌 Key Topics Covered:\n{en_block}\n\n"
            f"📌 本節重點（繁體中文）：\n{zh_block}\n\n"
            f"👨‍🏫 Instructor: {instructor} (薛念林 教授)\n"
            f"🏫 Department of Information Engineering and Computer Science, Feng Chia University (逢甲大學資訊工程學系)\n\n"
            f"#SoftwareEngineering #UML #SystemModeling #FengChiaUniversity"
        )

        md_lines.extend([
            f"### {idx}. `{sec.slug}.mp4` (`{dur_s}`)",
            "",
            "**Title：**",
            "```text",
            yt_title,
            "```",
            "",
            "**Description：**",
            "```text",
            desc,
            "```",
            "",
            "---",
            "",
        ])

    out_path = out_dir / "youtube_descriptions.md"
    out_path.write_text("\n".join(md_lines), encoding="utf-8")
    return out_path


async def process_section(
    sec: SectionSpec,
    next_sec: Optional[SectionSpec],
    page_images: Optional[List[Path]],
    out_dir: Path,
    work_root: Path,
    voice: str,
    course: str,
    chapter_num: int,
    instructor: str,
    sem: asyncio.Semaphore,
    recorder: Optional[InteractiveSlideRecorder] = None,
) -> float:
    sec_work = work_root / sec.slug
    sec_work.mkdir(parents=True, exist_ok=True)
    frame_dir = sec_work / "frames"
    frame_dir.mkdir(parents=True, exist_ok=True)

    # 1. Prepare spoken script per slide and synthesize TTS concurrently
    slide_scripts: List[Tuple[SlideData, str, float]] = []
    for i, sl in enumerate(sec.slides):
        is_last = (i == len(sec.slides) - 1)
        spoken, post_pause = build_slide_script(sl, sec, is_last, next_sec, chapter_num)
        slide_scripts.append((sl, spoken, post_pause))

    tts_tasks = []
    mp3_paths = []
    for i, (sl, spoken, _) in enumerate(slide_scripts):
        mp3_p = sec_work / f"slide_{sl.page_num:03d}.mp3"
        mp3_paths.append(mp3_p)
        tts_tasks.append(synthesize_tts(spoken, voice, mp3_p, sem))

    all_boundaries = await asyncio.gather(*tts_tasks)

    # 2. Build individual slide MP4 segments & accumulate SRT cues
    seg_paths: List[Path] = []
    srt_cues: List[Tuple[float, float, str]] = []
    cursor = 0.0

    for i, ((sl, spoken, post_pause), mp3_p, bounds) in enumerate(zip(slide_scripts, mp3_paths, all_boundaries)):
        is_last = (i == len(slide_scripts) - 1)
        audio_dur = probe_duration(mp3_p)
        total_dur = audio_dur + post_pause

        if bounds:
            for st, en, txt in bounds:
                srt_cues.append((cursor + st, cursor + en, txt))
        else:
            srt_cues.append((cursor, cursor + audio_dur, spoken))

        if sl.is_ccq or sl.is_fill_blank:
            srt_cues.append((
                cursor + audio_dur + 0.3,
                cursor + total_dur - 0.3,
                "[Pause the video if you need more time to think...]",
            ))

        seg_mp4 = sec_work / f"seg_{sl.page_num:03d}.mp4"
        fade_out = LAST_SLIDE_FADE_SEC if is_last else 0.0
        if recorder is not None:
            frames = await recorder.capture_slide_frames(sl, audio_dur, total_dur, frame_dir)
            build_multiframe_slide_segment(frames, mp3_p, total_dur, seg_mp4, sec_work, fade_out_sec=fade_out)
        else:
            build_slide_segment(page_images[sl.page_num - 1], mp3_p, total_dur, seg_mp4, fade_out_sec=fade_out)
        seg_paths.append(seg_mp4)
        cursor += total_dur

    # 3. Render & append 4.5s Academic Outro Card
    outro_png = render_outro_card(
        sec_work / "outro.png",
        course=course,
        chapter_num=chapter_num,
        sec=sec,
        next_sec=next_sec,
        instructor=instructor,
    )
    outro_mp4 = sec_work / "seg_outro.mp4"
    build_outro_segment(outro_png, OUTRO_DURATION_SEC, outro_mp4)
    seg_paths.append(outro_mp4)
    cursor += OUTRO_DURATION_SEC

    # 4. Concat segments -> final MP4 + write SRT
    final_mp4 = out_dir / f"{sec.slug}.mp4"
    concat_segments(seg_paths, final_mp4, sec_work)
    write_srt(srt_cues, out_dir / f"{sec.slug}.srt")
    actual_dur = probe_duration(final_mp4)
    print(f"  [DONE] {final_mp4.name} ({format_mmss(actual_dur)}, {len(sec.slides)} slides)")
    return actual_dur


async def main_async(args) -> None:
    md_path = Path(args.md).resolve()
    html_path = Path(args.html).resolve() if args.html else None
    pdf_path = Path(args.pdf).resolve() if args.pdf else None
    tw_md_path = Path(args.tw_md).resolve() if args.tw_md else None
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    if not html_path and not pdf_path:
        raise RuntimeError("Must provide either --html (interactive Playwright mode) or --pdf.")

    en_slides = parse_marp_slides(md_path)
    tw_slides = parse_marp_slides(tw_md_path) if (tw_md_path and tw_md_path.exists()) else None

    if not html_path and pdf_path:
        pdf_doc = pymupdf.open(str(pdf_path))
        if len(en_slides) != len(pdf_doc):
            non_blank = sum(1 for p in pdf_doc if not is_blank_overflow_page(p))
            if non_blank != len(en_slides):
                raise RuntimeError(f"Slide count mismatch: MD={len(en_slides)} vs PDF={len(pdf_doc)} (non-blank={non_blank})")

    sections = group_into_sections(en_slides, args.chapter, tw_slides=tw_slides)
    if args.sections:
        wanted = {s.strip() for s in args.sections.split(",") if s.strip()}
        target_sections = [s for s in sections if s.sec_id in wanted]
    else:
        target_sections = sections

    # Extract chapter titles from slide 1
    ch_title_en = re.sub(r"^Chapter\s+\d+\s*[:：—-]\s*", "", en_slides[0].raw_md)
    m_ch_en = re.search(r"^###\s+Chapter\s+\d+\s*[:：—-]\s*(.+)$", en_slides[0].raw_md, flags=re.M)
    chapter_title_en = clean_html_md(m_ch_en.group(1)) if m_ch_en else f"Chapter {args.chapter}"
    chapter_title_zh = chapter_title_en
    if tw_slides:
        m_ch_tw = re.search(r"^###\s+.*[:：—-]\s*(.+)$", tw_slides[0].raw_md, flags=re.M)
        if m_ch_tw:
            chapter_title_zh = clean_html_md(m_ch_tw.group(1))

    print(f"Found {len(sections)} sections in Chapter {args.chapter} ({len(en_slides)} slides). Rendering {len(target_sections)}...")
    for s in target_sections:
        ccq_cnt = sum(1 for sl in s.slides if sl.is_ccq or sl.is_fill_blank)
        print(f"  - {s.sec_id} {s.title_en} -> {s.slug}.mp4 ({len(s.slides)} slides, {ccq_cnt} quiz/CCQ)")

    work_root = Path(tempfile.mkdtemp(prefix=f"slide_vid_ch{args.chapter:02d}_"))
    try:
        sem = asyncio.Semaphore(6)
        durations = {}
        sec_index_map = {s.sec_id: idx for idx, s in enumerate(sections)}

        if html_path:
            print(f"Launching interactive Chromium recorder for {html_path.name} (fragments + hover zoom + laser pointer)...")
            async with InteractiveSlideRecorder(html_path) as recorder:
                for sec in target_sections:
                    idx = sec_index_map[sec.sec_id]
                    next_sec = sections[idx + 1] if idx + 1 < len(sections) else None
                    existing_mp4 = out_dir / f"{sec.slug}.mp4"
                    if args.skip_existing and existing_mp4.exists() and existing_mp4.stat().st_size > 100_000:
                        dur = probe_duration(existing_mp4)
                        print(f"  [SKIP] {existing_mp4.name} already exists ({format_mmss(dur)})")
                        durations[sec.sec_id] = dur
                        continue
                    dur = await process_section(
                        sec=sec,
                        next_sec=next_sec,
                        page_images=None,
                        out_dir=out_dir,
                        work_root=work_root,
                        voice=args.voice,
                        course=args.course,
                        chapter_num=args.chapter,
                        instructor=args.instructor,
                        sem=sem,
                        recorder=recorder,
                    )
                    durations[sec.sec_id] = dur
        else:
            print("Rendering PDF pages to 1280x720 PNGs...")
            page_images = render_pdf_pages(pdf_path, work_root / "pages", expected_count=len(en_slides))
            for sec in target_sections:
                idx = sec_index_map[sec.sec_id]
                next_sec = sections[idx + 1] if idx + 1 < len(sections) else None
                existing_mp4 = out_dir / f"{sec.slug}.mp4"
                if args.skip_existing and existing_mp4.exists() and existing_mp4.stat().st_size > 100_000:
                    dur = probe_duration(existing_mp4)
                    print(f"  [SKIP] {existing_mp4.name} already exists ({format_mmss(dur)})")
                    durations[sec.sec_id] = dur
                    continue
                dur = await process_section(
                    sec=sec,
                    next_sec=next_sec,
                    page_images=page_images,
                    out_dir=out_dir,
                    work_root=work_root,
                    voice=args.voice,
                    course=args.course,
                    chapter_num=args.chapter,
                    instructor=args.instructor,
                    sem=sem,
                    recorder=None,
                )
                durations[sec.sec_id] = dur

        # Probe any already-rendered MP4s so youtube_descriptions.md always has complete durations
        for sec in sections:
            if sec.sec_id not in durations:
                existing_mp4 = out_dir / f"{sec.slug}.mp4"
                if existing_mp4.exists():
                    try:
                        durations[sec.sec_id] = probe_duration(existing_mp4)
                    except Exception:
                        pass

        yt_md = write_youtube_descriptions(
            out_dir=out_dir,
            course=args.course,
            chapter_num=args.chapter,
            chapter_title_en=chapter_title_en,
            chapter_title_zh=chapter_title_zh,
            instructor=args.instructor,
            sections=sections,
            durations=durations,
        )
        print(f"\nAll done! YouTube guide written to: {yt_md}")
    finally:
        shutil.rmtree(work_root, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser(description="Generate lecture videos from Marp Markdown + PDF.")
    parser.add_argument("--md", required=True, help="Path to English Marp .md file")
    parser.add_argument("--html", default="", help="Path to compiled English Marp .html (interactive Playwright mode: fragments + hover zoom + laser pointer)")
    parser.add_argument("--pdf", default="", help="Fallback path to compiled English .pdf file (static mode)")
    parser.add_argument("--tw-md", default="", help="Optional path to zh-TW Marp .md for bilingual YouTube guide")
    parser.add_argument("--out-dir", required=True, help="Output directory for MP4, SRT, and youtube_descriptions.md")
    parser.add_argument("--chapter", type=int, required=True, help="Chapter number (e.g. 4)")
    parser.add_argument("--course", default="Software Engineering", help="Course name")
    parser.add_argument("--instructor", default="Prof. Nien-Lin Hsueh", help="Instructor display name")
    parser.add_argument("--voice", default="en-US-AndrewNeural", help="Edge TTS voice name")
    parser.add_argument("--sections", default="", help="Optional comma-separated section IDs (e.g. 4.1,4.2)")
    parser.add_argument("--yt-only", action="store_true", help="Only regenerate youtube_descriptions.md by probing existing MP4s")
    parser.add_argument("--skip-existing", action="store_true", help="Skip sections whose MP4 already exists")
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
