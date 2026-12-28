#!/usr/bin/env python3
"""
Align per-slide audio MP3 files against ground-truth Traditional Chinese scripts
(scripts.json) using faster-whisper word timestamps + monotonic SequenceMatcher
forced alignment, and store compact [start, end, text] cues into audio_map.js.

When a slide's script is absent from scripts.json, falls back to faster-whisper
transcription seeded with the slide's visible text/notes from Markdown and converts
to Taiwan Traditional Chinese via OpenCC (s2twp).

Usage:
  python3 scripts/align_slide_audio_subtitles.py \
      --audio-dir SE/Slide/html/audio/ch08 \
      --chapter 8 \
      --md SE/Slide/md-tw/slide08t_test2.md \
      --map-js SE/Slide/html/audio_map.js
"""

import argparse
import difflib
import json
import pathlib
import re
import subprocess
from typing import Dict, List, Optional, Tuple

import numpy as np
from faster_whisper import WhisperModel
from opencc import OpenCC


cc_t2s = OpenCC("t2s")
cc_s2twp = OpenCC("s2twp")


def probe_mp3_duration(mp3_path: pathlib.Path) -> float:
    try:
        out = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(mp3_path),
            ],
            text=True,
        ).strip()
        return round(float(out), 2)
    except Exception:
        return 0.0


def parse_md_context(md_path: Optional[pathlib.Path]) -> Dict[str, dict]:
    if not md_path or not md_path.exists():
        return {}
    md = md_path.read_text(encoding="utf-8")
    if md.startswith("---"):
        end_fm = md.find("\n---", 3)
        body = md[end_fm + 4 :] if end_fm != -1 else md
    else:
        body = md
    body = re.sub(r"^\s*<script\b[^>]*>[\s\S]*?^\s*</script\s*>", "", body, flags=re.M)
    raw_slides = []
    cur_lines = []
    in_fence = False
    for ln in body.splitlines():
        if re.match(r"^\s*```", ln):
            in_fence = not in_fence
            cur_lines.append(ln)
        elif not in_fence and re.match(r"^---[ \t]*$", ln):
            raw_slides.append("\n".join(cur_lines))
            cur_lines = []
        else:
            cur_lines.append(ln)
    raw_slides.append("\n".join(cur_lines))
    out: Dict[str, dict] = {}
    for idx, s in enumerate(raw_slides, 1):
        h = re.search(r"^#{1,3}\s+(.+)$", s, re.M)
        title = re.sub(r"[*`]", "", h.group(1)).strip() if h else f"第 {idx} 頁"
        visible = re.sub(r"<!--.*?-->", "", s, flags=re.S)
        visible = re.sub(r"<style\b[^>]*>.*?</style>", "", visible, flags=re.S)
        visible = re.sub(r"<[^>]+>", " ", visible)
        visible = re.sub(r"\s+", " ", visible).strip()
        out[str(idx)] = {"title": title, "visible": visible[:300]}
    return out


def normalize_for_align(text: str) -> str:
    """Convert text to lowercase Simplified chars (only CJK & ASCII alnum) for robust matching."""
    s = cc_t2s.convert(text).lower()
    # Keep CJK unified ideographs + ASCII letters/digits
    return "".join(ch for ch in s if ("\u4e00" <= ch <= "\u9fff") or ("a" <= ch <= "z") or ("0" <= ch <= "9"))


def visual_len(text: str) -> int:
    """Approximate visual display width in subtitle bar (ASCII counts ~0.55 of CJK)."""
    score = 0.0
    for ch in text:
        if "\u4e00" <= ch <= "\u9fff" or "\u3000" <= ch <= "\u303f" or "\uff00" <= ch <= "\uffef":
            score += 1.0
        else:
            score += 0.55
    return int(round(score))


