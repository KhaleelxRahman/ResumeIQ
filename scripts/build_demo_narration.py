#!/usr/bin/env python3
"""
Synthesize and studio-master all 17 documentary narration tracks for ResumeIQ.
Uses authentic Indian-English male neural voice (en-IN-PrabhatNeural) tuned for
warm, confident documentary delivery, followed by FFmpeg broadcast vocal mastering
(rumble filter, noise reduction, chest warmth EQ, presence boost, de-ess, compression, limiting).
"""

import argparse
import asyncio
import json
import os
import subprocess
import sys

# Allow edge-tts installed into /tmp/tts_pkgs when not in site-packages
if os.path.isdir("/tmp/tts_pkgs") and "/tmp/tts_pkgs" not in sys.path:
    sys.path.insert(0, "/tmp/tts_pkgs")

import edge_tts

STEPS = [
    {
        "id": 1,
        "title": "Introduction & Project Objective",
        "caption_text": (
            "Hello, I am Mohammed Khaleel Ur Rahman, Roll Number 160925748042, from Lords Institute of "
            "Engineering and Technology, Department of Computer Science and Engineering (AI & ML). "
            "Today I am presenting ResumeIQ — Smart Resume Analyzer with AI-Based Feedback, built for the "
            "SkillOrbit AI Capstone. Students are often filtered out by Applicant Tracking Systems before a "
            "human ever reads their resume, or receive vague scores that penalize freshers. ResumeIQ solves "
            "this with a free-first, privacy-conscious platform powered by React 18, Python Flask, and Neon PostgreSQL."
        ),
        "tts_text": (
            "Hello... I am Mohammed Khaleel Ur Rahman, roll number 1 6 0 9, 2 5 7 4, 8 0 4 2, "
            "from Lords Institute of Engineering and Technology, Department of Computer Science and Engineering, "
            "Artificial Intelligence and Machine Learning. "
            "Today, I am presenting ResumeIQ... Smart Resume Analyzer with AI-Based Feedback, built for the SkillOrbit AI Capstone. "
            "Every semester, capable college students are filtered out by automated Applicant Tracking Systems "
            "before a recruiter ever reads their resume... or penalized by opaque scores built only for senior hires. "
            "ResumeIQ solves this with a free-first, privacy-conscious platform combining React 18, Python Flask, and Neon PostgreSQL."
        ),
    },
    {
        "id": 2,
        "title": "Live Frontend Overview",
        "caption_text": (
            "ResumeIQ implements all five mandatory SkillOrbit modules: safe PDF and DOCX extraction without "
            "retaining raw files, a transparent 100-point student-fair rubric, ATS keyword checking across four "
            "benchmark roles, evidence-backed feedback without fabricated metrics, and a guided Student Resume Builder."
        ),
        "tts_text": (
            "Across its architecture, ResumeIQ implements all five SkillOrbit capstone modules. "
            "Safe PDF and DOCX extraction with zero binary retention... a transparent 100-point rubric tailored fairly for students... "
            "role keyword matching across four core industry benchmarks... evidence-backed recommendations without inventing metrics... "
            "and a built-in Student Resume Builder."
        ),
    },
    {
        "id": 3,
        "title": "Upload & Parse Studio Interface",
        "caption_text": (
            "In Upload & Parse Studio, ResumeIQ issues an anonymous workspace session token stored only in "
            "memory and HTTP-only cookies — no forced signup. Uploaded binaries exist only inside an ephemeral "
            "temporary directory during parsing and are deleted immediately afterward."
        ),
        "tts_text": (
            "In Upload and Parse Studio, ResumeIQ removes unnecessary friction. "
            "The server issues an anonymous workspace session token stored strictly in memory and secure cookies, requiring no forced sign up. "
            "Uploaded files live only inside an ephemeral temporary directory during extraction, and are purged immediately afterward."
        ),
    },
    {
        "id": 4,
        "title": "Upload Sample PDF Resume",
        "caption_text": (
            "Let's upload a synthetic student PDF resume. Behind the scenes, the detector verifies magic bytes "
            "and the 5 MB limit, PyMuPDF checks linear reading order, and image-only scanned PDFs are rejected "
            "safely rather than guessed. Contact fields are masked automatically, while confidence and skills render at once."
        ),
        "tts_text": (
            "Let us upload a synthetic student PDF resume. "
            "Behind the scenes, the file detector validates binary signatures and the five megabyte limit. "
            "Py-Mu-PDF checks linear reading order, and any image-only scanned PDF is rejected safely instead of guessing missing text. "
            "Notice how personal contact fields are masked automatically, while extraction confidence and canonical skills appear immediately."
        ),
    },
    {
        "id": 5,
        "title": "Upload DOCX Resume",
        "caption_text": (
            "ResumeIQ processes DOCX files with the same rigor — checking OOXML ZIP-bomb compression ratios, "
            "blocking XML entity attacks, parsing tables linearly via python-docx, and flagging layout warnings "
            "when tables appear. Both resumes remain accessible in Workspace Resumes."
        ),
        "tts_text": (
            "ResumeIQ handles DOCX resumes with the exact same security discipline... "
            "inspecting Open XML compression ratios, blocking entity expansion risks, parsing tables linearly through python-docx, "
            "and surfacing clear layout warnings whenever tables could confuse older ATS parsers. "
            "Both uploaded resumes now sit cleanly side by side in the workspace list."
        ),
    },
    {
        "id": 6,
        "title": "Select Target Job Role",
        "caption_text": (
            "Next, we configure the evaluation. Candidates can select Data Analyst, Web Developer, AI Engineer, "
            "or Cloud Engineer, paste any custom job description, supply custom skills, or run a standalone "
            "General Audit. Let's evaluate this resume against AI Engineer on the Student / Fresher track."
        ),
        "tts_text": (
            "Next, we configure the target evaluation. "
            "Students can target any of the four mandatory SkillOrbit roles... Data Analyst, Web Developer, AI Engineer, or Cloud Engineer... "
            "paste a custom job description, specify custom skills, or run a standalone general audit. "
            "Let us evaluate this resume against AI Engineer using the Student and Fresher fairness track."
        ),
    },
    {
        "id": 7,
        "title": "Run Evaluation",
        "caption_text": (
            "Clicking Run Evaluation dispatches the parsed version to Flask, where deterministic NLP, our "
            "22-rule consistency auditor, TF-IDF similarity, and the 6-category scoring engine execute and "
            "persist the complete analysis snapshot."
        ),
        "tts_text": (
            "Clicking Run Evaluation sends the parsed resume snapshot to Flask. "
            "There, deterministic NLP preprocessing, our 22-rule consistency auditor, TF-IDF semantic similarity, "
            "and the six-category scoring engine compute and persist every result cleanly in the database."
        ),
    },
    {
        "id": 8,
        "title": "Explain Resume Quality Score",
        "caption_text": (
            "ResumeIQ separates distinct signals rather than collapsing everything into one opaque number. "
            "The 100-point Quality Score breaks into Structure (20), Skills (20), Education (15), Projects (15), "
            "Contact (10), and Completeness (20), fairly crediting strong student projects and internships."
        ),
        "tts_text": (
            "Notice how ResumeIQ keeps distinct evaluation signals transparent rather than hiding behind a single black-box score. "
            "Our 100-point Resume Quality Score divides cleanly into Structure 20, Skills 20, Education 15, Projects 15, Contact 10, "
            "and Completeness 20... applying fairer structure calibration when strong academic projects substitute for corporate tenure. "
            "Below sits the eight-dimension independent evaluation profile."
        ),
    },
    {
        "id": 9,
        "title": "Explain ATS Compatibility Estimate",
        "caption_text": (
            "Alongside Quality is the separate ATS Compatibility Estimate — explicitly framed as an estimate, "
            "never an employer guarantee. It weights text parseability (30%), standard section headings (20%), "
            "skill keyword density (35%), and format readability (15%)."
        ),
        "tts_text": (
            "Right beside quality sits our separate ATS Compatibility Estimate... "
            "explicitly presented as an analytical estimate rather than a guarantee of employer shortlisting. "
            "It transparently weights text parseability at 30 percent, standard headings at 20 percent, "
            "skill keyword density at 35 percent, and format readability at 15 percent."
        ),
    },
    {
        "id": 10,
        "title": "Show Matched & Missing Skills",
        "caption_text": (
            "Module 3 runs boundary-safe ATS keyword checking across 73 canonical skill taxonomies — reliably "
            "distinguishing C, C++, R, Go, and JavaScript from Java. It also audits Skill Proof and clarifies "
            "that 'Not found in resume text' never proves a candidate lacks that skill."
        ),
        "tts_text": (
            "Module three performs punctuation-aware ATS keyword verification across 73 canonical skill taxonomies... "
            "accurately distinguishing C, C plus plus, R, Go, and JavaScript from Java without false positives. "
            "We also audit skill proof... separating keywords merely listed from skills actually evidenced inside projects... "
            "and explicitly note that absent text never proves a student lacks that capability."
        ),
    },
    {
        "id": 11,
        "title": "Smart Recommendations & Assistant",
        "caption_text": (
            "Module 4 generates High, Medium, and Low recommendations using structured rewrite templates with "
            "bracketed [metric] placeholders — never inventing numbers. Students can also query the Grounded "
            "Analysis Assistant, backed by saved scores and our 22-rule knowledge base."
        ),
        "tts_text": (
            "Module four produces priority-ranked high, medium, and low recommendations. "
            "Rewrite examples use bracketed metric placeholders so false numbers are never fabricated on a student's resume. "
            "Learners can also ask follow-up questions in the Grounded Analysis Assistant, "
            "which responds strictly from saved evaluation metrics and our 22-rule knowledge base."
        ),
    },
    {
        "id": 12,
        "title": "Dashboard & History",
        "caption_text": (
            "Module 5 brings everything together in Resume Version and Analysis History. Students monitor "
            "version-over-version score improvements, filter saved evaluations, and download a complete "
            "ReportLab PDF Audit Report ready for mentor review."
        ),
        "tts_text": (
            "Module five unifies progress tracking in Resume Version and Analysis History. "
            "Students compare version-over-version score gains, filter historical evaluations, "
            "and download a crisp ReportLab PDF audit report ready for mentor review."
        ),
    },
    {
        "id": 13,
        "title": "Student Resume Builder",
        "caption_text": (
            "Beyond analysis, ResumeIQ provides an accessible Student Resume Builder. Learners can begin from "
            "a Blank draft, load a 5-section Student Starter, or open any parsed upload directly inside the "
            "editor with live paper preview side-by-side."
        ),
        "tts_text": (
            "Beyond evaluation, ResumeIQ offers an accessible Student Resume Builder. "
            "Learners can start from a clean blank structure, load a five-section student starter, "
            "or open any uploaded resume directly inside the editor with a live document preview side by side."
        ),
    },
    {
        "id": 14,
        "title": "ATS Template Selection",
        "caption_text": (
            "Students can switch seamlessly between two single-column, ATS-safe templates — Swiss Technical "
            "for software engineering roles and Academic Editorial for research or coursework — with zero data loss."
        ),
        "tts_text": (
            "Users can toggle between two single-column, ATS-safe templates... "
            "Swiss Technical tailored for software engineering roles, and Academic Editorial designed for research or coursework... "
            "preserving every section with zero data loss."
        ),
    },
    {
        "id": 15,
        "title": "Live Section Editing",
        "caption_text": (
            "Editing updates the live document preview instantly, deduplicates skills case-insensitively, "
            "and validates URLs and chronological dates before persisting version snapshots via Save Draft "
            "or Save New Version."
        ),
        "tts_text": (
            "Every keystroke updates the formatted document preview immediately. "
            "The builder deduplicates skills case-insensitively and validates URLs and date ranges "
            "before saving versioned snapshots cleanly to the workspace."
        ),
    },
    {
        "id": 16,
        "title": "Export Vector PDF",
        "caption_text": (
            "Clicking Export PDF compiles a single-column, selectable-text vector PDF on the backend using "
            "ReportLab — zero rasterized images and clickable portfolio links."
        ),
        "tts_text": (
            "Clicking Export PDF generates a single-column, selectable-text vector PDF directly on the server using ReportLab... "
            "with crisp typography, clickable contact links, and zero rasterized images."
        ),
    },
    {
        "id": 17,
        "title": "Methodology, Verification & Closing",
        "caption_text": (
            "In summary, ResumeIQ delivers a transparent, privacy-conscious student career readiness platform "
            "meeting all five SkillOrbit AI Capstone modules, verified by deterministic NLP and automated tests. "
            "Thank you for watching."
        ),
        "tts_text": (
            "In summary, ResumeIQ delivers a transparent, reliable, and privacy-conscious career readiness platform "
            "fulfilling all five SkillOrbit AI Capstone modules... backed by deterministic NLP, explainable scoring, "
            "and automated test coverage across both backend and frontend. "
            "Thank you for watching."
        ),
    },
]

