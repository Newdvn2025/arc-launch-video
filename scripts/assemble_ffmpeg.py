#!/usr/bin/env python3
"""
Lightweight pure-FFmpeg hard-cut fallback assembler (no Node/Remotion required).
Reads storyboard.json and stitches each shot at exact frame-accurate durations with audio.
"""
import argparse
import json
import os
import subprocess


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--storyboard", required=True)
    parser.add_argument("--assets", required=True)
    parser.add_argument("--audio", default="")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    with open(args.storyboard, encoding="utf-8") as f:
        sb = json.load(f)

    fps = int(sb.get("fps", 30))
    tmp_dir = os.path.join(os.path.dirname(os.path.abspath(args.out)), "_ffmpeg_clips")
    os.makedirs(tmp_dir, exist_ok=True)

    concat_lines = []
    for shot in sb["shots"]:
        idx = shot["index"]
        dur = float(shot["durationSec"])
        asset_name = os.path.basename(shot["asset"])
        src = os.path.join(args.assets, asset_name)
        if not os.path.exists(src):
            raise FileNotFoundError(f"Missing asset for shot #{idx}: {src}")

        out_clip = os.path.join(tmp_dir, f"clip_{idx:03d}.mp4")
        is_img = os.path.splitext(src)[1].lower() in (".png", ".jpg", ".jpeg", ".webp")
        vf = "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1"
        if is_img:
            cmd = [
                "ffmpeg", "-y", "-loop", "1", "-i", src,
                "-t", f"{dur:.3f}", "-r", str(fps), "-vf", vf,
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "fast", out_clip
            ]
        else:
            cmd = [
                "ffmpeg", "-y", "-i", src,
                "-t", f"{dur:.3f}", "-r", str(fps), "-vf", vf, "-an",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "fast", out_clip
            ]
        subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        concat_lines.append(f"file '{out_clip}'")

    list_file = os.path.join(tmp_dir, "concat.txt")
    with open(list_file, "w", encoding="utf-8") as f:
        f.write("\n".join(concat_lines))

    cmd = ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", list_file]
    if args.audio and os.path.exists(args.audio):
        cmd += ["-i", args.audio, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-shortest", args.out]
    else:
        cmd += ["-c:v", "copy", args.out]

    subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    print(f"Assembled {len(sb['shots'])} hard-cut shots -> {args.out}")


if __name__ == "__main__":
    main()
