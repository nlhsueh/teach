#!/usr/bin/env python3
"""
Generate per-slide Taiwanese Mandarin (zh-TW) MP3 classroom narration using:
  1) Gemini 2.5 Flash to rewrite slide content + notes into natural Taiwanese
     professor classroom speech (skipping glossary/hard-word sections, expanding
     harder slides, and tastefully adding topic-relevant classroom remarks only
     when appropriate).
  2) Gemini 2.5 Flash TTS to synthesize warm, natural Taiwanese male professor audio.
  3) Updates SE/Slide/html/audio_map.js for in-slide playback + auto-advance.

Usage:
  python3 scripts/generate_slide_audio_tw.py \
      --md SE/Slide/md-tw/slide08t_test2.md \
      --chapter 8 \
      --out-dir SE/Slide/html/audio/ch08 \
      --map-js SE/Slide/html/audio_map.js \
      --slides 1,2,3 \
      --voice-map 1:Orus,2:Charon,3:Iapetus \
      --force
"""

import argparse
import base64
import concurrent.futures
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave


TTS_STYLE_PROMPT = (
    "你是一位五十歲、在台灣大學資工系任教多年的男教授，正在大學教室裡為學生講授專業課程。"
    "請使用標準、自然、斯文的「台灣高教國語」課堂講授風：咬字清晰、聲調標準得體，絕不帶有刻意的地方台味或台灣國語腔，也絕不帶北京兒化音或新聞播音腔。"
    "語氣沉穩溫和、親切隨和、語速從容不迫，帶著講台授課的自然節奏與換氣停頓，句尾自然放慢收氣，"
    "從頭到尾維持一致的輕鬆低沉節奏，切勿越講越急或音高緊繃；遇到英文專有名詞用台灣資工系教授清晰自然的發音帶過。"
    "請直接朗讀以下這段課堂講解，不要加入額外開場白或結語：\n\n"
)

REWRITE_SYSTEM_PROMPT = """你是一位五十歲、在逢甲大學資工系任教多年的台灣男教授，正在教室裡用台灣繁體中文口語講解投影片。
請根據這一頁投影片的內容與講師備註，寫出「真正在講台上對學生說話」的自然口語講稿。

嚴格規則：
1. 【絕對跳過難字解說】：完全忽略「難字與專業術語解說」或詞彙表段落，絕對不要像字典一樣逐條唸英文單字翻譯。
2. 【台灣老師上課口吻】：像平常面對面帶學生上課，語氣親切斯文、標準得體（可適度使用「各位同學」、「我們來看一下」、「其實」、「這個地方要特別留意」等台灣高教自然口語，但不要過度口語或太台）。不要使用大陸用語（如「插件」、「視頻」、「代碼」、「內存」），請用台灣慣用語（外掛、影片、程式碼、記憶體）。
3. 【依難度調整講解深度】：
   - 封面頁或章節扉頁：簡短自然引導即可（約 90–140 字）。
   - 一般概念或大綱頁：抓住主軸清楚說明（約 140–210 字）。
   - 較難、抽象、含程式碼或架構比較的頁面：請講解清楚背後的「為什麼」（約 200–320 字，硬性上限 350 字），用白話比喻或實務工程經驗把核心講透，精煉不囉嗦。
4. 【偶爾穿插合適的課堂小閒聊】：如果這一頁的主題剛好很適合連結實務經驗、學生做專題常踩的坑或生活比喻，可以自然穿插 1～2 句輕鬆的閒聊或經驗談；但「千萬不要每一頁都硬塞」，不適合的頁面就專心講解重點。
5. 【隨堂測驗題（CCQ 題目頁）】：絕對不要逐字唸出 A/B/C/D 選項，只要簡短點出這題想考的核心觀念，並提醒學生「可以先按暫停想一下，準備好再翻下一頁看解答」。
6. 【純口語輸出】：只輸出最後要唸出來的純文字段落（不要標題、不要條列符號、不要 Markdown 標記、不要舞台動作如「（笑）」）。英文縮寫如 DI、UI、BDD、E2E、RPO、RTO、Mockito、JUnit 可直接保留自然混唸。
"""


