#!/usr/bin/env python3
"""
Zero-dependency 1920x1080 transparent PNG geometry alignment guide generator.
Supports: arc (and metaphor_arc), axis_spine, y_split.
"""
import argparse
import math
import os
import struct
import zlib


def write_rgba_png(path, width, height, buf):
    def chunk(tag, data):
        return (
            struct.pack("!I", len(data))
            + tag
            + data
            + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)  # filter type 0
        raw.extend(buf[y * stride : (y + 1) * stride])

    ihdr = struct.pack("!IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 6))
        + chunk(b"IEND", b"")
    )
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)


def set_px(buf, w, h, x, y, r, g, b, a):
    if 0 <= x < w and 0 <= y < h:
        idx = (y * w + x) * 4
        if a > buf[idx + 3]:
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b
            buf[idx + 3] = a


def draw_line(buf, w, h, x0, y0, x1, y1, color, thickness=3):
    steps = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    r, g, b, a = color
    half = thickness // 2
    for i in range(steps + 1):
        t = i / max(1, steps)
        x = int(round(x0 + (x1 - x0) * t))
        y = int(round(y0 + (y1 - y0) * t))
        for dy in range(-half, half + 1):
            for dx in range(-half, half + 1):
                set_px(buf, w, h, x + dx, y + dy, r, g, b, a)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", default="arc", choices=["arc", "metaphor_arc", "axis_spine", "y_split"])
    parser.add_argument("--width", type=int, default=1920)
    parser.add_argument("--height", type=int, default=1080)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    w, h = args.width, args.height
    buf = bytearray(w * h * 4)

    cyan = (0, 235, 255, 230)
    soft_cyan = (0, 235, 255, 95)
    amber = (255, 165, 50, 230)

    if args.mode in ("arc", "metaphor_arc"):
        # Standard Opus 5.5 convex arc: cx=960, cy=2600, R=2110 -> apex at y=490 (45.4%)
        cx = w * 0.5
        cy = h * (2600.0 / 1080.0)
        R = w * (2110.0 / 1920.0)
        for x in range(w):
            dx = x - cx
            if abs(dx) < R:
                y_arc = int(round(cy - math.sqrt(R * R - dx * dx)))
                for dy in range(-2, 3):
                    set_px(buf, w, h, x, y_arc + dy, *cyan)
                # +/- 24px tolerance band
                if x % 10 < 5:
                    set_px(buf, w, h, x, y_arc - 24, *soft_cyan)
                    set_px(buf, w, h, x, y_arc + 24, *soft_cyan)
        # Center crosshair at apex
        apex_y = int(round(cy - R))
        draw_line(buf, w, h, int(cx), apex_y - 30, int(cx), apex_y + 30, amber, 2)
        draw_line(buf, w, h, int(cx) - 40, apex_y, int(cx) + 40, apex_y, amber, 2)
        # Safe title zone dashed box (top 14% - 34%)
        y1, y2 = int(h * 0.14), int(h * 0.34)
        for x in range(int(w * 0.25), int(w * 0.75), 12):
            for dx in range(6):
                set_px(buf, w, h, x + dx, y1, *soft_cyan)
                set_px(buf, w, h, x + dx, y2, *soft_cyan)

    elif args.mode == "axis_spine":
        cx = w // 2
        draw_line(buf, w, h, cx, 0, cx, h - 1, cyan, 4)
        # Symmetry rails at +/- 90px
        for x in (cx - 90, cx + 90):
            for y in range(0, h, 14):
                draw_line(buf, w, h, x, y, x, min(h - 1, y + 7), soft_cyan, 2)
        draw_line(buf, w, h, cx - 60, h // 2, cx + 60, h // 2, amber, 2)

    elif args.mode == "y_split":
        vx, vy = w // 2, int(h * 0.574)  # (960, 620)
        draw_line(buf, w, h, 0, int(h * 0.111), vx, vy, amber, 4)
        draw_line(buf, w, h, w - 1, int(h * 0.111), vx, vy, cyan, 4)
        draw_line(buf, w, h, vx, vy, vx, h - 1, (255, 255, 255, 220), 4)

    write_rgba_png(args.out, w, h, buf)
    print(f"Generated {args.mode} guide ({w}x{h}) -> {args.out}")


if __name__ == "__main__":
    main()
