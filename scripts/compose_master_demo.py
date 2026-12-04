#!/usr/bin/env python3
"""
Compose the ResumeIQ Premium Documentary Demo Video (1920x1080, 30fps, H.264/AAC).
Features:
  - Documentary editorial opening & closing slates (Warm Ivory + Dark Graphite + Vermilion)
  - Dynamic timeline driven directly by mastered narration durations (zero clipped speech)
  - Consistent color grading & crisp resampling across all live 1080p app recordings
  - Multi-chord warm ambient underscore (Cm9 -> Abmaj7 -> Ebmaj7 -> Bb6) with automatic
    sidechain ducking + EBU R128 loudness normalization (-16.0 LUFS, <= -1.5 dBTP)
  - Readable, high-contrast ASS documentary captions + transient chapter badges
  - Supports `--sample-30s` (builds verified 30.00s sample before full encode),
    `--stage normalize` (normalizes slates + scenes), and `--stage master` (stitches & encodes).
"""

import argparse
import json
import math
import os
import re
import struct
import subprocess
import wave
from PIL import Image, ImageDraw, ImageFont

WORK_DIR = "/tmp/video_upgrade/build"
CLIPS_DIR = ".playwright-cli/video_audit/clips"
AUDIO_MANIFEST = "/tmp/demo_audio/manifest.json"
OUT_MP4 = "/tmp/video_upgrade/final_enhanced_candidate.mp4"
SAMPLE_MP4 = "/tmp/video_upgrade/sample_30s.mp4"
TIMELINE_JSON = "/tmp/video_upgrade/timeline_plan.json"

XFADE_DUR = 0.50
OPENING_DUR = 5.50
CLOSING_DUR = 7.00
FPS = 30
WIDTH = 1920
HEIGHT = 1080

COLOR_GRADE_VF = (
    f"scale={WIDTH}:{HEIGHT}:flags=lanczos,"
    f"fps={FPS},"
    "eq=contrast=1.03:saturation=1.05:gamma=0.985,"
    "unsharp=5:5:0.35:5:5:0.0,"
    "format=yuv420p"
)


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True)


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ]
    ).decode().strip()
    return float(out)