SQA_REWRITE_SYSTEM_PROMPT = """你是一位五十歲、在逢甲大學資工系任教多年的台灣男教授，正在教室裡用台灣繁體中文口語講解「軟體品質保證與測試（SQA）」投影片。
請根據這一頁投影片的內容與講師備註，寫出「真正在講台上對學生說話」的自然口語講稿。

嚴格規則：
1. 【絕對跳過難字解說】：完全忽略「難字與專業術語解說」或詞彙表段落，絕對不要像字典一樣逐條唸英文單字翻譯。
2. 【台灣老師上課口吻】：像平常面對面帶學生上課，語氣親切斯文、標準得體（可適度使用「各位同學」、「我們來看一下」、「其實」、「這個地方要特別留意」等台灣高教自然口語，但不要過度口語或太台）。不要使用大陸用語（如「插件」、「視頻」、「代碼」、「內存」），請用台灣慣用語（外掛、影片、程式碼、記憶體）。
3. 【依難度調整講解深度】：
   - 封面頁或章節扉頁：簡短自然引導即可（約 90–140 字）。
   - 一般概念或大綱頁：抓住主軸清楚說明（約 150–220 字）。
   - 較難、抽象、含程式碼或理論計算的頁面：請講解清楚背後的「為什麼」（約 210–320 字，硬性上限 350 字），用實務測試經驗或生活比喻把核心講透，精煉不囉嗦。
4. 【偶爾穿插合適的課堂小閒聊】：如果這一頁的主題剛好很適合連結業界測試經驗、學生寫單元測試常踩的坑或生活比喻，可以自然穿插 1～2 句輕鬆的經驗談；但「千萬不要每一頁都硬塞」，不適合的頁面就專心講解重點。
5. 【隨堂測驗題（CCQ 題目頁）】：絕對不要逐字唸出 A/B/C/D 選項，只要簡短點出這題想考的核心觀念，並提醒學生「可以先按暫停想一下，準備好再翻下一頁看解答」。
6. 【純口語輸出】：只輸出最後要唸出來的純文字段落（不要標題、不要條列符號、不要 Markdown 標記、不要舞台動作如「（笑）」）。英文縮寫如 SQA、SUT、BVA、EP、SRS、CFG、JUnit、Mockito 可直接保留自然混唸。
"""


def load_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    for candidate in [pathlib.Path(".env"), pathlib.Path(__file__).resolve().parent.parent / ".env"]:
        if candidate.exists():
            for line in candidate.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == "GEMINI_API_KEY" and v.strip():
                    return v.strip().strip('"').strip("'")
    raise RuntimeError("GEMINI_API_KEY not found in environment or .env")


def strip_glossary_block(text: str) -> str:
    # Drop "難字與專業術語解說：" and everything following it inside a note block
    t = re.sub(r"難字與專業術語解說\s*[：:][\s\S]*$", "", text)
    return t.strip()


def parse_slides(md_path: pathlib.Path):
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

    slides = []
    for idx, s in enumerate(raw_slides, 1):
        comments = re.findall(r"<!--(.*?)-->", s, re.S)
        notes = [
            strip_glossary_block(c.strip())
            for c in comments
            if not re.match(
                r"^\s*_?(?:class|header|footer|paginate|backgroundColor)\s*:", c.strip()
            )
        ]
        note_txt = "\n".join([n for n in notes if n]).strip()

        # Visible slide text (cleaned of HTML comments & tags)
        visible = re.sub(r"<!--.*?-->", "", s, flags=re.S)
        visible = re.sub(r"<style\b[^>]*>.*?</style>", "", visible, flags=re.S)
        visible = re.sub(r"<[^>]+>", " ", visible)
        visible = re.sub(r"\s+", " ", visible).strip()

        h = re.search(r"^#{1,3}\s+(.+)$", s, re.M)
        title = re.sub(r"[*`]", "", h.group(1)).strip() if h else f"第 {idx} 頁"

        is_lead = bool(re.search(r"<!--\s*_class:\s*lead", s))
        is_outline = bool(re.search(r"<!--\s*_class:\s*outline", s))
        is_ccq_q = bool(
            re.search(r"ccq-columns|概念核對問答|fill-blank", s)
            and not re.search(r"解答|解析", title)
        )

        slides.append(
            {
                "id": str(idx),
                "title": title,
                "visible": visible[:1200],
                "notes": note_txt,
                "is_lead": is_lead,
                "is_outline": is_outline,
                "is_ccq_q": is_ccq_q,
            }
        )
    return slides