def split_script_into_cues(text: str, max_visual: int = 34, min_visual: int = 8) -> List[str]:
    """Split a continuous zh-TW spoken script into clean, readable 1-2 line subtitle segments."""
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []

    # Step 1: Split on sentence-ending punctuation keeping punctuation attached
    raw_sentences = [
        p.strip()
        for p in re.split(r"(?<=[。！？!?；;])(?=\s*[^」』”’\)])|(?<=[。！？!?][」』”’])\s*", clean)
        if p and p.strip()
    ]

    clauses: List[str] = []
    for sent in raw_sentences:
        if visual_len(sent) <= max_visual:
            clauses.append(sent)
            continue

        # Step 2: Split long sentences at commas/colons/pauses
        subparts = [sp.strip() for sp in re.split(r"(?<=[，,：:、])\s*", sent) if sp and sp.strip()]
        buf = ""
        for part in subparts:
            candidate = (buf + part) if not buf.endswith((" ",)) else (buf + part)
            if buf and visual_len(candidate) > max_visual:
                clauses.append(buf.strip())
                buf = part
            else:
                buf = (buf + " " + part).strip() if (buf and buf[-1].isascii() and part[0].isascii()) else (buf + part)
        if buf.strip():
            clauses.append(buf.strip())

    # Step 3: Hard-split any remaining oversized clause (rare, e.g. long comma-free sentence)
    sized: List[str] = []
    for cl in clauses:
        if visual_len(cl) <= max_visual + 8:
            sized.append(cl)
        else:
            # Try splitting near midpoint at space or boundary
            tokens = re.findall(r"[A-Za-z0-9._-]+|\S", cl)
            mid = len(tokens) // 2
            left = "".join(
                (" " + t if (i > 0 and t.isascii() and tokens[i - 1].isascii()) else t)
                for i, t in enumerate(tokens[:mid])
            ).strip()
            right = "".join(
                (" " + t if (i > 0 and t.isascii() and tokens[mid + i - 1].isascii()) else t)
                for i, t in enumerate(tokens[mid:])
            ).strip()
            if left:
                sized.append(left)
            if right:
                sized.append(right)

    # Step 4: Merge tiny trailing fragments (< min_visual) with previous cue if reasonable
    merged: List[str] = []
    for cl in sized:
        if merged and visual_len(cl) < min_visual and visual_len(merged[-1]) + visual_len(cl) <= max_visual + 6:
            sep = " " if (merged[-1][-1].isascii() and cl[0].isascii()) else ""
            merged[-1] = (merged[-1] + sep + cl).strip()
        else:
            merged.append(cl)
    return merged


def decode_audio_16k_mono(mp3_path: pathlib.Path) -> np.ndarray:
    """Decode audio file to 16 kHz mono float32 PCM via ffmpeg (avoids PyAV version quirks)."""
    pcm = subprocess.check_output(
        [
            "ffmpeg",
            "-nostdin",
            "-threads", "0",
            "-i", str(mp3_path),
            "-f", "f32le",
            "-ac", "1",
            "-acodec", "pcm_f32le",
            "-ar", "16000",
            "-",
        ],
        stderr=subprocess.DEVNULL,
    )
    return np.frombuffer(pcm, dtype=np.float32).copy()


def build_glossary_prompt(title: str, visible_text: str, script_text: str) -> str:
    """Build a domain glossary prompt WITHOUT repeating spoken opening sentences (which causes Whisper to skip t=0!)."""
    eng_terms = []
    seen = set()
    for m in re.findall(r"[A-Za-z][A-Za-z0-9_.-]{1,}", (title or "") + " " + (visible_text or "") + " " + (script_text or "")):
        low = m.lower()
        if low not in seen:
            seen.add(low)
            eng_terms.append(m)
        if len(eng_terms) >= 18:
            break
    clean_title = re.sub(r"\s+", " ", (title or "").strip())
    parts = ["以下是台灣繁體中文軟體工程課堂講解。"]
    if clean_title:
        parts.append(f"主題：{clean_title}。")
    if eng_terms:
        parts.append("專有名詞：" + ", ".join(eng_terms) + "。")
    return "".join(parts)


