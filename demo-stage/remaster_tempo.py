import json
import os
import subprocess

WORK_DIR = r"C:\Users\yashv\AppData\Local\Temp\opencode\codegeist2026_audio"
TEMPO = 1.15
SEG_IDS = [
    (1, "scene1_intro"),
    (2, "scene2_discovery"),
    (3, "scene3_blockers"),
    (4, "scene4_vault"),
    (5, "scene5_remediation"),
    (6, "scene6_marketplace"),
]


def probe_duration(path: str) -> float:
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
        ],
        text=True,
    ).strip()
    return float(out)


def main():
    seg_meta = []
    for idx, sid in SEG_IDS:
        src_wav = os.path.join(WORK_DIR, f"seg_{idx:02d}_{sid}.wav")
        fast_wav = os.path.join(WORK_DIR, f"seg_{idx:02d}_{sid}_paced.wav")
        subprocess.check_call(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                src_wav,
                "-af",
                f"atempo={TEMPO}",
                "-ar",
                "48000",
                "-ac",
                "2",
                fast_wav,
            ]
        )
        dur = probe_duration(fast_wav)
        seg_meta.append({"index": idx, "id": sid, "wav": fast_wav, "duration": round(dur, 3)})
        print(f"Paced Segment {idx} ({sid}): {dur:.2f}s")

    lead_wav = os.path.join(WORK_DIR, "pad_lead_fast.wav")
    gap_wav = os.path.join(WORK_DIR, "pad_gap_fast.wav")
    tail_wav = os.path.join(WORK_DIR, "pad_tail_fast.wav")
    for p, d in [(lead_wav, 0.35), (gap_wav, 0.35), (tail_wav, 1.00)]:
        subprocess.check_call(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=48000:cl=stereo",
                "-t",
                str(d),
                p,
            ]
        )

    concat_list_path = os.path.join(WORK_DIR, "concat_list_paced.txt")
    timeline = []
    cursor_t = 0.35

    with open(concat_list_path, "w", encoding="utf-8") as f:
        f.write(f"file '{lead_wav.replace(chr(92), '/')}'\n")
        for i, m in enumerate(seg_meta):
            t_start = round(cursor_t, 3)
            t_end = round(cursor_t + m["duration"], 3)
            timeline.append({"id": m["id"], "tStart": t_start, "tEnd": t_end, "duration": m["duration"]})
            f.write(f"file '{m['wav'].replace(chr(92), '/')}'\n")
            cursor_t += m["duration"]
            if i < len(seg_meta) - 1:
                f.write(f"file '{gap_wav.replace(chr(92), '/')}'\n")
                cursor_t += 0.35
        f.write(f"file '{tail_wav.replace(chr(92), '/')}'\n")
        cursor_t += 1.00

    raw_concat_wav = os.path.join(WORK_DIR, "voiceover_paced_raw.wav")
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            concat_list_path,
            "-c",
            "copy",
            raw_concat_wav,
        ]
    )

    pass1 = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            raw_concat_wav,
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    stderr = pass1.stderr
    stats = json.loads(stderr[stderr.rfind("{") : stderr.rfind("}") + 1])

    mastered_wav = os.path.join(WORK_DIR, "voiceover_mastered_14lufs.wav")
    loudnorm_filter = (
        f"loudnorm=I=-14:TP=-1.5:LRA=11:"
        f"measured_I={stats['input_i']}:"
        f"measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:"
        f"measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true:print_format=summary"
    )
    pass2 = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-i",
            raw_concat_wav,
            "-af",
            loudnorm_filter,
            "-ar",
            "48000",
            "-ac",
            "2",
            mastered_wav,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    for line in pass2.stderr.splitlines():
        if "Output Integrated" in line or "Output True Peak" in line:
            print("MASTERING:", line.strip())

    total_dur = round(probe_duration(mastered_wav), 3)
    timeline_doc = {
        "totalDuration": total_dur,
        "fps": 30,
        "totalFrames": int(round(total_dur * 30)),
        "masteredWav": mastered_wav,
        "scenes": timeline,
    }
    timeline_path = os.path.join(os.path.dirname(__file__), "timeline.json")
    with open(timeline_path, "w", encoding="utf-8") as tf:
        json.dump(timeline_doc, tf, indent=2)

    print(f"TOTAL_DURATION={total_dur:.2f}s ({timeline_doc['totalFrames']} frames @ 30fps)")


if __name__ == "__main__":
    main()
