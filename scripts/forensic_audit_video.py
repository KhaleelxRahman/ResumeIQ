#!/usr/bin/env python3
"""
Forensic Audio/Video Audit & Contact Sheet Generator for ResumeIQ Demo Video.
Inspects /tmp/video_audit/candidate.mp4 across every integer second (00:00..07:45),
runs FFprobe, full-duration decode, blackdetect, freezedetect, silencedetect,
ebur128 loudness, per-second motion/luma/audio metrics, 17-scene verification,
and generates visual contact sheets + full-res sample frames for inspection.
"""

import argparse
import csv
import hashlib
import json
import math
import os
import re
import struct
import subprocess
from PIL import Image, ImageDraw, ImageFont

DEFAULT_CANDIDATE = "/tmp/video_upgrade/final_enhanced_candidate.mp4"
DEFAULT_TIMELINE_JSON = "/tmp/video_upgrade/timeline_plan.json"
OUT_DIR = "ResumeIQ-SkillOrbit-Submission/04_Demo/forensic_audit"
SHEETS_DIR = ".playwright-cli/video_audit/contact_sheets"


def run_capture(cmd: list[str]) -> tuple[int, str, str]:
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    return p.returncode, p.stdout, p.stderr


def find_font(bold: bool = False) -> str:
    for p in (
        [
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        ]
    ):
        if os.path.exists(p):
            return p
    return subprocess.check_output(["fc-match", "-f", "%{file}", "Liberation Sans"]).decode().strip()


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(1024 * 1024)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def scene_for_second(sec: float, timeline: dict) -> tuple[str, str]:
    open_d = timeline["opening_duration"]
    total_d = timeline["total_duration"]
    close_d = timeline["closing_duration"]
    if sec < open_d - 0.25:
        return "00", "Opening Title Slate"
    for s in timeline["scenes"]:
        if s["start"] <= sec < s["end"]:
            return s["id"], s["title"]
    if sec >= total_d - close_d:
        return "18", "Closing Production Summary"
    return "17", timeline["scenes"][-1]["title"]


