import asyncio
import json
import os
import subprocess
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"
RATE = "+2%"

SEGMENTS = [
    {
        "id": "scene1_intro",
        "text": (
            "In modern software teams, release sign-off happens inside Jira, while code reality lives across scattered GitHub pull requests. "
            "A release ticket can look ready to ship, until an unnoticed merge conflict, an unmerged draft, or a pull request stale for over forty-eight hours breaks the release cut. "
            "Meet PR Staleness and Release Readiness Guard, built natively on Atlassian Forge for Codegeist twenty twenty-six."
        ),
    },
    {
        "id": "scene2_discovery",
        "text": (
            "The moment an engineer opens any Jira issue, such as PAY 418, our native Forge UI Kit issue panel queries Jira's REST v3 API with least-privilege read access. "
            "Without manual webhooks or external databases, it parses both the issue description and the entire comment thread, deduplicating up to eight linked GitHub pull requests across microservices."
        ),
    },
    {
        "id": "scene3_blockers",
        "text": (
            "Instead of a passive list of links, release leads get an immediate shipping verdict: three blocking pull requests. "
            "While ledger core is cleanly merged, checkout engine has an active merge conflict across fourteen files. "
            "Billing webhooks has been open without updates for sixty-four hours, breaching our forty-eight-hour staleness threshold, and audit exporter remains in draft, complete with live line-diff blast radius badges."
        ),
    },
    {
        "id": "scene4_vault",
        "text": (
            "Public repositories work out of the box with zero configuration. "
            "For private enterprise repositories like PAY 419, where GitHub initially returns unreachable, clicking Connect Private Repo opens an inline vault powered by Atlassian Forge Key-Value Secret Storage. "
            "Saving a fine-grained, read-only GitHub token encrypts it strictly inside the customer's Atlassian Cloud tenant, immediately authenticating the audit with zero external backend servers."
        ),
    },
    {
        "id": "scene5_remediation",
        "text": (
            "Back on PAY 418, once developers rebase the checkout engine conflict and merge the remaining pull requests, clicking Refresh inside Jira re-audits GitHub in real time. "
            "Every pull request flips to Merged, the issue verdict turns green, Ready to Release, and the release lead transitions the Jira issue with total confidence."
        ),
    },
    {
        "id": "scene6_marketplace",
        "text": (
            "Running one hundred percent serverless on Forge Node twenty-two with native UI Kit React and built-in Atlassian Marketplace Standard Licensing, "
            "the app enforces seamless thirty-day trial checks and has already been submitted for listing on the Atlassian Marketplace. "
            "Install it in sixty seconds via our Forge sharing link, paste any GitHub pull request into Jira, and ship with confidence."
        ),
    },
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


async def synth_with_retry(text: str, out_mp3: str):
    for attempt in range(1, 5):
        try:
            comm = edge_tts.Communicate(text, VOICE, rate=RATE, receive_timeout=30)
            await comm.save(out_mp3)
            if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 2000:
                return
        except Exception as exc:
            print(f"  Retry {attempt} after {type(exc).__name__}: {exc}")
            await asyncio.sleep(1.5 * attempt)
    raise RuntimeError(f"Failed to synthesize {out_mp3}")


async def synthesize_all(work_dir: str):
    os.makedirs(work_dir, exist_ok=True)
    seg_meta = []

    for idx, seg in enumerate(SEGMENTS, start=1):
        mp3_path = os.path.join(work_dir, f"seg_{idx:02d}_{seg['id']}.mp3")
        wav_path = os.path.join(work_dir, f"seg_{idx:02d}_{seg['id']}.wav")
        await synth_with_retry(seg["text"], mp3_path)

        subprocess.check_call(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                mp3_path,
                "-af",
                "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-50dB,areverse",
                "-ar",
                "48000",
                "-ac",
                "2",
                wav_path,
            ]
        )
        dur = probe_duration(wav_path)
        seg_meta.append(
            {
                "index": idx,
                "id": seg["id"],
                "wav": wav_path,
                "duration": round(dur, 3),
                "text": seg["text"],
            }
        )
        print(f"Segment {idx} ({seg['id']}): {dur:.2f}s")

    lead_wav = os.path.join(work_dir, "pad_lead.wav")
    gap_wav = os.path.join(work_dir, "pad_gap.wav")
    tail_wav = os.path.join(work_dir, "pad_tail.wav")
    for p, d in [(lead_wav, 0.45), (gap_wav, 0.45), (tail_wav, 1.10)]:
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

    concat_list_path = os.path.join(work_dir, "concat_list.txt")
    timeline = []
    cursor_t = 0.45

    with open(concat_list_path, "w", encoding="utf-8") as f:
        f.write(f"file '{lead_wav.replace(chr(92), '/')}'\n")
        for i, m in enumerate(seg_meta):
            t_start = round(cursor_t, 3)
            t_end = round(cursor_t + m["duration"], 3)
            timeline.append(
                {
                    "id": m["id"],
                    "tStart": t_start,
                    "tEnd": t_end,
                    "duration": m["duration"],
                }
            )
            f.write(f"file '{m['wav'].replace(chr(92), '/')}'\n")
            cursor_t += m["duration"]
            if i < len(seg_meta) - 1:
                f.write(f"file '{gap_wav.replace(chr(92), '/')}'\n")
                cursor_t += 0.45
        f.write(f"file '{tail_wav.replace(chr(92), '/')}'\n")
        cursor_t += 1.10

    raw_concat_wav = os.path.join(work_dir, "voiceover_raw.wav")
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
    json_start = stderr.rfind("{")
    json_end = stderr.rfind("}") + 1
    stats = json.loads(stderr[json_start:json_end])

    mastered_wav = os.path.join(work_dir, "voiceover_mastered_14lufs.wav")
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
    print(f"Wrote {timeline_path}")


if __name__ == "__main__":
    temp_audio_dir = r"C:\Users\yashv\AppData\Local\Temp\opencode\codegeist2026_audio"
    asyncio.run(synthesize_all(temp_audio_dir))