def find_font(bold: bool = False, mono: bool = False, serif: bool = False) -> str:
    if serif:
        candidates = [
            "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        ]
        fallback = "Liberation Serif:bold" if bold else "Liberation Serif"
    elif mono:
        candidates = [
            "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Medium.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        ]
        fallback = "JetBrains Mono"
    elif bold:
        candidates = [
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]
        fallback = "Liberation Sans:bold"
    else:
        candidates = [
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ]
        fallback = "Liberation Sans"

    for p in candidates:
        if os.path.exists(p):
            return p
    return subprocess.check_output(["fc-match", "-f", "%{file}", fallback]).decode().strip()


def make_slate_video(kind: str, duration: float, out_mp4: str) -> None:
    """Create a rich, high-contrast documentary editorial slate at 1920x1080 30fps."""
    os.makedirs(WORK_DIR, exist_ok=True)
    base_png = os.path.join(WORK_DIR, f"{kind}_base.png")

    # Warm Ivory outer matte framing a deep editorial Graphite hero stage
    img = Image.new("RGB", (WIDTH, HEIGHT), (244, 242, 236))
    draw = ImageDraw.Draw(img)

    # Outer ivory frame subtle border lines
    draw.rectangle([48, 44, WIDTH - 48, HEIGHT - 44], outline=(218, 214, 205), width=2)

    # Hero Dark Graphite Stage
    px0, py0, px1, py1 = 96, 86, WIDTH - 96, HEIGHT - 86
    draw.rectangle([px0, py0, px1, py1], fill=(32, 33, 30))

    # Subtle architectural vertical/horizontal grid hairlines inside stage
    for gx in range(px0 + 360, px1, 360):
        draw.line([(gx, py0), (gx, py1)], fill=(42, 43, 39), width=1)
    for gy in range(py0 + 220, py1, 220):
        draw.line([(px0, gy), (px1, gy)], fill=(42, 43, 39), width=1)

    # Vermilion top accent rule
    draw.rectangle([px0, py0, px1, py0 + 8], fill=(228, 91, 66))

    f_eyebrow = ImageFont.truetype(find_font(mono=True), 24)
    f_title = ImageFont.truetype(find_font(serif=True, bold=True), 108 if kind == "opening" else 72)
    f_sub = ImageFont.truetype(find_font(bold=False), 38 if kind == "opening" else 30)
    f_meta = ImageFont.truetype(find_font(mono=True), 23)
    f_small = ImageFont.truetype(find_font(bold=False), 26)
    f_pill = ImageFont.truetype(find_font(mono=True), 20)

    if kind == "opening":
        # Top status dot (Muted Sage #A7B49A) + Eyebrow
        draw.ellipse([172, 168, 186, 182], fill=(167, 180, 154))
        draw.text((202, 162), "SKILLORBIT AI CAPSTONE  ·  PROJECT DEMONSTRATION", font=f_eyebrow, fill=(184, 185, 178))
        draw.line([(172, 220), (430, 220)], fill=(228, 91, 66), width=4)

        draw.text((172, 276), "ResumeIQ", font=f_title, fill=(247, 246, 242))
        draw.text((172, 424), "Smart Resume Analyzer with AI-Based Feedback", font=f_sub, fill=(220, 218, 210))

        # 4 disciplined architectural capability tags (flat rectangular badges)
        tags = [
            "SAFE PDF & DOCX EXTRACTION",
            "100-POINT STUDENT RUBRIC",
            "73-SKILL ATS CHECKER",
            "VECTOR PDF BUILDER",
        ]
        tx = 172
        ty = 520
        for tag in tags:
            tw = int(draw.textlength(tag, font=f_pill))
            draw.rectangle([tx, ty, tx + tw + 30, ty + 42], fill=(44, 45, 41), outline=(74, 75, 69), width=1)
            draw.text((tx + 15, ty + 10), tag, font=f_pill, fill=(236, 234, 228))
            tx += tw + 46

        draw.line([(172, 725), (WIDTH - 172, 725)], fill=(58, 59, 54), width=2)
        draw.text((172, 766), "PRESENTED BY  MOHAMMED KHALEEL UR RAHMAN  ·  ROLL NO. 160925748042", font=f_meta, fill=(247, 246, 242))
        draw.text(
            (172, 814),
            "Lords Institute of Engineering & Technology  ·  B.E. CSE (AI & ML)  ·  2026",
            font=f_small,
            fill=(167, 180, 154),
        )
    else:
        draw.ellipse([172, 162, 186, 176], fill=(167, 180, 154))
        draw.text((202, 156), "SKILLORBIT AI CAPSTONE  ·  VERIFIED COMPLETE", font=f_eyebrow, fill=(184, 185, 178))
        draw.line([(172, 210), (430, 210)], fill=(228, 91, 66), width=4)
        draw.text((172, 252), "ResumeIQ — Verified Production Summary", font=f_title, fill=(247, 246, 242))

        bullets = [
            "Module 1  ·  Safe PyMuPDF & python-docx Extraction with Zero Binary Retention",
            "Module 2  ·  Deterministic 100-Point Student-Fair Quality & Structure Scoring",
            "Module 3  ·  Boundary-Safe ATS Keyword & Skill Proof Audit Across 73 Taxonomies",
            "Module 4  ·  Evidence-Backed Smart Feedback & Grounded Knowledge Base Assistant",
            "Module 5  ·  Analysis History Dashboard, Builder Templates & ReportLab Vector PDF",
        ]
        y = 382
        for b in bullets:
            draw.rectangle([172, y + 10, 184, y + 22], fill=(228, 91, 66))
            draw.text((208, y), b, font=f_small, fill=(238, 236, 230))
            y += 58

        draw.line([(172, 718), (WIDTH - 172, 718)], fill=(58, 59, 54), width=2)
        draw.text((172, 756), "REPOSITORY: github.com/KhaleelxRahman/ResumeIQ", font=f_meta, fill=(247, 246, 242))
        draw.text(
            (172, 804),
            "Mohammed Khaleel Ur Rahman (160925748042)  ·  React 18  ·  Flask 3  ·  SQLAlchemy 2  ·  spaCy & NLTK",
            font=f_small,
            fill=(167, 180, 154),
        )

    img.save(base_png)

    # Create exact 1576x4 vermilion bar and left cover mask (0..172) so progress sweeps cleanly inside [172..1748]
    bar_png = os.path.join(WORK_DIR, f"{kind}_bar.png")
    mask_png = os.path.join(WORK_DIR, f"{kind}_mask.png")
    Image.new("RGB", (1576, 4), (228, 91, 66)).save(bar_png)
    img.crop((0, 890, 172, 906)).save(mask_png)

    n_frames = int(round(duration * FPS))
    fade_in = 0.70
    fade_out = 0.80 if kind == "closing" else 0.0
    fade_tail = f",fade=t=out:st={duration - fade_out:.3f}:d={fade_out}" if fade_out > 0 else ""
    fc = (
        f"[0:v][1:v]overlay=x='172-1576+1576*min(1,t/{duration:.3f})':y=896:shortest=1[vbar];"
        f"[vbar][2:v]overlay=x=0:y=890:shortest=1,"
        f"scale={WIDTH}:{HEIGHT},format=yuv420p,"
        f"fade=t=in:st=0:d={fade_in}{fade_tail}[vout]"
    )
    run([
        "ffmpeg", "-y", "-v", "error",
        "-loop", "1", "-framerate", str(FPS), "-i", base_png,
        "-loop", "1", "-framerate", str(FPS), "-i", bar_png,
        "-loop", "1", "-framerate", str(FPS), "-i", mask_png,
        "-filter_complex", fc,
        "-map", "[vout]",
        "-frames:v", str(n_frames),
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", "-r", str(FPS),
        out_mp4,
    ])


def normalize_scene_clip(scene_id: str, target_dur: float, out_mp4: str) -> dict:
    """Convert raw WebM capture(s) into exact-duration color-graded 1920x1080 30fps CFR H.264 clip."""
    if scene_id == "01":
        p_a = os.path.join(CLIPS_DIR, "scene_01a.webm")
        p_b = os.path.join(CLIPS_DIR, "scene_01b.webm")
        dur_a = ffprobe_duration(p_a)
        dur_b = ffprobe_duration(p_b)
        xf_ab = 0.45
        total_raw = dur_a + dur_b
        seg_a_dur = round((target_dur + xf_ab) * (dur_a / total_raw), 3)
        seg_b_dur = round(target_dur + xf_ab - seg_a_dur, 3)

        tmp_a = os.path.join(WORK_DIR, "norm_01a.mp4")
        tmp_b = os.path.join(WORK_DIR, "norm_01b.mp4")
        ratio_a = seg_a_dur / dur_a
        ratio_b = seg_b_dur / dur_b
        run([
            "ffmpeg", "-y", "-v", "error",
            "-i", p_a,
            "-vf", f"setpts={ratio_a:.6f}*PTS,{COLOR_GRADE_VF}",
            "-t", f"{seg_a_dur:.3f}",
            "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-r", str(FPS),
            tmp_a,
        ])
        run([
            "ffmpeg", "-y", "-v", "error",
            "-i", p_b,
            "-vf", f"setpts={ratio_b:.6f}*PTS,{COLOR_GRADE_VF}",
            "-t", f"{seg_b_dur:.3f}",
            "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-r", str(FPS),
            tmp_b,
        ])
        run([
            "ffmpeg", "-y", "-v", "error",
            "-i", tmp_a, "-i", tmp_b,
            "-filter_complex",
            f"[0:v][1:v]xfade=transition=fade:duration={xf_ab:.2f}:offset={seg_a_dur - xf_ab:.3f},fps={FPS},format=yuv420p[v]",
            "-map", "[v]", "-t", f"{target_dur:.3f}",
            "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-r", str(FPS),
            out_mp4,
        ])
        return {
            "source": f"{p_a}+{p_b}",
            "raw_dur": round(total_raw, 3),
            "target_dur": target_dur,
            "speed": round(total_raw / target_dur, 3),
        }

    raw_path = os.path.join(CLIPS_DIR, f"scene_{scene_id}.webm")
    raw_dur = ffprobe_duration(raw_path)
    ratio = target_dur / raw_dur
    vf = f"setpts={ratio:.6f}*PTS,{COLOR_GRADE_VF}"
    run([
        "ffmpeg", "-y", "-v", "error",
        "-i", raw_path,
        "-vf", vf,
        "-t", f"{target_dur:.3f}",
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-r", str(FPS),
        out_mp4,
    ])
    return {
        "source": raw_path,
        "raw_dur": round(raw_dur, 3),
        "target_dur": target_dur,
        "speed": round(raw_dur / target_dur, 3),
    }


def generate_ambient_underscore(duration: float, wav_path: str) -> None:
    """
    Synthesize a warm, restrained documentary ambient progression
    (Cm9 -> Abmaj7 -> Ebmaj7 -> Bb6, 16-second cycle) at 48kHz stereo.
    Designed to sit cleanly behind narration and bloom subtly between chapters.
    """
    sr = 48000
    n_samples = int(round(duration * sr))
    cycle_len = 16.0
    chord_len = 4.0
    # Warm low-mid & mellow upper voicings (Hz)
    chords = [
        [(65.41, 0.24), (130.81, 0.20), (196.00, 0.14), (233.08, 0.11), (293.66, 0.08), (311.13, 0.07)],  # Cm9
        [(51.91, 0.24), (103.83, 0.20), (155.56, 0.14), (196.00, 0.11), (246.94, 0.08), (311.13, 0.07)],  # Abmaj7
        [(77.78, 0.23), (155.56, 0.20), (196.00, 0.14), (233.08, 0.11), (293.66, 0.09), (392.00, 0.06)],  # Ebmaj7
        [(58.27, 0.23), (116.54, 0.20), (174.61, 0.14), (233.08, 0.11), (293.66, 0.08), (349.23, 0.06)],  # Bb6
    ]
    master_gain = 0.068  # Gentle music bed (~ -26 dBFS pre-duck)
    two_pi = 2.0 * math.pi

    with wave.open(wav_path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)

        chunk_size = 48000
        for start in range(0, n_samples, chunk_size):
            end = min(n_samples, start + chunk_size)
            buf = bytearray()
            for i in range(start, end):
                t = i / sr
                cyc_t = t % cycle_len
                c_idx = int(cyc_t // chord_len)
                local_t = cyc_t - c_idx * chord_len
                next_idx = (c_idx + 1) % len(chords)

                # Smooth 0.9s crossfade into the next chord at end of each 4s bar
                fade_w = 0.0
                if local_t > chord_len - 0.90:
                    x = (local_t - (chord_len - 0.90)) / 0.90
                    fade_w = 0.5 - 0.5 * math.cos(math.pi * x)

                # Gentle breath envelope across bar
                breath_l = 0.80 + 0.20 * math.sin(two_pi * 0.125 * t)
                breath_r = 0.80 + 0.20 * math.sin(two_pi * 0.125 * t + 0.90)

                env = 1.0
                if t < 2.2:
                    env = t / 2.2
                elif t > duration - 3.2:
                    env = max(0.0, (duration - t) / 3.2)

                s_l = 0.0
                s_r = 0.0
                for n_voice, ((f1, a1), (f2, a2)) in enumerate(zip(chords[c_idx], chords[next_idx])):
                    p1 = two_pi * f1 * t
                    p2 = two_pi * f2 * t
                    # Fundamental + gentle 2nd harmonic warmth
                    v1_l = math.sin(p1) + 0.22 * math.sin(2.0 * p1)
                    v1_r = math.sin(p1 * 1.0014 + 0.35 * n_voice) + 0.22 * math.sin(2.0 * p1 * 1.0014)
                    v2_l = math.sin(p2) + 0.22 * math.sin(2.0 * p2)
                    v2_r = math.sin(p2 * 1.0014 + 0.35 * n_voice) + 0.22 * math.sin(2.0 * p2 * 1.0014)

                    s_l += (1.0 - fade_w) * a1 * v1_l + fade_w * a2 * v2_l
                    s_r += (1.0 - fade_w) * a1 * v1_r + fade_w * a2 * v2_r

                val_l = max(-32767, min(32767, int(s_l * breath_l * env * master_gain * 32767)))
                val_r = max(-32767, min(32767, int(s_r * breath_r * env * master_gain * 32767)))
                buf.extend(struct.pack("<hh", val_l, val_r))
            wf.writeframes(bytes(buf))


def split_caption_chunks(text: str, total_dur: float) -> list[tuple[float, float, str]]:
    """Split narration text into crisp <=2-line subtitle chunks proportional to character cadence."""
    raw_sentences = [s.strip() for s in re.split(r"(?<=[.!?—])\s+", text.strip()) if s.strip()]
    chunks: list[str] = []
    for sent in raw_sentences:
        words = sent.split()
        if len(words) <= 13:
            chunks.append(sent)
        else:
            n_parts = max(2, math.ceil(len(words) / 12))
            per = math.ceil(len(words) / n_parts)
            for k in range(0, len(words), per):
                chunks.append(" ".join(words[k : k + per]))

    total_chars = max(1, sum(len(c) for c in chunks))
    timed: list[tuple[float, float, str]] = []
    cursor = 0.0
    for c in chunks:
        dur = total_dur * (len(c) / total_chars)
        words = c.split()
        line1, line2 = [], []
        for w in words:
            if len(" ".join(line1 + [w])) <= 54 and not line2:
                line1.append(w)
            else:
                line2.append(w)
        formatted = " ".join(line1) + ("\\N" + " ".join(line2) if line2 else "")
        timed.append((cursor, cursor + dur, formatted))
        cursor += dur
    return timed


def ass_time(sec: float) -> str:
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60.0
    return f"{h}:{m:02d}:{s:05.2f}"


def write_ass_subtitles(timeline: list[dict], ass_path: str, total_scenes: int = 17) -> None:
    """Write readable documentary ASS captions + transient chapter badges."""
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Liberation Sans,34,&H00F7F6F2,&H000000FF,&H181D1E1B,&HD81D1E1B,0,0,0,0,100,100,0.3,0,3,14,0,2,120,120,34,1
Style: Chapter,JetBrains Mono,22,&H00F7F6F2,&H000000FF,&H1020211E,&HE020211E,1,0,0,0,100,100,0.6,0,3,12,0,1,48,48,128,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for item in timeline:
        ch_start = item["start"] + 0.35
        ch_end = min(item["end"] - 0.35, ch_start + 4.30)
        ch_label = f"SCENE {item['id']} / {total_scenes:02d}  ·  {item['title'].upper()}"
        lines.append(
            f"Dialogue: 1,{ass_time(ch_start)},{ass_time(ch_end)},Chapter,,0,0,0,,{{\\fad(250,350)}}{ch_label}\n"
        )
        for c_s, c_e, c_txt in split_caption_chunks(item["text"], item["speech_dur"]):
            s_abs = item["speech_start"] + c_s
            e_abs = item["speech_start"] + c_e
            lines.append(
                f"Dialogue: 0,{ass_time(s_abs)},{ass_time(e_abs)},Caption,,0,0,0,,{c_txt}\n"
            )

    with open(ass_path, "w", encoding="utf-8") as f:
        f.writelines(lines)


def build_30s_sample() -> None:
    """
    Build a complete 30.00s premium documentary sample (/tmp/video_upgrade/sample_30s.mp4)
    from the new Opening Slate + live Scene 01a capture + mastered Step 1 narration +
    multi-chord ducked underscore + ASS captions for inspection BEFORE full rendering.
    """
    os.makedirs(WORK_DIR, exist_ok=True)
    with open(AUDIO_MANIFEST, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    step1 = next(s for s in manifest["steps"] if s["id"] == 1)

    p_01a = os.path.join(CLIPS_DIR, "scene_01a.webm")
    if not os.path.exists(p_01a):
        raise FileNotFoundError(f"Missing live capture: {p_01a}")

    sample_total = 30.00
    open_d = 4.80
    xf = 0.50
    live_d = sample_total - open_d + xf  # 25.70s so 4.80 + 25.70 - 0.50 = 30.00s

    open_mp4 = os.path.join(WORK_DIR, "sample_opening.mp4")
    live_mp4 = os.path.join(WORK_DIR, "sample_live_01a.mp4")
    stitched_mp4 = os.path.join(WORK_DIR, "sample_stitched.mp4")

    print("1/4 Rendering enhanced documentary Opening Slate (4.80s)...")
    make_slate_video("opening", open_d, open_mp4)

    raw_01a_dur = ffprobe_duration(p_01a)
    ratio_01a = live_d / raw_01a_dur
    print(f"2/4 Normalizing & color-grading live scene_01a ({raw_01a_dur:.2f}s -> {live_d:.2f}s)...")
    run([
        "ffmpeg", "-y", "-v", "error",
        "-i", p_01a,
        "-vf", f"setpts={ratio_01a:.6f}*PTS,{COLOR_GRADE_VF}",
        "-t", f"{live_d:.3f}",
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-r", str(FPS),
        live_mp4,
    ])

    run([
        "ffmpeg", "-y", "-v", "error",
        "-i", open_mp4, "-i", live_mp4,
        "-filter_complex",
        f"[0:v][1:v]xfade=transition=fade:duration={xf:.2f}:offset={open_d - xf:.3f},"
        f"fade=t=out:st={sample_total - 0.70:.3f}:d=0.70,fps={FPS},format=yuv420p[v]",
        "-map", "[v]", "-t", f"{sample_total:.3f}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-r", str(FPS),
        stitched_mp4,
    ])

    # Cut Step 1 narration cleanly at its natural sentence pause (24.85s) starting at t=4.65s -> finishes t=29.50s
    speech_start = 4.65
    speech_dur = 24.85
    narration_wav = os.path.join(WORK_DIR, "sample_narration.wav")
    ambient_wav = os.path.join(WORK_DIR, "sample_ambient.wav")
    audio_m4a = os.path.join(WORK_DIR, "sample_audio.m4a")

    print("3/4 Mastering 30s sample audio (PrabhatNeural + Cm9->Bb6 underscore + sidechain ducking)...")
    delay_ms = int(round(speech_start * 1000))
    run([
        "ffmpeg", "-y", "-v", "error",
        "-i", step1["file"],
        "-af",
        f"atrim=0:{speech_dur:.3f},afade=t=out:st={speech_dur - 0.25:.3f}:d=0.25,"
        f"aresample=48000,aformat=channel_layouts=stereo,adelay={delay_ms}|{delay_ms},"
        f"apad=whole_dur={sample_total:.3f}",
        "-t", f"{sample_total:.3f}", "-ar", "48000", "-ac", "2",
        narration_wav,
    ])
    generate_ambient_underscore(sample_total, ambient_wav)
    run([
        "ffmpeg", "-y", "-v", "error",
        "-i", narration_wav, "-i", ambient_wav,
        "-filter_complex",
        "[0:a]asplit=2[voice][sc];"
        "[1:a][sc]sidechaincompress=threshold=0.012:ratio=5.5:attack=60:release=480[ducked];"
        "[voice][ducked]amix=inputs=2:duration=first:weights=1.0 0.85:normalize=0,"
        "loudnorm=I=-16:TP=-1.5:LRA=9,alimiter=limit=-1.5dB[aout]",
        "-map", "[aout]",
        "-t", f"{sample_total:.3f}",
        "-c:a", "aac", "-profile:a", "aac_low", "-ar", "48000", "-ac", "2", "-b:a", "192k",
        audio_m4a,
    ])

    # Captions synced strictly to the first three sentences spoken in 0..24.85s of step_01_master.wav
    sample_caption_text = (
        "Hello, I am Mohammed Khaleel Ur Rahman, Roll Number 160925748042, from Lords Institute of "
        "Engineering and Technology, Department of Computer Science and Engineering (AI & ML). "
        "Today I am presenting ResumeIQ — Smart Resume Analyzer with AI-Based Feedback, built for the SkillOrbit AI Capstone."
    )
    ass_path = os.path.join(WORK_DIR, "sample_captions.ass")
    write_ass_subtitles([
        {
            "id": "01",
            "title": step1["title"],
            "start": open_d - xf,
            "end": sample_total,
            "speech_start": speech_start,
            "speech_dur": speech_dur,
            "text": sample_caption_text,
        }
    ], ass_path)

    print(f"4/4 Encoding verified 30.00s sample -> {SAMPLE_MP4} ...")
    ass_escaped = ass_path.replace("\\", "\\\\").replace(":", "\\:")
    run([
        "ffmpeg", "-y", "-v", "error",
        "-i", stitched_mp4, "-i", audio_m4a,
        "-vf", f"ass='{ass_escaped}',format=yuv420p",
        "-map", "0:v:0", "-map", "1:a:0",
        "-t", f"{sample_total:.3f}",
        "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
        "-preset", "medium", "-crf", "19", "-maxrate", "10M", "-bufsize", "20M",
        "-g", "60", "-keyint_min", "30", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "copy",
        "-movflags", "+faststart",
        SAMPLE_MP4,
    ])
    print(f"SAMPLE READY: {SAMPLE_MP4} ({os.path.getsize(SAMPLE_MP4)} bytes)")


def compute_dynamic_timeline(manifest: dict) -> tuple[list[tuple[str, float]], dict, float]:
    steps_by_id = {f"{s['id']:02d}": s for s in manifest["steps"]}
    scene_targets: list[tuple[str, float]] = []
    for i in range(1, 18):
        sid = f"{i:02d}"
        step = steps_by_id[sid]
        # Allow 0.90s pre-roll (0.50s fade + 0.40s settle) + full mastered voice + 1.40s tail
        dur = round(max(14.0, step["duration"] + 2.30), 2)
        scene_targets.append((sid, dur))
    seg_durs = [OPENING_DUR] + [d for _, d in scene_targets] + [CLOSING_DUR]
    total_dur = round(sum(seg_durs) - (len(seg_durs) - 1) * XFADE_DUR, 2)
    return scene_targets, steps_by_id, total_dur


def build_timeline(scene_targets: list[tuple[str, float]], steps_by_id: dict, clip_stats: dict, norm_files: list[str]) -> tuple[list[dict], list[float], float]:
    seg_durs = [round(ffprobe_duration(nf), 3) for nf in norm_files]
    total_dur = round(sum(seg_durs) - (len(seg_durs) - 1) * XFADE_DUR, 3)
    timeline = []
    for idx, (sid, _) in enumerate(scene_targets):
        k = idx + 1
        start_t = sum(seg_durs[:k]) - k * XFADE_DUR
        tdur = seg_durs[k]
        end_t = start_t + tdur
        step = steps_by_id[sid]
        speech_start = start_t + 0.90
        timeline.append({
            "id": sid,
            "title": step["title"],
            "start": round(start_t, 3),
            "end": round(end_t, 3),
            "duration": round(tdur, 3),
            "speech_start": round(speech_start, 3),
            "speech_dur": round(step["duration"], 3),
            "speech_end": round(speech_start + step["duration"], 3),
            "audio_file": step["file"],
            "text": step["text"],
            "capture": clip_stats.get(sid, {}),
        })
    return timeline, seg_durs, total_dur


def main() -> None:
    parser = argparse.ArgumentParser(description="Compose ResumeIQ premium documentary demo MP4.")
    parser.add_argument("--sample-30s", action="store_true", help="Build 30.00s sample video for visual/audio verification.")
    parser.add_argument(
        "--stage",
        choices=["all", "normalize", "stitch", "audio", "encode", "master"],
        default="all",
        help="Run a specific composition stage or all stages.",
    )
    args = parser.parse_args()

    if args.sample_30s:
        build_30s_sample()
        return

    os.makedirs(WORK_DIR, exist_ok=True)
    with open(AUDIO_MANIFEST, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    scene_targets, steps_by_id, est_total_dur = compute_dynamic_timeline(manifest)
    print(f"Estimated Documentary Master Target Duration: {est_total_dur:.2f}s ({est_total_dur/60:.2f} mins)")

    opening_mp4 = os.path.join(WORK_DIR, "00_opening.mp4")
    closing_mp4 = os.path.join(WORK_DIR, "18_closing.mp4")

    clip_stats_path = os.path.join(WORK_DIR, "clip_stats.json")
    clip_stats = {}
    if os.path.exists(clip_stats_path):
        with open(clip_stats_path, "r", encoding="utf-8") as f:
            clip_stats = json.load(f)

    if args.stage in ("all", "normalize"):
        print("Rendering documentary Opening & Closing slates...")
        make_slate_video("opening", OPENING_DUR, opening_mp4)
        make_slate_video("closing", CLOSING_DUR, closing_mp4)
        for sid, tdur in scene_targets:
            out_p = os.path.join(WORK_DIR, f"scene_{sid}_norm.mp4")
            print(f"Normalizing & color-grading Scene {sid} -> {tdur:.2f}s ...")
            clip_stats[sid] = normalize_scene_clip(sid, tdur, out_p)
        with open(clip_stats_path, "w", encoding="utf-8") as f:
            json.dump(clip_stats, f, indent=2)
        if args.stage == "normalize":
            print("STAGE normalize COMPLETE.")
            return

    norm_files = [opening_mp4] + [os.path.join(WORK_DIR, f"scene_{sid}_norm.mp4") for sid, _ in scene_targets] + [closing_mp4]
    for nf in norm_files:
        if not os.path.exists(nf):
            raise FileNotFoundError(f"Missing normalized segment: {nf} (run --stage normalize first)")

    timeline, seg_durs, total_dur = build_timeline(scene_targets, steps_by_id, clip_stats, norm_files)
    print(f"Exact Frame-Aligned Master Duration: {total_dur:.3f}s ({total_dur/60:.2f} mins)")

    stitched_v = os.path.join(WORK_DIR, "stitched_video.mp4")
    ass_path = os.path.join(WORK_DIR, "captions.ass")
    audio_m4a = os.path.join(WORK_DIR, "audio_master.m4a")

    if args.stage in ("all", "master", "stitch"):
        cmd_v = ["ffmpeg", "-y", "-v", "error"]
        for nf in norm_files:
            cmd_v.extend(["-i", nf])

        filter_parts = []
        last_label = "[0:v]"
        cum = seg_durs[0]
        for i in range(1, len(norm_files)):
            offset = cum - i * XFADE_DUR
            out_label = f"[vx{i}]"
            filter_parts.append(f"{last_label}[{i}:v]xfade=transition=fade:duration={XFADE_DUR:.2f}:offset={offset:.3f}{out_label}")
            last_label = out_label
            cum += seg_durs[i]

        filter_parts.append(f"{last_label}fps={FPS},format=yuv420p[vfinal]")
        cmd_v.extend([
            "-filter_complex", ";".join(filter_parts),
            "-map", "[vfinal]",
            "-t", f"{total_dur:.3f}",
            "-c:v", "libx264", "-preset", "ultrafast", "-crf", "14", "-r", str(FPS),
            stitched_v,
        ])
        print("Stitching 19 documentary segments with 0.50s crossfades...")
        run(cmd_v)
        if args.stage == "stitch":
            print(f"STAGE stitch COMPLETE: {stitched_v}")
            return

    if args.stage in ("all", "master", "audio"):
        narration_wav = os.path.join(WORK_DIR, "narration_master.wav")
        cmd_n = ["ffmpeg", "-y", "-v", "error"]
        a_filters = []
        mix_labels = []
        for idx, item in enumerate(timeline):
            cmd_n.extend(["-i", item["audio_file"]])
            delay_ms = int(round(item["speech_start"] * 1000))
            lbl = f"[n{idx}]"
            a_filters.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={delay_ms}|{delay_ms}{lbl}")
            mix_labels.append(lbl)

        a_filters.append(f"{''.join(mix_labels)}amix=inputs={len(timeline)}:duration=longest:normalize=0,apad=whole_dur={total_dur:.3f}[nout]")
        cmd_n.extend(["-filter_complex", ";".join(a_filters), "-map", "[nout]", "-t", f"{total_dur:.3f}", "-ar", "48000", "-ac", "2", narration_wav])
        print(f"Assembling synchronized {total_dur:.2f}s narration track...")
        run(cmd_n)

        ambient_wav = os.path.join(WORK_DIR, "ambient_master.wav")
        print("Synthesizing warm Cm9 -> Abmaj7 -> Ebmaj7 -> Bb6 underscore...")
        generate_ambient_underscore(total_dur, ambient_wav)

        print("Sidechain-ducking underscore under narration + EBU R128 mastering (-16 LUFS)...")
        run([
            "ffmpeg", "-y", "-v", "error",
            "-i", narration_wav, "-i", ambient_wav,
            "-filter_complex",
            "[0:a]asplit=2[voice][sc];"
            "[1:a][sc]sidechaincompress=threshold=0.012:ratio=5.5:attack=60:release=480[ducked];"
            "[voice][ducked]amix=inputs=2:duration=first:weights=1.0 0.85:normalize=0,"
            "loudnorm=I=-16:TP=-1.5:LRA=9,alimiter=limit=-1.5dB[aout]",
            "-map", "[aout]",
            "-t", f"{total_dur:.3f}",
            "-c:a", "aac", "-profile:a", "aac_low", "-ar", "48000", "-ac", "2", "-b:a", "192k",
            audio_m4a,
        ])
        if args.stage == "audio":
            print(f"STAGE audio COMPLETE: {audio_m4a}")
            return

    if args.stage in ("all", "master", "encode"):
        if not os.path.exists(stitched_v) or not os.path.exists(audio_m4a):
            raise FileNotFoundError("Run --stage stitch and --stage audio before --stage encode.")

        write_ass_subtitles(timeline, ass_path, len(scene_targets))
        print(f"Encoding final documentary master MP4 -> {OUT_MP4} ...")
        ass_escaped = ass_path.replace("\\", "\\\\").replace(":", "\\:")
        run([
            "ffmpeg", "-y", "-v", "error",
            "-i", stitched_v, "-i", audio_m4a,
            "-vf", f"ass='{ass_escaped}',format=yuv420p",
            "-map", "0:v:0", "-map", "1:a:0",
            "-t", f"{total_dur:.3f}",
            "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
            "-preset", "fast", "-crf", "18", "-maxrate", "10M", "-bufsize", "20M",
            "-g", "60", "-keyint_min", "30", "-pix_fmt", "yuv420p", "-r", str(FPS),
            "-c:a", "copy",
            "-movflags", "+faststart",
            OUT_MP4,
        ])

        with open(TIMELINE_JSON, "w", encoding="utf-8") as f:
            json.dump({
                "total_duration": total_dur,
                "opening_duration": seg_durs[0],
                "closing_duration": seg_durs[-1],
                "xfade_duration": XFADE_DUR,
                "scenes": timeline,
            }, f, indent=2)

        print(f"DONE: {OUT_MP4} ({os.path.getsize(OUT_MP4)} bytes)")


if __name__ == "__main__":
    main()
