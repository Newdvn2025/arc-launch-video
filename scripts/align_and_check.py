#!/usr/bin/env python3
"""
Overlay the transparent geometry guide onto every asset in a folder
and stitch them into a single QC Contact Sheet to spot any misaligned arc apex.
"""
import argparse
import glob
import math
import os
import subprocess


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--assets", required=True, help="Directory with 01.png/jpg/mp4 ...")
    parser.add_argument("--guide", required=True, help="Path to 1920x1080 transparent guide.png")
    parser.add_argument("--out", required=True, help="Output QC contact sheet jpg")
    parser.add_argument("--cols", type=int, default=5)
    parser.add_argument("--tile-w", type=int, default=384)
    args = parser.parse_args()

    exts = ("*.png", "*.jpg", "*.jpeg", "*.webp", "*.mp4", "*.mov")
    files = []
    for ext in exts:
        files.extend(glob.glob(os.path.join(args.assets, ext)))
    files = sorted(files)
    if not files:
        raise SystemExit(f"No media files found in {args.assets}")

    tmp_dir = os.path.join(os.path.dirname(os.path.abspath(args.out)), "_qc_tmp")
    os.makedirs(tmp_dir, exist_ok=True)
    for f in glob.glob(os.path.join(tmp_dir, "*.jpg")):
        os.remove(f)

    for idx, src in enumerate(files):
        out_f = os.path.join(tmp_dir, f"f_{idx:04d}.jpg")
        cmd = [
            "ffmpeg", "-y", "-i", src, "-i", args.guide,
            "-frames:v", "1",
            "-filter_complex",
            f"[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080[bg];"
            f"[bg][1:v]overlay=0:0,scale={args.tile_w}:-2",
            "-q:v", "4", out_f
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

    rows = math.ceil(len(files) / args.cols)
    subprocess.run([
        "ffmpeg", "-y", "-framerate", "1",
        "-i", os.path.join(tmp_dir, "f_%04d.jpg"),
        "-vf", f"tile={args.cols}x{rows}:padding=4:color=0x111111",
        "-frames:v", "1", "-q:v", "3", args.out
    ], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    print(f"Generated QC sheet ({len(files)} shots overlaid with guide) -> {args.out}")


if __name__ == "__main__":
    main()
