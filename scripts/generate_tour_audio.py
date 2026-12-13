#!/usr/bin/env python3
"""
Gemini 2.5 TTS Audio Synthesizer for Interactive Web Slide Tours.

Features:
- High-naturalness Taiwanese university lecture tone via Gemini 2.5 TTS
  (gemini-2.5-flash-preview-tts / gemini-2.5-pro-preview-tts) + natural-language stylePrompt.
- SHA-256 content-hash caching: editing one cue only regenerates that single cue.
- Automatic loudness normalization (-16 LUFS) & MP3 transcoding when ffmpeg is installed;
  gracefully falls back to crisp 24kHz WAV when ffmpeg is absent.
- Exports a manifest.json with exact audio durations for both:
    1. Web built-in Guided Interactive Tour (tour-player.js)
    2. Playwright auto-interaction MP4 recording (record_interactive_tour.py)
- Supports --sample-voices to audition multiple voices on the first cue.

Usage:
  export GEMINI_API_KEY="your-key"   # or put GEMINI_API_KEY=... in .env (gitignored)
  python3 scripts/generate_tour_audio.py Python/Slide/interactive/tours/ch03_poc_tour.json
  python3 scripts/generate_tour_audio.py Python/Slide/interactive/tours/ch03_poc_tour.json --sample-voices
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path


DEFAULT_MODEL = "gemini-3.1-flash-tts-preview"
DEFAULT_VOICE = "Umbriel"
SAMPLE_VOICES = ["Umbriel", "Charon", "Orus", "Kore"]
DEFAULT_DIRECTOR_EN = (
    "Read the following Traditional Chinese university CS lecture in a warm, calm, "
    "unhurried standard Taiwanese academic professor voice (authentic Taiwan Mandarin pronunciation, "
    "strictly accurate 2nd and 3rd tones without regional slang or Beijing er-hua), "
    "natural classroom phrasing, gentle sentence-end pauses, and clear English technical terms"
)


def load_dotenv_if_present(repo_root: Path) -> None:
    """Load KEY=VALUE lines from .env without overriding existing env vars."""
    for env_path in (repo_root / ".env", Path.cwd() / ".env"):
        if not env_path.is_file():
            continue
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


def compute_hash(model: str, voice: str, style_prompt: str, text: str) -> str:
    payload = json.dumps(
        {"model": model, "voice": voice, "style": style_prompt, "text": text},
        ensure_ascii=False,
        sort_keys=True,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


def wav_duration(wav_path: Path) -> float:
    with wave.open(str(wav_path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def ffprobe_duration(media_path: Path) -> float:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        if media_path.suffix.lower() == ".wav":
            return wav_duration(media_path)
        return 0.0
    out = subprocess.check_output(
        [
            ffprobe,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        text=True,
    ).strip()
    return float(out)


def transcode_mp3_loudnorm(wav_path: Path, mp3_path: Path) -> bool:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return False
    cmd = [
        ffmpeg,
        "-y",
        "-i",
        str(wav_path),
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-codec:a",
        "libmp3lame",
        "-b:a",
        "128k",
        str(mp3_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return True


def build_tts_contents(style_prompt: str, text: str) -> str:
    """
    Build Gemini TTS input safely so instructions are NEVER spoken aloud.
    Gemini TTS occasionally reads long Chinese instructions verbatim; using a
    concise English director prefix + quoted Chinese transcript prevents leakage.
    """
    clean_text = text.strip()
    # If caller provided an English director cue (ASCII-dominant), use it directly;
    # otherwise fall back to DEFAULT_DIRECTOR_EN so Chinese instructions never leak into speech.
    if style_prompt and sum(1 for ch in style_prompt if ord(ch) < 128) / max(1, len(style_prompt)) > 0.85:
        director = style_prompt.strip().rstrip(":")
    else:
        director = DEFAULT_DIRECTOR_EN
    return f'{director}:\n"{clean_text}"'


def synthesize_gemini_wav(
    client,
    model: str,
    voice: str,
    style_prompt: str,
    text: str,
    out_wav: Path,
    max_retries: int = 4,
) -> float:
    from google.genai import types

    contents = build_tts_contents(style_prompt, text)
    config = types.GenerateContentConfig(
        response_modalities=["AUDIO"],
        speech_config=types.SpeechConfig(
            voice_config=types.VoiceConfig(
                prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice)
            )
        ),
    )

    last_err: Exception | None = None
    for attempt in range(1, max_retries + 1):
        try:
            resp = client.models.generate_content(
                model=model,
                contents=contents,
                config=config,
            )
            pcm_bytes = None
            for cand in resp.candidates or []:
                for part in (cand.content.parts if cand.content else []):
                    if getattr(part, "inline_data", None) and part.inline_data.data:
                        pcm_bytes = part.inline_data.data
                        break
                if pcm_bytes:
                    break
            if not pcm_bytes:
                raise RuntimeError("Gemini TTS response contained no inline audio data.")

            out_wav.parent.mkdir(parents=True, exist_ok=True)
            with wave.open(str(out_wav), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm_bytes)
            dur = wav_duration(out_wav)
            # Tight sanity guard: catches both runaway silence AND prompt-leakage (>0.275 s/char)
            max_expected = max(18.0, len(text) * 0.275 + 5.0)
            if dur > max_expected or dur < 1.0:
                out_wav.unlink(missing_ok=True)
                raise RuntimeError(
                    f"Abnormal TTS duration {dur:.2f}s for {len(text)} chars "
                    f"(expected 1.0s..{max_expected:.1f}s; possible prompt leak); retrying"
                )
            return dur
        except Exception as exc:
            last_err = exc
            wait_s = min(30.0, 2.5 * (2 ** (attempt - 1)))
            print(f"  [retry {attempt}/{max_retries}] {exc} -> sleeping {wait_s:.1f}s", file=sys.stderr)
            time.sleep(wait_s)

    raise RuntimeError(f"Failed to synthesize audio after {max_retries} attempts: {last_err}") from last_err


def format_srt_ts(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(cues: list[dict], manifest_cues: dict[str, dict], out_srt: Path, gap: float = 0.6) -> None:
    lines: list[str] = []
    t = 0.0
    for idx, cue in enumerate(cues, start=1):
        meta = manifest_cues.get(cue["id"], {})
        dur = float(meta.get("duration") or cue.get("estimatedDuration") or 6.0)
        lines.append(str(idx))
        lines.append(f"{format_srt_ts(t)} --> {format_srt_ts(t + dur)}")
        lines.append(cue["text"].strip())
        lines.append("")
        t += dur + gap
    out_srt.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Synthesize Gemini 2.5 TTS audio for an interactive slide tour.")
    parser.add_argument("tour_json", type=Path, help="Path to tour choreography JSON")
    parser.add_argument("--model", default=None, help=f"Override Gemini TTS model (default from JSON or {DEFAULT_MODEL})")
    parser.add_argument("--voice", default=None, help=f"Override Gemini prebuilt voice (default from JSON or {DEFAULT_VOICE})")
    parser.add_argument("--force", action="store_true", help="Ignore cache and regenerate all selected cues")
    parser.add_argument("--slides", default="", help="Only synthesize cues for these slide numbers (e.g. '1-6' or '1,4,5'); keeps existing manifest entries for other slides")
    parser.add_argument("--wav-only", action="store_true", help="Keep WAV output even if ffmpeg is available")
    parser.add_argument("--sample-voices", action="store_true", help="Audition multiple voices on the first cue only")
    parser.add_argument("--voices", default=",".join(SAMPLE_VOICES), help="Comma-separated voices for --sample-voices")
    parser.add_argument("--delay", type=float, default=1.2, help="Polite delay (seconds) between API calls")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    load_dotenv_if_present(repo_root)

    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        print(
            "ERROR: Missing GEMINI_API_KEY.\n"
            "Set it in your shell or add `GEMINI_API_KEY=...` to `/Users/nickhsueh/nbTeach/.env` (gitignored).",
            file=sys.stderr,
        )
        return 2

    tour_path = args.tour_json.resolve()
    tour = json.loads(tour_path.read_text(encoding="utf-8"))
    tour_id = tour["tourId"]
    tts_cfg = tour.get("tts", {})
    model = args.model or tts_cfg.get("model") or DEFAULT_MODEL
    voice = args.voice or tts_cfg.get("voice") or DEFAULT_VOICE
    style_prompt = tts_cfg.get("stylePrompt", "")
    cues = tour.get("cues", [])

    from google import genai
    client = genai.Client(api_key=api_key)

    tours_dir = tour_path.parent
    deck_dir = tours_dir.parent
    audio_dir = tours_dir / "audio" / tour_id
    audio_dir.mkdir(parents=True, exist_ok=True)

    has_ffmpeg = (not args.wav_only) and (shutil.which("ffmpeg") is not None)

    if args.sample_voices:
        first_cue = cues[0]
        sample_dir = audio_dir / "_voice_samples"
        sample_dir.mkdir(parents=True, exist_ok=True)
        voices = [v.strip() for v in args.voices.split(",") if v.strip()]
        print(f"Auditioning {len(voices)} voices with {model} on cue `{first_cue['id']}`...")
        for v in voices:
            out_wav = sample_dir / f"{first_cue['id']}_{v}.wav"
            dur = synthesize_gemini_wav(client, model, v, style_prompt, first_cue["text"], out_wav)
            final_file = out_wav
            if has_ffmpeg:
                out_mp3 = out_wav.with_suffix(".mp3")
                if transcode_mp3_loudnorm(out_wav, out_mp3):
                    out_wav.unlink(missing_ok=True)
                    final_file = out_mp3
            print(f"  [OK] voice={v:<8s} duration={dur:.2f}s -> {final_file}")
            time.sleep(args.delay)
        return 0

    manifest_path = audio_dir / "manifest.json"
    existing_manifest = {}
    if manifest_path.is_file():
        try:
            existing_manifest = json.loads(manifest_path.read_text(encoding="utf-8")).get("cues", {})
        except Exception:
            existing_manifest = {}

    selected_slides: set[int] | None = None
    if args.slides.strip():
        selected_slides = set()
        for tok in args.slides.split(","):
            tok = tok.strip()
            if not tok:
                continue
            if "-" in tok:
                a, b = tok.split("-", 1)
                selected_slides.update(range(int(a), int(b) + 1))
            else:
                selected_slides.add(int(tok))

    manifest_cues: dict[str, dict] = {}
    generated = 0
    cached = 0

    print(f"Tour: {tour_id} ({len(cues)} cues) | model={model} | voice={voice} | ffmpeg={has_ffmpeg}")
    for i, cue in enumerate(cues, start=1):
        cid = cue["id"]
        slide_no = int(cue.get("slide") or 0)
        text = cue["text"].strip()
        cue_model = cue.get("model") or model
        cue_voice = cue.get("voice") or voice
        cue_style = cue.get("stylePrompt") or style_prompt
        h = compute_hash(cue_model, cue_voice, cue_style, text)
        prev = existing_manifest.get(cid)

        if selected_slides is not None and slide_no not in selected_slides:
            if prev:
                manifest_cues[cid] = prev
                cached += 1
            continue

        if not args.force and prev and prev.get("hash") == h:
            prev_file = (deck_dir / prev["audio"]).resolve()
            if prev_file.is_file():
                manifest_cues[cid] = prev
                cached += 1
                print(f"  [{i:02d}/{len(cues):02d}] CACHED  {cid} ({prev['duration']:.2f}s)")
                continue

        out_wav = audio_dir / f"{cid}.wav"
        print(f"  [{i:02d}/{len(cues):02d}] SYNTH   {cid} ({cue_model}, {cue_voice}) ...", flush=True)
        dur = synthesize_gemini_wav(client, cue_model, cue_voice, cue_style, text, out_wav)
        final_file = out_wav
        if has_ffmpeg:
            out_mp3 = audio_dir / f"{cid}.mp3"
            if transcode_mp3_loudnorm(out_wav, out_mp3):
                out_wav.unlink(missing_ok=True)
                final_file = out_mp3
                dur = ffprobe_duration(out_mp3) or dur

        rel_audio = final_file.relative_to(deck_dir).as_posix()
        manifest_cues[cid] = {
            "audio": rel_audio,
            "duration": round(dur, 3),
            "model": cue_model,
            "voice": cue_voice,
            "hash": h,
        }
        generated += 1
        print(f"            -> {rel_audio} ({dur:.2f}s)")
        if i < len(cues):
            time.sleep(args.delay)

    manifest_obj = {
        "tourId": tour_id,
        "model": model,
        "voice": voice,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "cues": manifest_cues,
    }
    manifest_path.write_text(json.dumps(manifest_obj, ensure_ascii=False, indent=2), encoding="utf-8")

    # Also write JS wrappers so opening HTML directly via file:// works without CORS
    manifest_js_path = audio_dir / "manifest.js"
    manifest_js_path.write_text(
        "window.TOUR_AUDIO_MANIFESTS = window.TOUR_AUDIO_MANIFESTS || {};\n"
        f"window.TOUR_AUDIO_MANIFESTS[{json.dumps(tour_id)}] = "
        f"{json.dumps(manifest_obj, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )
    tour_js_path = tour_path.with_suffix(".js")
    tour_js_path.write_text(
        "window.EMBEDDED_TOURS = window.EMBEDDED_TOURS || {};\n"
        f"window.EMBEDDED_TOURS[{json.dumps(tour_id)}] = "
        f"{json.dumps(tour, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )

    srt_path = audio_dir / f"{tour_id}.srt"
    write_srt(cues, manifest_cues, srt_path)

    total_sec = sum(c["duration"] for c in manifest_cues.values())
    print(f"\nDone! Generated={generated}, Cached={cached}, Total audio={total_sec:.1f}s")
    print(f"Manifest: {manifest_path}")
    print(f"Subtitles: {srt_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