def generate_lecture_script(api_key: str, slide: dict, total_slides: int, text_model: str = "gemini-2.5-flash", course: str = "se") -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{text_model}:generateContent?key={api_key}"
    sys_prompt = SQA_REWRITE_SYSTEM_PROMPT if course == "sqa" else REWRITE_SYSTEM_PROMPT
    kind = (
        "CCQ 隨堂測驗題目頁（不可唸選項）"
        if slide["is_ccq_q"]
        else "封面或章節扉頁"
        if slide["is_lead"]
        else "本章重點大綱頁"
        if slide["is_outline"]
        else "一般教學內容頁"
    )
    user_msg = (
        f"頁碼：第 {slide['id']} 頁（共 {total_slides} 頁）\n"
        f"頁面類型：{kind}\n"
        f"標題：{slide['title']}\n\n"
        f"【投影片畫面文字】\n{slide['visible']}\n\n"
        f"【講師參考備註（已去除難字表）】\n{slide['notes'] or '(無額外備註)'}\n\n"
        f"請輸出這一頁的台灣教授課堂口語講稿："
    )
    payload = {
        "systemInstruction": {"parts": [{"text": sys_prompt}]},
        "contents": [{"parts": [{"text": user_msg}]}],
        "generationConfig": {"temperature": 0.7},
    }
    data_bytes = json.dumps(payload).encode("utf-8")

    for attempt in range(1, 5):
        req = urllib.request.Request(
            url, data=data_bytes, headers={"Content-Type": "application/json"}, method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                rj = json.loads(resp.read().decode("utf-8"))
            txt = rj["candidates"][0]["content"]["parts"][0]["text"].strip()
            # Clean any accidental markdown or stage directions
            txt = re.sub(r"[*#`]", "", txt)
            txt = re.sub(r"\s+", " ", txt).strip()
            return txt
        except Exception as e:
            wait = 3 * attempt
            print(f"  [rewrite retry {attempt}/4] p{int(slide['id']):02d} -> {e} (wait {wait}s)", flush=True)
            time.sleep(wait)
    raise RuntimeError(f"Failed to rewrite script for slide {slide['id']}")


def split_tts_chunks(text: str, max_chars: int = 170) -> list[str]:
    """Split long script into natural <= max_chars sentence groups so Gemini TTS stays relaxed without tempo or pitch drift."""
    clean = re.sub(r"\s+", " ", text).strip()
    if len(clean) <= max_chars:
        return [clean] if clean else []

    sentences = [
        p.strip()
        for p in re.split(r"(?<=[。！？!?])(?=\s*[^」』”’\)])|(?<=[。！？!?][」』”’])\s*", clean)
        if p and p.strip()
    ]
    chunks: list[str] = []
    buf = ""
    for sent in sentences:
        if buf and len(buf) + len(sent) > max_chars:
            chunks.append(buf.strip())
            buf = sent
        else:
            buf = (buf + " " + sent).strip() if (buf and buf[-1].isascii() and sent[0].isascii()) else (buf + sent)
    if buf.strip():
        if chunks and len(buf.strip()) < 55 and len(chunks[-1]) + len(buf.strip()) <= max_chars + 35:
            chunks[-1] = chunks[-1] + buf.strip()
        else:
            chunks.append(buf.strip())
    return chunks


def _request_gemini_tts_pcm(
    api_key: str,
    text: str,
    voice: str,
    model: str,
    tag: str,
    max_retries: int = 5,
) -> bytes:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": TTS_STYLE_PROMPT + text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}
            },
        },
    }
    data_bytes = json.dumps(payload).encode("utf-8")

    last_err = None
    for attempt in range(1, max_retries + 1):
        req = urllib.request.Request(
            url,
            data=data_bytes,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                resp_json = json.loads(resp.read().decode("utf-8"))
            parts = resp_json["candidates"][0]["content"]["parts"]
            inline = next((p["inlineData"] for p in parts if "inlineData" in p), None)
            if not inline:
                raise RuntimeError(f"No inlineData in TTS response: {str(resp_json)[:200]}")
            return base64.b64decode(inline["data"])
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")[:260]
            last_err = f"HTTP {e.code}: {err_body}"
            wait = min(30, 4 * attempt) if e.code in (429, 500, 502, 503, 504) else 2
            print(f"  [tts retry {attempt}/{max_retries}] {tag} -> {last_err} (wait {wait}s)", flush=True)
            time.sleep(wait)
        except Exception as e:
            last_err = str(e)
            wait = min(20, 3 * attempt)
            print(f"  [tts retry {attempt}/{max_retries}] {tag} -> {last_err} (wait {wait}s)", flush=True)
            time.sleep(wait)
    raise RuntimeError(f"Failed to synthesize {tag} after {max_retries} attempts: {last_err}")


def synthesize_gemini_tts(
    api_key: str,
    text: str,
    voice: str,
    model: str,
    mp3_path: pathlib.Path,
    bitrate: str = "96k",
    max_retries: int = 8,
) -> float:
    chunks = split_tts_chunks(text, max_chars=170)
    tmp_chunk_wavs: list[pathlib.Path] = []
    silence_bytes = b"\x00" * (int(24000 * 0.48) * 2)  # 0.48s relaxed classroom pause between chunks
    merged_wav = mp3_path.with_suffix(".tmp.wav")

    try:
        for idx, ch in enumerate(chunks):
            tag = f"{mp3_path.name}[{idx + 1}/{len(chunks)}]"
            pcm = _request_gemini_tts_pcm(api_key, ch, voice, model, tag, max_retries=max_retries)
            raw_wav = mp3_path.with_suffix(f".chunk{idx}_raw.wav")
            norm_wav = mp3_path.with_suffix(f".chunk{idx}.wav")
            tmp_chunk_wavs.extend([raw_wav, norm_wav])
            with wave.open(str(raw_wav), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm)
            # Normalize each short chunk gently (LRA=11 preserves natural vocal breathing dynamics)
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", str(raw_wav),
                    "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le",
                    str(norm_wav),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )

        with wave.open(str(merged_wav), "wb") as out_wf:
            out_wf.setnchannels(1)
            out_wf.setsampwidth(2)
            out_wf.setframerate(24000)
            for idx in range(len(chunks)):
                norm_wav = mp3_path.with_suffix(f".chunk{idx}.wav")
                with wave.open(str(norm_wav), "rb") as in_wf:
                    out_wf.writeframes(in_wf.readframes(in_wf.getnframes()))
                if idx < len(chunks) - 1:
                    out_wf.writeframes(silence_bytes)

        subprocess.run(
            ["ffmpeg", "-y", "-i", str(merged_wav), "-ac", "1", "-ar", "24000", "-b:a", bitrate, str(mp3_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        return probe_mp3_duration(mp3_path)
    finally:
        for p in tmp_chunk_wavs + [merged_wav]:
            if p.exists():
                p.unlink()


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
        return round(float(out), 1)
    except Exception:
        return 0.0


def update_audio_map(
    map_js_path: pathlib.Path,
    chapter: str,
    base_path: str,
    voice: str,
    slides_meta: dict,
    map_var: str = "SE_AUDIO_MAP",
    local_base_path: str = "",
):
    existing = {}
    if map_js_path.exists():
        txt = map_js_path.read_text(encoding="utf-8")
        m = re.search(rf"Object\.assign\(window\.{re.escape(map_var)} \|\| \{{\}}, (\{{.*\}})\);", txt, re.S)
        if m:
            try:
                existing = json.loads(m.group(1))
            except Exception:
                existing = {}

    prev_slides = existing.get(str(chapter), {}).get("slides", {})
    merged_slides = dict(prev_slides)
    for sid, meta in slides_meta.items():
        merged = dict(meta)
        if "cues" not in merged and isinstance(prev_slides.get(sid), dict) and "cues" in prev_slides[sid]:
            merged["cues"] = prev_slides[sid]["cues"]
        merged_slides[sid] = merged
    ordered_slides = {k: merged_slides[k] for k in sorted(merged_slides.keys(), key=int)}

    ch_obj = {
        "basePath": base_path.rstrip("/") + "/",
    }
    if local_base_path:
        ch_obj["localBasePath"] = local_base_path.rstrip("/") + "/"
    ch_obj["voice"] = voice
    ch_obj["slides"] = ordered_slides
    existing[str(chapter)] = ch_obj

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
    ap = argparse.ArgumentParser(description="Generate per-slide zh-TW classroom MP3 audio via Gemini")
    ap.add_argument("--md", required=True, help="Path to zh-TW Marp markdown file")
    ap.add_argument("--chapter", required=True, help="Chapter number (e.g. 8)")
    ap.add_argument("--out-dir", required=True, help="Output directory for p01.mp3..pNN.mp3")
    ap.add_argument("--map-js", default="SE/Slide/html/audio_map.js", help="Path to audio_map.js")
    ap.add_argument("--course", choices=["se", "sqa"], default="se", help="Course prompt preset (default: se)")
    ap.add_argument("--map-var", default="SE_AUDIO_MAP", help="Global JS map variable (default: SE_AUDIO_MAP)")
    ap.add_argument("--base-url", default="", help="Optional remote basePath URL (e.g. GitHub Release URL)")
    ap.add_argument("--local-base", default="", help="Optional relative localBasePath (e.g. audio/ch05/)")
    ap.add_argument("--voice", default="Umbriel", help="Default Gemini prebuilt voice name (default: Umbriel)")
    ap.add_argument("--voice-map", default="", help="Per-slide voice override, e.g. '1:Orus,2:Charon,3:Iapetus'")
    ap.add_argument("--slides", default="", help="Comma-separated slide IDs to process, e.g. '1,2,3' (empty = all)")
    ap.add_argument("--tts-model", default="gemini-3.1-flash-tts-preview", help="Gemini TTS model")
    ap.add_argument("--text-model", default="gemini-3-flash-preview", help="Gemini text model for classroom script rewriting")
    ap.add_argument("--bitrate", default="96k", help="MP3 bitrate (default: 96k)")
    ap.add_argument("--concurrency", type=int, default=2, help="Parallel requests (default: 2)")
    ap.add_argument("--force", action="store_true", help="Overwrite existing MP3 and rewrite script")
    ap.add_argument("--keep-script", action="store_true", help="Keep existing scripts.json text when regenerating MP3")
    ap.add_argument("--no-subtitles", action="store_true", help="Skip forced-aligning synchronized subtitle cues")
    args = ap.parse_args()

    api_key = load_api_key()
    md_path = pathlib.Path(args.md)
    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    map_js_path = pathlib.Path(args.map_js)
    scripts_json_path = out_dir / "scripts.json"

    saved_scripts = {}
    if scripts_json_path.exists():
        try:
            saved_scripts = json.loads(scripts_json_path.read_text(encoding="utf-8"))
        except Exception:
            saved_scripts = {}

    voice_overrides = {}
    if args.voice_map.strip():
        for pair in args.voice_map.split(","):
            if ":" in pair:
                k, v = pair.split(":", 1)
                voice_overrides[k.strip()] = v.strip()

    selected_ids = None
    if args.slides.strip():
        selected_ids = {x.strip() for x in args.slides.split(",") if x.strip()}

    slides = parse_slides(md_path)
    total_slides = len(slides)
    target_slides = [s for s in slides if selected_ids is None or s["id"] in selected_ids]
    print(f"Parsed {total_slides} slides from {md_path.name}; processing {len(target_slides)} slide(s).", flush=True)

    slides_meta = {}
    tasks = []
    for s in target_slides:
        sid = s["id"]
        fname = f"p{int(sid):02d}.mp3"
        mp3_path = out_dir / fname
        voice = voice_overrides.get(sid, args.voice)
        if mp3_path.exists() and mp3_path.stat().st_size > 1000 and not args.force:
            dur = probe_mp3_duration(mp3_path)
            slides_meta[sid] = {"file": fname, "dur": dur, "title": s["title"], "voice": voice}
            print(f"  [skip] {fname} ({dur}s, {voice})", flush=True)
        else:
            tasks.append((s, fname, mp3_path, voice))

    if tasks:
        def worker(item):
            s, fname, mp3_path, voice = item
            sid = s["id"]
            if sid in saved_scripts and (args.keep_script or not args.force):
                spoken = saved_scripts[sid]
            else:
                spoken = generate_lecture_script(api_key, s, total_slides, args.text_model, args.course)
            dur = synthesize_gemini_tts(api_key, spoken, voice, args.tts_model, mp3_path, args.bitrate)
            return sid, fname, dur, s["title"], voice, spoken, mp3_path.stat().st_size

        failed_slides = []
        rel_base_tmp = os.path.relpath(out_dir, map_js_path.parent).replace("\\", "/")
        eff_base = args.base_url.strip() or rel_base_tmp
        eff_local = args.local_base.strip() or (rel_base_tmp if args.base_url.strip() else "")
        try:
            with concurrent.futures.ThreadPoolExecutor(max_workers=args.concurrency) as ex:
                fut_to_item = {ex.submit(worker, it): it for it in tasks}
                done_cnt = 0
                for fut in concurrent.futures.as_completed(fut_to_item):
                    it = fut_to_item[fut]
                    try:
                        sid, fname, dur, title, voice, spoken, sz = fut.result()
                    except Exception as exc:
                        failed_slides.append((it[0]["id"], str(exc)))
                        print(f"  [FAILED] {it[1]} -> {exc}", flush=True)
                        continue
                    done_cnt += 1
                    saved_scripts[sid] = spoken
                    slides_meta[sid] = {"file": fname, "dur": dur, "title": title, "voice": voice}
                    print(f"  [{done_cnt:>2}/{len(tasks)}] {fname} ({voice:<7}) {dur:>5.1f}s {sz/1024:>5.1f}KB | {spoken[:48]}...", flush=True)
                    if done_cnt % 3 == 0:
                        scripts_json_path.write_text(
                            json.dumps({k: saved_scripts[k] for k in sorted(saved_scripts.keys(), key=int)}, ensure_ascii=False, indent=2),
                            encoding="utf-8",
                        )
                        update_audio_map(map_js_path, args.chapter, eff_base, f"Gemini {args.voice} (zh-TW)", slides_meta, args.map_var, eff_local)
        finally:
            if saved_scripts:
                scripts_json_path.write_text(
                    json.dumps({k: saved_scripts[k] for k in sorted(saved_scripts.keys(), key=int)}, ensure_ascii=False, indent=2),
                    encoding="utf-8",
                )
            if slides_meta:
                update_audio_map(map_js_path, args.chapter, eff_base, f"Gemini {args.voice} (zh-TW)", slides_meta, args.map_var, eff_local)
        if failed_slides:
            print(f"WARNING: {len(failed_slides)} slide(s) failed: {[x[0] for x in failed_slides]}", flush=True)

    scripts_json_path.write_text(
        json.dumps({k: saved_scripts[k] for k in sorted(saved_scripts.keys(), key=int)}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    rel_base = os.path.relpath(out_dir, map_js_path.parent).replace("\\", "/")
    eff_base = args.base_url.strip() or rel_base
    eff_local = args.local_base.strip() or (rel_base if args.base_url.strip() else "")
    update_audio_map(map_js_path, args.chapter, eff_base, f"Gemini {args.voice} (zh-TW)", slides_meta, args.map_var, eff_local)
    print(f"Updated {map_js_path} & {scripts_json_path}", flush=True)

    if not args.no_subtitles and target_slides:
        align_script = pathlib.Path(__file__).resolve().parent / "align_slide_audio_subtitles.py"
        if align_script.exists():
            try:
                __import__("faster_whisper")
                existing_ids = [
                    s["id"]
                    for s in target_slides
                    if (out_dir / f"p{int(s['id']):02d}.mp3").exists()
                ]
                target_id_arg = ",".join(existing_ids)
                if target_id_arg:
                    subprocess.run(
                        [
                            sys.executable,
                            str(align_script),
                            "--audio-dir", str(out_dir),
                            "--chapter", str(args.chapter),
                            "--md", str(md_path),
                            "--map-js", str(map_js_path),
                            "--map-var", str(args.map_var),
                            "--slides", target_id_arg,
                        ],
                        check=True,
                    )
            except ImportError:
                print("  [info] faster-whisper not installed; skipping subtitle cue alignment.", flush=True)


if __name__ == "__main__":
    main()