def main() -> None:
    parser = argparse.ArgumentParser(description="Forensic A/V audit for ResumeIQ demo MP4.")
    parser.add_argument("--candidate", default=DEFAULT_CANDIDATE)
    parser.add_argument("--timeline", default=DEFAULT_TIMELINE_JSON)
    args = parser.parse_args()
    CANDIDATE = args.candidate
    TIMELINE_JSON = args.timeline

    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(SHEETS_DIR, exist_ok=True)

    if not os.path.exists(CANDIDATE):
        raise FileNotFoundError(f"Missing candidate video: {CANDIDATE}")
    if not os.path.exists(TIMELINE_JSON):
        raise FileNotFoundError(f"Missing timeline plan: {TIMELINE_JSON}")

    with open(TIMELINE_JSON, "r", encoding="utf-8") as f:
        timeline = json.load(f)

    # 1. FFprobe JSON
    rc, out, err = run_capture([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", CANDIDATE
    ])
    if rc != 0:
        raise RuntimeError(f"ffprobe failed: {err}")
    probe = json.loads(out)
    with open(os.path.join(OUT_DIR, "ffprobe_report.json"), "w", encoding="utf-8") as f:
        json.dump(probe, f, indent=2)

    # 2. Full-duration decode verification
    rc_dec, _, err_dec = run_capture([
        "ffmpeg", "-v", "error", "-i", CANDIDATE, "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-"
    ])
    full_decode_log = os.path.join(OUT_DIR, "full_decode.log")
    with open(full_decode_log, "w", encoding="utf-8") as f:
        f.write(err_dec)

    # 3. Video automated detectors: blackdetect + freezedetect
    _, _, bd_err = run_capture([
        "ffmpeg", "-i", CANDIDATE,
        "-vf", "blackdetect=d=0.5:pix_th=0.10,freezedetect=n=0.0005:d=3.0",
        "-an", "-f", "null", "-",
    ])
    black_events = []
    for m in re.finditer(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", bd_err):
        black_events.append({
            "start": float(m.group(1)),
            "end": float(m.group(2)),
            "duration": float(m.group(3)),
        })

    freeze_starts = [float(x) for x in re.findall(r"freeze_start:\s*([\d.]+)", bd_err)]
    freeze_ends = [float(x) for x in re.findall(r"freeze_end:\s*([\d.]+)", bd_err)]
    freeze_durs = [float(x) for x in re.findall(r"freeze_duration:\s*([\d.]+)", bd_err)]
    freeze_events = []
    for idx, dur in enumerate(freeze_durs):
        freeze_events.append({
            "start": freeze_starts[idx] if idx < len(freeze_starts) else None,
            "end": freeze_ends[idx] if idx < len(freeze_ends) else None,
            "duration": dur,
        })

    # 4. Audio automated detectors: silencedetect + volumedetect + ebur128
    _, _, aud_err = run_capture([
        "ffmpeg", "-i", CANDIDATE,
        "-af", "silencedetect=n=-50dB:d=3.5,volumedetect,ebur128=peak=true",
        "-vn", "-f", "null", "-",
    ])
    silence_starts = [float(x) for x in re.findall(r"silence_start:\s*([\d.]+)", aud_err)]
    silence_ends = [float(x) for x in re.findall(r"silence_end:\s*([\d.]+)", aud_err)]
    silence_durs = [float(x) for x in re.findall(r"silence_duration:\s*([\d.]+)", aud_err)]
    silence_events = []
    for idx, sd in enumerate(silence_durs):
        silence_events.append({
            "start": silence_starts[idx] if idx < len(silence_starts) else None,
            "end": silence_ends[idx] if idx < len(silence_ends) else None,
            "duration": sd,
        })

    def rx_float(pattern: str, text: str):
        matches = re.findall(pattern, text)
        return float(matches[-1]) if matches else None

    ebur128_summary = {
        "integrated_lufs": rx_float(r"I:\s*([-\d.]+)\s*LUFS", aud_err),
        "loudness_range_lu": rx_float(r"LRA:\s*([-\d.]+)\s*LU", aud_err),
        "true_peak_dbtp": rx_float(r"Peak:\s*([-\d.]+)\s*dBFS", aud_err),
        "max_volume_db": rx_float(r"max_volume:\s*([-\d.]+)\s*dB", aud_err),
        "mean_volume_db": rx_float(r"mean_volume:\s*([-\d.]+)\s*dB", aud_err),
    }

    # 5. Per-second 1fps RGB extraction for all 465 integer seconds
    W_S, H_S = 320, 180
    frame_bytes = W_S * H_S * 3
    p_vid = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", CANDIDATE, "-vf", f"fps=1,scale={W_S}:{H_S}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=True,
    )
    raw_rgb = p_vid.stdout
    n_vid_secs = len(raw_rgb) // frame_bytes

    # Per-second 16kHz mono PCM extraction for audio RMS/peak
    SR_A = 16000
    p_aud = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", CANDIDATE, "-vn", "-ac", "1", "-ar", str(SR_A), "-f", "s16le", "-"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=True,
    )
    raw_pcm = p_aud.stdout
    n_aud_secs = len(raw_pcm) // (SR_A * 2)

    n_secs = min(n_vid_secs, n_aud_secs)
    per_sec = []
    prev_luma_vec = None

    for sec in range(n_secs):
        off = sec * frame_bytes
        chunk = raw_rgb[off : off + frame_bytes]
        # Sample stride=4 pixels for fast accurate stats
        lum = []
        for idx in range(0, len(chunk), 12):
            r = chunk[idx]
            g = chunk[idx + 1]
            b = chunk[idx + 2]
            lum.append(0.299 * r + 0.587 * g + 0.114 * b)
        mean_l = sum(lum) / len(lum)
        var_l = sum((x - mean_l) ** 2 for x in lum) / len(lum)
        std_l = math.sqrt(var_l)

        if prev_luma_vec is None:
            motion_mae = 0.0
        else:
            motion_mae = sum(abs(a - b) for a, b in zip(lum, prev_luma_vec)) / len(lum)
        prev_luma_vec = lum

        # Audio stats for this second
        a_off = sec * SR_A * 2
        a_samples = struct.unpack("<" + "h" * SR_A, raw_pcm[a_off : a_off + SR_A * 2])
        sq_sum = 0.0
        pk = 0
        for s in a_samples:
            ab = abs(s)
            if ab > pk:
                pk = ab
            sq_sum += float(s) * float(s)
        rms = math.sqrt(sq_sum / SR_A)
        rms_db = 20.0 * math.log10(max(rms, 1e-6) / 32768.0)
        pk_db = 20.0 * math.log10(max(pk, 1e-6) / 32768.0)

        sid, stitle = scene_for_second(sec + 0.5, timeline)
        per_sec.append({
            "second": sec,
            "timestamp": f"{sec // 60:02d}:{sec % 60:02d}",
            "scene_id": sid,
            "scene_title": stitle,
            "luma_mean": round(mean_l, 2),
            "luma_std": round(std_l, 2),
            "motion_mae_prev": round(motion_mae, 3),
            "is_blank_or_solid": std_l < 3.0,
            "audio_rms_dbfs": round(rms_db, 2),
            "audio_peak_dbfs": round(pk_db, 2),
        })

    with open(os.path.join(OUT_DIR, "per_second_inspection.json"), "w", encoding="utf-8") as f:
        json.dump({
            "total_seconds_inspected": len(per_sec),
            "seconds": per_sec,
        }, f, indent=2)

    with open(os.path.join(OUT_DIR, "per_second_inspection.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(per_sec[0].keys()))
        w.writeheader()
        w.writerows(per_sec)

    # 6. 17-scene verification summary
    scene_reports = []
    all_segments = [{"id": "00", "title": "Opening Title Slate", "start": 0.0, "end": timeline["opening_duration"]}]
    for s in timeline["scenes"]:
        all_segments.append(s)
    all_segments.append({
        "id": "18",
        "title": "Closing Production Summary",
        "start": timeline["total_duration"] - timeline["closing_duration"],
        "end": timeline["total_duration"],
    })

    for seg in all_segments:
        rows = [r for r in per_sec if seg["start"] <= (r["second"] + 0.5) < seg["end"]]
        if not rows:
            rows = [r for r in per_sec if r["scene_id"] == seg["id"]]
        blank_count = sum(1 for r in rows if r["is_blank_or_solid"])
        mean_motion = round(sum(r["motion_mae_prev"] for r in rows) / max(1, len(rows)), 3)
        min_std = round(min((r["luma_std"] for r in rows), default=0.0), 2)
        mean_rms = round(sum(r["audio_rms_dbfs"] for r in rows) / max(1, len(rows)), 2)
        max_pk = round(max((r["audio_peak_dbfs"] for r in rows), default=-99.0), 2)
        scene_reports.append({
            "scene_id": seg["id"],
            "title": seg["title"],
            "start": seg["start"],
            "end": seg["end"],
            "seconds_sampled": len(rows),
            "blank_seconds": blank_count,
            "min_luma_std": min_std,
            "mean_motion_mae": mean_motion,
            "mean_audio_rms_dbfs": mean_rms,
            "max_audio_peak_dbfs": max_pk,
            "status": "PASS" if (blank_count == 0 and min_std >= 5.0 and mean_rms > -55.0) else "CHECK",
        })

    with open(os.path.join(OUT_DIR, "scene_17_verification.json"), "w", encoding="utf-8") as f:
        json.dump(scene_reports, f, indent=2)

    # 7. Audio quality report
    audio_report = {
        "ebur128": ebur128_summary,
        "silence_events_gt_3_5s": silence_events,
        "digital_clipping_detected": (ebur128_summary["max_volume_db"] is not None and ebur128_summary["max_volume_db"] >= -0.05),
        "black_events_gt_0_5s": black_events,
        "freeze_events_gt_3_0s": freeze_events,
    }
    with open(os.path.join(OUT_DIR, "audio_quality_report.json"), "w", encoding="utf-8") as f:
        json.dump(audio_report, f, indent=2)

    # 8. Extract visual inspection frames & build 4 contact sheets across Opening + Scenes 01..17 + Closing
    sample_points = []
    # Opening
    sample_points.append(("00", "Opening Slate", 2.5))
    for s in timeline["scenes"]:
        mid = round(s["speech_start"] + min(s["speech_dur"] * 0.45, s["duration"] * 0.55), 2)
        sample_points.append((s["id"], s["title"], mid))
    sample_points.append(("18", "Closing Summary", round(timeline["total_duration"] - 3.2, 2)))

    raw_thumbs = []
    for sid, stitle, ts in sample_points:
        fp = os.path.join(SHEETS_DIR, f"tmp_{sid}.png")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", f"{ts:.2f}", "-i", CANDIDATE, "-frames:v", "1", fp],
            check=True,
        )
        raw_thumbs.append((sid, stitle, ts, fp))

    # Preserve 4 full-res 1920x1080 frames for deep legibility critique
    keep_full = {"01": "frame_s01_landing.png", "07": "frame_s07_results.png", "11": "frame_s11_recs.png", "15": "frame_s15_builder.png"}
    for sid, _, _, fp in raw_thumbs:
        if sid in keep_full:
            os.replace(fp, os.path.join(SHEETS_DIR, keep_full[sid]))
            # Point raw_thumbs to kept file
            for i, item in enumerate(raw_thumbs):
                if item[0] == sid:
                    raw_thumbs[i] = (item[0], item[1], item[2], os.path.join(SHEETS_DIR, keep_full[sid]))

    font_lbl = ImageFont.truetype(find_font(bold=True), 22)
    groups = [
        ("sheet_opening_01_04.png", raw_thumbs[0:5]),
        ("sheet_05_09.png", raw_thumbs[5:10]),
        ("sheet_10_14.png", raw_thumbs[10:15]),
        ("sheet_15_17_closing.png", raw_thumbs[15:19]),
    ]
    for sheet_name, items in groups:
        cols = 2
        rows_n = math.ceil(len(items) / cols)
        tile_w, tile_h = 920, 518
        pad = 24
        hdr = 42
        canvas = Image.new("RGB", (cols * tile_w + (cols + 1) * pad, rows_n * (tile_h + hdr) + (rows_n + 1) * pad), (30, 31, 28))
        draw = ImageDraw.Draw(canvas)
        for idx, (sid, stitle, ts, fp) in enumerate(items):
            r = idx // cols
            c = idx % cols
            x0 = pad + c * (tile_w + pad)
            y0 = pad + r * (tile_h + hdr + pad)
            im = Image.open(fp).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            canvas.paste(im, (x0, y0 + hdr))
            draw.text((x0 + 6, y0 + 8), f"Scene {sid} · {stitle} @ {ts:.2f}s", font=font_lbl, fill=(247, 246, 242))
        canvas.save(os.path.join(SHEETS_DIR, sheet_name))

    # Remove tmp_XX.png files (keeping keep_full + 4 contact sheets)
    for sid, _, _, fp in raw_thumbs:
        if os.path.basename(fp).startswith("tmp_") and os.path.exists(fp):
            os.remove(fp)

    # Print concise audit summary
    v_stream = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a_stream = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    digest = sha256_file(CANDIDATE)
    summary = {
        "candidate_path": CANDIDATE,
        "sha256": digest,
        "size_bytes": os.path.getsize(CANDIDATE),
        "duration_s": float(probe["format"]["duration"]),
        "overall_bitrate_bps": int(probe["format"]["bit_rate"]),
        "video": {
            "codec": v_stream["codec_name"],
            "profile": v_stream.get("profile"),
            "width": v_stream["width"],
            "height": v_stream["height"],
            "r_frame_rate": v_stream["r_frame_rate"],
            "avg_frame_rate": v_stream["avg_frame_rate"],
            "pix_fmt": v_stream["pix_fmt"],
            "bit_rate_bps": int(v_stream.get("bit_rate", 0)),
            "nb_frames": int(v_stream.get("nb_frames", 0)),
        },
        "audio": {
            "codec": a_stream["codec_name"],
            "profile": a_stream.get("profile"),
            "sample_rate": int(a_stream["sample_rate"]),
            "channels": int(a_stream["channels"]),
            "bit_rate_bps": int(a_stream.get("bit_rate", 0)),
        },
        "full_decode_exit_code": rc_dec,
        "full_decode_error_lines": len([ln for ln in err_dec.splitlines() if ln.strip()]),
        "blank_seconds_count": sum(1 for r in per_sec if r["is_blank_or_solid"]),
        "black_events": black_events,
        "freeze_events_gt_3s": freeze_events,
        "silence_events_gt_3_5s": silence_events,
        "ebur128": ebur128_summary,
        "scene_statuses": {r["scene_id"]: r["status"] for r in scene_reports},
    }
    with open(os.path.join(OUT_DIR, "audit_summary.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
