# ResumeIQ — Phase 7 FFprobe Stream & Format Report (Reconciled Master)

**Target File:** `ResumeIQ_Final_Demo.mp4`  
**Tool:** `ffprobe` (FFmpeg 4.4.2)  

---

## 1. Format Summary (Measured JSON)

```json
{
  "filename": "ResumeIQ_Final_Demo.mp4",
  "nb_streams": 2,
  "format_name": "mov,mp4,m4a,3gp,3g2,mj2",
  "duration": "480.000000",
  "size": "491085557",
  "bit_rate": "8184759"
}
```

---

## 2. Stream Details

### Stream #0:0 — Video Stream
- **Codec Name:** `h264`
- **Profile:** High (Level 5.0)
- **Width / Height:** 1920 × 1080 (Full HD)
- **Pixel Format:** `yuv420p`
- **Frame Rate:** 30 fps (`30/1`)
- **Video Duration:** 479.633 seconds
- **Frame Count:** 14,389 frames
- **Video Bitrate:** **`7,997,149 b/s (~8.0 Mbps)`** (Measured CBR H.264 stream)

### Stream #0:1 — Audio Stream
- **Codec Name:** `aac` (LC Profile)
- **Sample Rate:** `44100 Hz`
- **Channels:** `2` (Stereo, `channel_layout: stereo`)
- **Audio Duration:** 480.000 seconds
- **Audio Bitrate:** `186,634 b/s`
- **Frame Count:** 20,673 audio frames

---
*Verification Status:* **PASS** — Actual measured metrics confirm exact 8 min 00 sec container duration, Full HD 1080p 30fps resolution, 8 Mbps H.264 video bitrate, yuv420p, and AAC stereo audio with reconciled stream durations.