OUTPUT_DIR = "/tmp/demo_audio"
VOICE = "en-IN-PrabhatNeural"
RATE = "-4%"
PITCH = "-6Hz"

# Broadcast documentary voice mastering filter chain:
# 1. Cut sub-85 Hz rumble
# 2. Gentle FFT noise reduction
# 3. Warm low-mid body (+2.6 dB @ 165 Hz)
# 4. Reduce boxy/nasal 360 Hz (-1.8 dB)
# 5. Crisp documentary articulation (+2.2 dB @ 3.1 kHz)
# 6. Gentle de-ess (-1.6 dB @ 6.8 kHz)
# 7. Smooth dynamic broadcast compression + peak safety limiter
VOICE_MASTER_AF = (
    "aresample=48000,aformat=channel_layouts=stereo,"
    "highpass=f=85,"
    "afftdn=nf=-25,"
    "equalizer=f=165:width_type=o:width=1.2:g=2.6,"
    "equalizer=f=360:width_type=o:width=1.0:g=-1.8,"
    "equalizer=f=3100:width_type=o:width=1.3:g=2.2,"
    "equalizer=f=6800:width_type=o:width=0.9:g=-1.6,"
    "acompressor=threshold=-20dB:ratio=2.8:attack=12:release=140:makeup=2.4dB,"
    "loudnorm=I=-16:TP=-1.5:LRA=7,"
    "alimiter=limit=-1.5dB"
)


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            path,
        ]
    ).decode().strip()
    return float(out)