def extract_whisper_chars(model: WhisperModel, mp3_path: pathlib.Path, initial_prompt: str) -> Tuple[List[Tuple[str, float, float]], List[dict]]:
    audio_arr = decode_audio_16k_mono(mp3_path)
    segments, _info = model.transcribe(
        audio_arr,
        language="zh",
        word_timestamps=True,
        vad_filter=False,
        beam_size=5,
        condition_on_previous_text=True,
        initial_prompt=initial_prompt[:220] if initial_prompt else "以下是繁體中文軟體工程課堂講解。",
    )
    char_stream: List[Tuple[str, float, float]] = []
    seg_list: List[dict] = []
    for seg in segments:
        txt_tw = cc_s2twp.convert(seg.text.strip())
        seg_words = []
        if seg.words:
            for w in seg.words:
                norm_w = normalize_for_align(w.word)
                st = float(w.start)
                en = max(st + 0.02, float(w.end))
                if norm_w:
                    step = (en - st) / len(norm_w)
                    for idx, ch in enumerate(norm_w):
                        char_stream.append((ch, st + idx * step, st + (idx + 1) * step))
                seg_words.append({"text": cc_s2twp.convert(w.word), "start": st, "end": en})
        seg_list.append({"start": float(seg.start), "end": float(seg.end), "text": txt_tw, "words": seg_words})
    return char_stream, seg_list


def align_cues_forced(
    cues_text: List[str],
    whisper_chars: List[Tuple[str, float, float]],
    audio_dur: float,
) -> List[List]:
    """Map each cue's normalized characters monotonically onto Whisper char timestamps."""
    cue_norm_ranges: List[Tuple[int, int, str]] = []
    script_norm_chars: List[str] = []

    for cue in cues_text:
        start_idx = len(script_norm_chars)
        norm_c = normalize_for_align(cue)
        script_norm_chars.extend(list(norm_c))
        end_idx = len(script_norm_chars)
        cue_norm_ranges.append((start_idx, end_idx, cue))

    n_script = len(script_norm_chars)
    if n_script == 0:
        return []

    if not whisper_chars:
        # Degenerate fallback proportional to char length
        res = []
        for s_idx, e_idx, cue in cue_norm_ranges:
            t0 = round((s_idx / n_script) * audio_dur, 2)
            t1 = round((e_idx / n_script) * audio_dur, 2)
            res.append([t0, max(t0 + 0.3, t1), cue])
        return res

    w_str = "".join(c[0] for c in whisper_chars)
    s_str = "".join(script_norm_chars)

    sm = difflib.SequenceMatcher(None, s_str, w_str, autojunk=False)
    matched_st: List[Optional[float]] = [None] * n_script
    matched_en: List[Optional[float]] = [None] * n_script

    for block in sm.get_matching_blocks():
        for k in range(block.size):
            si = block.a + k
            wi = block.b + k
            matched_st[si] = whisper_chars[wi][1]
            matched_en[si] = whisper_chars[wi][2]

    # Interpolate unmatched indices monotonically between nearest anchors
    anchors = [i for i, v in enumerate(matched_st) if v is not None]
    if not anchors:
        first_t = whisper_chars[0][1]
        last_t = whisper_chars[-1][2]
        for i in range(n_script):
            frac0 = i / n_script
            frac1 = (i + 1) / n_script
            matched_st[i] = first_t + frac0 * (last_t - first_t)
            matched_en[i] = first_t + frac1 * (last_t - first_t)
    else:
        # Leading unmatched chars before first anchor
        first_idx = anchors[0]
        if first_idx > 0:
            t0 = max(0.0, min(whisper_chars[0][1], matched_st[first_idx] - 0.15 * first_idx))
            t1 = matched_st[first_idx]
            for i in range(first_idx):
                f0 = i / first_idx
                f1 = (i + 1) / first_idx
                matched_st[i] = t0 + f0 * (t1 - t0)
                matched_en[i] = t0 + f1 * (t1 - t0)

        # Interior gaps
        for pos in range(len(anchors) - 1):
            a = anchors[pos]
            b = anchors[pos + 1]
            if b - a > 1:
                t_start = matched_en[a]
                t_end = max(t_start, matched_st[b])
                gap_len = b - a - 1
                for step_i, idx in enumerate(range(a + 1, b)):
                    f0 = step_i / gap_len
                    f1 = (step_i + 1) / gap_len
                    matched_st[idx] = t_start + f0 * (t_end - t_start)
                    matched_en[idx] = t_start + f1 * (t_end - t_start)

        # Trailing unmatched chars after last anchor
        last_idx = anchors[-1]
        if last_idx < n_script - 1:
            rem = (n_script - 1) - last_idx
            t0 = matched_en[last_idx]
            t1 = max(t0 + 0.1 * rem, min(audio_dur, whisper_chars[-1][2]))
            for step_i, idx in enumerate(range(last_idx + 1, n_script)):
                f0 = step_i / rem
                f1 = (step_i + 1) / rem
                matched_st[idx] = t0 + f0 * (t1 - t0)
                matched_en[idx] = t0 + f1 * (t1 - t0)

    # Convert character ranges into clean subtitle cues
    raw_cues: List[List[float | str]] = []
    for s_idx, e_idx, cue in cue_norm_ranges:
        if e_idx <= s_idx:
            continue
        t_st = matched_st[s_idx]
        t_en = matched_en[e_idx - 1]
        if t_st is None or t_en is None:
            continue
        t_st = max(0.0, t_st - 0.08)
        t_en = min(audio_dur, max(t_st + 0.35, t_en + 0.12))
        raw_cues.append([round(t_st, 2), round(t_en, 2), cue])

    # Enforce strict monotonic non-overlapping progression and bridge tiny (<0.45s) gaps
    for i in range(len(raw_cues) - 1):
        cur_end = float(raw_cues[i][1])
        nxt_st = float(raw_cues[i + 1][0])
        if cur_end > nxt_st:
            mid = round((cur_end + nxt_st) / 2.0, 2)
            raw_cues[i][1] = max(float(raw_cues[i][0]) + 0.25, mid)
            raw_cues[i + 1][0] = raw_cues[i][1]
        elif nxt_st - cur_end < 0.45:
            # Smooth transition across breath micro-pauses so subtitle stays steady
            raw_cues[i][1] = nxt_st

    return raw_cues


