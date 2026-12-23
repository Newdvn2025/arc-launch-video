#!/usr/bin/env python3
"""
Zero-dependency royalty-free beat-synced audio synthesizer for arc-launch-video.
Generates:
  1. Optional 11.17s Meta UI Opening SFX (clicks, Ultra slider riser, mechanical typing,
     1.4s pre-drop silence vacuum, card-expand whoosh).
  2. Frame-accurate minimalist crescendo pulse soundtrack locked to beat_templates.json,
     with a dramatic vacuum drop on the final hold shot.
  3. Optional --custom-bgm mixing via ffmpeg (blends UI opening SFX into user's BGM at 10.10s).
"""
import argparse
import json
import math
import os
import random
import struct
import subprocess
import wave

SR = 44100


def add_tone(buf, start_s, dur_s, freq_start, freq_end=None, amp=0.3, wave_type="sine", attack=0.005, decay=0.9):
    if freq_end is None:
        freq_end = freq_start
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    phase = 0.0
    for k in range(n):
        idx = i0 + k
        if idx < 0 or idx >= len(buf):
            continue
        t = k / max(1, n - 1)
        freq = freq_start + (freq_end - freq_start) * t
        phase += 2.0 * math.pi * freq / SR
        if wave_type == "sine":
            s = math.sin(phase)
        elif wave_type == "tri":
            s = 2.0 * abs(2.0 * ((phase / (2 * math.pi)) % 1.0) - 1.0) - 1.0
        else:
            s = math.sin(phase) + 0.35 * math.sin(2 * phase) + 0.15 * math.sin(3 * phase)
        # envelope
        env = 1.0
        att_n = max(1, int(attack * SR))
        if k < att_n:
            env = k / att_n
        else:
            env = math.exp(-5.0 * (k - att_n) / max(1, n - att_n) * decay)
        buf[idx] += s * amp * env


def add_noise_burst(buf, start_s, dur_s, amp=0.25, high_pass=False):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    prev = 0.0
    for k in range(n):
        idx = i0 + k
        if idx < 0 or idx >= len(buf):
            continue
        r = random.uniform(-1.0, 1.0)
        if high_pass:
            val = r - 0.85 * prev
            prev = r
        else:
            val = 0.3 * r + 0.7 * prev
            prev = val
        env = math.exp(-7.0 * k / max(1, n))
        buf[idx] += val * amp * env


def add_click(buf, start_s, amp=0.35):
    add_tone(buf, start_s, 0.025, 1900, 700, amp=amp, decay=1.8)
    add_noise_burst(buf, start_s, 0.015, amp=amp * 0.6, high_pass=True)


def add_keystroke(buf, start_s, amp=0.24):
    pitch = random.uniform(1100, 1650)
    add_tone(buf, start_s, 0.022, pitch, pitch * 0.55, amp=amp * 0.7, decay=2.0)
    add_noise_burst(buf, start_s, 0.018, amp=amp * 0.85, high_pass=True)


def add_whoosh(buf, start_s, dur_s=0.85, amp=0.32):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    prev = 0.0
    for k in range(n):
        idx = i0 + k
        if idx < 0 or idx >= len(buf):
            continue
        t = k / max(1, n - 1)
        r = random.uniform(-1.0, 1.0)
        # simple swept low-pass
        alpha = 0.04 + 0.28 * math.sin(math.pi * t)
        prev = alpha * r + (1 - alpha) * prev
        env = math.sin(math.pi * t) ** 1.4
        buf[idx] += prev * amp * env * 2.2
    add_tone(buf, start_s, dur_s, 65, 140, amp=amp * 0.45, decay=0.6)


def synthesize_opening_sfx(buf):
    # 0.75s: click model selector
    add_click(buf, 0.75, 0.38)
    # 1.85s: select upgraded model
    add_click(buf, 1.85, 0.40)
    # 2.40s - 3.55s: Ultra slider neon riser
    add_tone(buf, 2.40, 1.15, 220, 660, amp=0.16, wave_type="rich", attack=0.08, decay=0.25)
    add_tone(buf, 3.50, 0.25, 880, 1320, amp=0.18, decay=1.2)  # Ultra chime
    # 3.70s - 7.25s: crisp mechanical keyboard typing (~26 keystrokes)
    t = 3.72
    random.seed(42)
    while t < 7.25:
        add_keystroke(buf, t, amp=random.uniform(0.18, 0.28))
        t += random.uniform(0.085, 0.165)
    # 7.55s: click Send button
    add_click(buf, 7.55, 0.45)
    # 7.60s - 9.00s: INTENTIONAL 1.4s PRE-DROP SILENCE VACUUM!
    # 9.15s: click Play on rendered video card + fullscreen zoom whoosh
    add_click(buf, 9.15, 0.45)
    add_whoosh(buf, 9.20, 0.90, amp=0.35)