async def synthesize_steps(selected_ids: set[int] | None = None) -> None:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    manifest = []
    total_duration = 0.0

    for step in STEPS:
        if selected_ids is not None and step["id"] not in selected_ids:
            continue

        raw_mp3 = os.path.join(OUTPUT_DIR, f"step_{step['id']:02d}_raw.mp3")
        master_wav = os.path.join(OUTPUT_DIR, f"step_{step['id']:02d}_master.wav")

        print(f"Synthesizing & mastering Step {step['id']:02d}: {step['title']}...")
        comm = edge_tts.Communicate(step["tts_text"], VOICE, rate=RATE, pitch=PITCH)
        await comm.save(raw_mp3)

        # Master raw TTS MP3 -> clean 48kHz stereo WAV with trimmed trailing silence (>0.45s)
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", raw_mp3,
                "-af", f"{VOICE_MASTER_AF},silenceremove=start_periods=1:start_silence=0.08:start_threshold=-55dB:stop_periods=-1:stop_duration=0.45:stop_threshold=-55dB",
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                master_wav,
            ],
            check=True,
        )

        duration = ffprobe_duration(master_wav)
        total_duration += duration
        print(f"  -> Mastered WAV duration: {duration:.2f}s")

        manifest.append({
            "id": step["id"],
            "title": step["title"],
            "text": step["caption_text"],
            "tts_text": step["tts_text"],
            "file": master_wav,
            "duration": duration,
        })

    manifest_path = os.path.join(OUTPUT_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(
            {
                "voice": VOICE,
                "rate": RATE,
                "pitch": PITCH,
                "total_duration": total_duration,
                "steps": manifest,
            },
            f,
            indent=2,
        )

    print(f"\nSynthesized {len(manifest)} mastered narration track(s). Total speech: {total_duration:.2f}s ({total_duration/60:.2f} mins)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Synthesize and master ResumeIQ documentary narration.")
    parser.add_argument(
        "--sample-only",
        action="store_true",
        help="Synthesize only Step 1 for rapid 30-second sample verification.",
    )
    args = parser.parse_args()
    selected = {1} if args.sample_only else None
    asyncio.run(synthesize_steps(selected))


if __name__ == "__main__":
    main()