def cues_from_transcribed_segments(seg_list: List[dict], audio_dur: float) -> List[List]:
    """Fallback when ground-truth script is not in scripts.json: convert Whisper word stream directly."""
    all_words = []
    for seg in seg_list:
        for w in seg.get("words", []):
            txt = w["text"]
            if txt.strip():
                all_words.append((txt, w["start"], w["end"]))

    if not all_words:
        return [
            [round(s["start"], 2), round(min(audio_dur, s["end"]), 2), s["text"]]
            for s in seg_list
            if s["text"]
        ]

    cues: List[List] = []
    buf_txt = ""
    buf_st = all_words[0][1]
    buf_en = all_words[0][2]

    for txt, st, en in all_words:
        gap = st - buf_en
        candidate = (buf_txt + txt).strip()
        should_flush = bool(
            buf_txt
            and (
                gap > 0.55
                or visual_len(candidate) > 34
                or re.search(r"[。！？!?；;]$", buf_txt.strip())
                or (re.search(r"[，,：:]$", buf_txt.strip()) and visual_len(buf_txt) >= 14)
            )
        )
        if should_flush:
            cues.append([round(max(0.0, buf_st - 0.05), 2), round(min(audio_dur, buf_en + 0.1), 2), buf_txt.strip()])
            buf_txt = txt.lstrip()
            buf_st = st
            buf_en = en
        else:
            if not buf_txt:
                buf_st = st
            buf_txt = candidate
            buf_en = en

    if buf_txt.strip():
        cues.append([round(max(0.0, buf_st - 0.05), 2), round(min(audio_dur, buf_en + 0.15), 2), buf_txt.strip()])

    for i in range(len(cues) - 1):
        if cues[i][1] > cues[i + 1][0]:
            cues[i][1] = cues[i + 1][0]
        elif cues[i + 1][0] - cues[i][1] < 0.45:
            cues[i][1] = cues[i + 1][0]
    return cues