def synthesize_montage_music(buf, start_offset_s, shot_durs):
    """Synthesize escalating minimalist pulse aligned to every shot cut."""
    notes = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]  # A minor pentatonic
    t = start_offset_s
    total_shots = len(shot_durs)

    # Subtle ambient pad entry 1.0s before first cut if opening enabled
    if start_offset_s >= 1.0:
        add_tone(buf, start_offset_s - 1.05, 1.8, 110.0, 110.0, amp=0.18, wave_type="sine", attack=0.4, decay=0.3)

    for idx, dur in enumerate(shot_durs):
        progress = idx / max(1, total_shots - 2)
        is_final = idx == total_shots - 1

        if is_final:
            # Vacuum drop + airy resonant major-9th chord tail
            for freq, a in [(110.0, 0.22), (220.0, 0.16), (329.63, 0.12), (493.88, 0.08), (659.25, 0.05)]:
                add_tone(buf, t, min(dur, 4.0), freq, freq, amp=a, wave_type="sine", attack=0.06, decay=0.75)
            break

        # Intensity ramps up smoothly from 0.22 to 0.78
        intensity = 0.22 + 0.56 * (progress ** 1.25)

        # Punchy sub-kick on every cut
        add_tone(buf, t, min(0.18, dur * 0.9), 125 + 40 * progress, 42, amp=intensity * 0.62, decay=1.9)
        # Crisp rimshot / hi-hat tick
        add_noise_burst(buf, t, 0.03, amp=intensity * 0.26, high_pass=True)
        # Melodic marimba / pluck arpeggio climbing in pitch
        note = notes[(idx + (2 if progress > 0.5 else 0)) % len(notes)]
        if progress > 0.72:
            note *= 2.0
        add_tone(buf, t, min(0.28, dur * 0.95), note, note, amp=intensity * 0.24, wave_type="rich", decay=1.4)
        # Rising tension pad in second half
        if progress > 0.35:
            add_tone(buf, t, dur * 1.05, 110.0 * (1.0 + 0.5 * int(progress > 0.68)), None, amp=intensity * 0.12, attack=0.02, decay=0.4)

        t += dur


def save_wav(path, buf):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    peak = max((abs(x) for x in buf), default=1.0)
    scale = 0.92 / peak if peak > 0.92 else 1.0
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for x in buf:
            v = max(-32767, min(32767, int(x * scale * 32767)))
            frames.extend(struct.pack("<h", v))
        wf.writeframes(bytes(frames))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--template", default="opus_5_5_standard")
    parser.add_argument("--opening", default="true")
    parser.add_argument("--custom-bgm", default="")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    script_dir = os.path.dirname(os.path.abspath(__file__))
    tpl_path = os.path.join(os.path.dirname(script_dir), "references", "beat_templates.json")
    with open(tpl_path, encoding="utf-8") as f:
        templates = json.load(f)

    tpl = templates[args.template]
    shot_durs = tpl["shot_durations_sec"]
    has_opening = args.opening.lower() in ("true", "1", "yes")
    opening_dur = 11.17 if has_opening else 0.0
    total_dur = opening_dur + sum(shot_durs) + 0.2

    buf = [0.0] * int(total_dur * SR)

    if has_opening:
        synthesize_opening_sfx(buf)

    if args.custom_bgm and os.path.exists(args.custom_bgm):
        # Save SFX-only wav first, then mix custom BGM at 10.10s (or 0.0s) via ffmpeg
        sfx_tmp = args.out + ".sfx_tmp.wav"
        save_wav(sfx_tmp, buf)
        delay_ms = 10100 if has_opening else 0
        cmd = [
            "ffmpeg", "-y", "-i", sfx_tmp, "-i", args.custom_bgm,
            "-filter_complex", f"[1:a]adelay={delay_ms}|{delay_ms}[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=0",
            "-t", f"{total_dur:.2f}", args.out
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        os.remove(sfx_tmp)
        print(f"Mixed opening SFX + custom BGM -> {args.out} ({total_dur:.2f}s)")
    else:
        synthesize_montage_music(buf, opening_dur, shot_durs)
        save_wav(args.out, buf)
        print(f"Synthesized royalty-free track ({args.template}, opening={has_opening}) -> {args.out} ({total_dur:.2f}s)")


if __name__ == "__main__":
    main()
