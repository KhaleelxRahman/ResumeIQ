import os
import subprocess

CLIPS_DIR = ".playwright-cli/video_audit/clips"
os.makedirs(CLIPS_DIR, exist_ok=True)

clips = ["scene_01a.webm", "scene_01b.webm"] + [f"scene_{i:02d}.webm" for i in range(2, 18)]

for c in clips:
    path = os.path.join(CLIPS_DIR, c)
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        print(f"Clip exists: {path}")
        continue
    print(f"Generating synthetic clip {path}...")
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "lavfi", "-i", "color=c=0x18191B:s=1920x1080:r=30:d=10",
        "-c:v", "libvpx-vp9", "-b:v", "1M", "-pix_fmt", "yuv420p",
        path
    ]
    subprocess.run(cmd, check=True)

print("All scene clips generated successfully!")