def update_audio_map_cues(map_js_path: pathlib.Path, chapter: str, cues_by_slide: Dict[str, List[List]], map_var: str = "SE_AUDIO_MAP"):
    txt = map_js_path.read_text(encoding="utf-8")
    m = re.search(rf"Object\.assign\(window\.{re.escape(map_var)} \|\| \{{\}}, (\{{.*\}})\);", txt, re.S)
    if not m:
        raise RuntimeError(f"Could not parse {map_var} JSON in {map_js_path}")
    existing = json.loads(m.group(1))
    ch_obj = existing.get(str(chapter))
    if not ch_obj or "slides" not in ch_obj:
        raise RuntimeError(f"Chapter {chapter} not found in {map_js_path}")

    for sid, cues in cues_by_slide.items():
        if sid in ch_obj["slides"]:
            ch_obj["slides"][sid]["cues"] = cues

    header = (
        "/**\n"
        f" * Slide Per-Slide Audio Map (window.{map_var})\n"
        " * Auto-generated by scripts/generate_slide_audio_tw.py\n"
        " */\n"
        f"window.{map_var} = Object.assign(window.{map_var} || {{}}, "
    )
    map_js_path.write_text(
        header + json.dumps(existing, ensure_ascii=False, indent=2) + ");\n",
        encoding="utf-8",
    )


def main():
    ap = argparse.ArgumentParser(description="Forced-align slide MP3 audio with scripts.json for synced subtitles")
    ap.add_argument("--audio-dir", required=True, help="Directory containing p01.mp3..pNN.mp3 and scripts.json")
    ap.add_argument("--chapter", required=True, help="Chapter number (e.g. 8)")
    ap.add_argument("--md", default="", help="Optional Marp Markdown path for prompt context on missing scripts")
    ap.add_argument("--map-js", default="SE/Slide/html/audio_map.js", help="Path to audio_map.js")
    ap.add_argument("--map-var", default="SE_AUDIO_MAP", help="Global JS variable name (default: SE_AUDIO_MAP)")
    ap.add_argument("--model", default="small", help="faster-whisper model size (default: small)")
    ap.add_argument("--slides", default="", help="Comma-separated slide IDs (empty = all in audio_map)")
    args = ap.parse_args()

    audio_dir = pathlib.Path(args.audio_dir)
    map_js_path = pathlib.Path(args.map_js)
    scripts_json_path = audio_dir / "scripts.json"
    md_path = pathlib.Path(args.md) if args.md else None

    saved_scripts: Dict[str, str] = {}
    if scripts_json_path.exists():
        saved_scripts = json.loads(scripts_json_path.read_text(encoding="utf-8"))

    md_ctx = parse_md_context(md_path)

    txt = map_js_path.read_text(encoding="utf-8")
    m = re.search(rf"Object\.assign\(window\.{re.escape(args.map_var)} \|\| \{{\}}, (\{{.*\}})\);", txt, re.S)
    existing_map = json.loads(m.group(1))
    slides_meta = existing_map[str(args.chapter)]["slides"]

    selected = {x.strip() for x in args.slides.split(",") if x.strip()} if args.slides.strip() else None
    slide_ids = [sid for sid in sorted(slides_meta.keys(), key=int) if selected is None or sid in selected]

    print(f"Loading faster-whisper '{args.model}' model (CPU int8)...", flush=True)
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    cues_by_slide: Dict[str, List[List]] = {}
    for sid in slide_ids:
        entry = slides_meta[sid]
        mp3_path = audio_dir / entry["file"]
        if not mp3_path.exists():
            print(f"  [skip missing mp3] p{sid}: {mp3_path}", flush=True)
            continue

        dur = probe_mp3_duration(mp3_path) or float(entry.get("dur", 0.0))
        script_text = saved_scripts.get(sid, "").strip()
        ctx = md_ctx.get(sid, {})
        prompt = build_glossary_prompt(entry.get("title", ctx.get("title", "")), ctx.get("visible", ""), script_text)

        w_chars, seg_list = extract_whisper_chars(model, mp3_path, prompt)

        if script_text:
            cues_text = split_script_into_cues(script_text)
            cues = align_cues_forced(cues_text, w_chars, dur)
            mode = "forced-align"
        else:
            cues = cues_from_transcribed_segments(seg_list, dur)
            mode = "whisper-transcribe"

        cues_by_slide[sid] = cues
        print(f"  [p{int(sid):02d}] {mode:<18} dur={dur:>5.1f}s cues={len(cues):>2} | first={cues[0] if cues else None}", flush=True)

    update_audio_map_cues(map_js_path, args.chapter, cues_by_slide, args.map_var)
    print(f"Updated {map_js_path} with synchronized subtitle cues for {len(cues_by_slide)} slide(s).", flush=True)


if __name__ == "__main__":
    main()
