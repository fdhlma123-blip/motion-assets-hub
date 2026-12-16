#!/usr/bin/env python3
"""Prepare a user-supplied narration file without generating, trimming, or time-stretching speech."""
import argparse, json, math, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS, RATE, CTA_HOLD_FRAMES = 30, 48000, 21
CANDIDATES = ("voiceover.wav", "voice.wav", "voiceover.mp3", "voice.mp3", "voiceover.m4a", "voiceover.aac")

def run(args):
    return subprocess.run(args, check=True, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

def probe_duration(path):
    raw = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)]).stdout.strip()
    return float(raw)

def scene_narration(source, path):
    match = re.search(r'narration:\s*"((?:\\.|[^"])*)"', source)
    if not match:
        raise RuntimeError("Missing narration string in " + str(path))
    return json.loads('"' + match.group(1) + '"')

def word_count(text):
    return max(1, len(re.findall(r"[\w\u0600-\u06FF]+", text, flags=re.UNICODE)))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--project", required=True)
    args = parser.parse_args()
    root = ROOT / "videos" / args.project
    source_audio = next((root / name for name in CANDIDATES if (root / name).is_file()), None)
    if source_audio is None:
        print(json.dumps({"externalVoiceover": False, "message": "No external voice file found; render SFX-only preview."}))
        return
    manifest_path = root / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    scenes = []
    for rel in manifest["scenes"]:
        scene_path = root / rel
        source = scene_path.read_text(encoding="utf-8")
        match = re.search(r"durationMs:\s*(\d+)", source)
        if not match:
            raise RuntimeError("Missing durationMs in " + str(scene_path))
        scenes.append({"path": scene_path, "source": source, "durationMs": int(match.group(1)),
                       "words": word_count(scene_narration(source, scene_path))})
    speech_seconds = probe_duration(source_audio)
    if speech_seconds <= 0:
        raise RuntimeError("External voiceover has zero duration")
    speech_frames = max(1, math.ceil(speech_seconds * FPS))
    weights = [x["words"] for x in scenes]
    total_weight = sum(weights)
    raw = [speech_frames * weight / total_weight for weight in weights]
    allocations = [max(1, math.floor(value)) for value in raw]
    while sum(allocations) < speech_frames:
        index = max(range(len(raw)), key=lambda i: raw[i] - allocations[i])
        allocations[index] += 1
    while sum(allocations) > speech_frames:
        candidates = [i for i, count in enumerate(allocations) if count > 1]
        index = min(candidates, key=lambda i: raw[i] - allocations[i])
        allocations[index] -= 1
    old_bounds, old_cursor = [], 0
    for item in scenes:
        old_bounds.append((old_cursor, old_cursor + item["durationMs"]))
        old_cursor += item["durationMs"]
    cursor_frames, records = 0, []
    for i, item in enumerate(scenes):
        frames = allocations[i] + (CTA_HOLD_FRAMES if i == len(scenes) - 1 else 0)
        duration_ms = round(frames * 1000 / FPS)
        updated = re.sub(r"durationMs:\s*\d+", "durationMs:" + str(duration_ms), item["source"], count=1)
        item["path"].write_text(updated, encoding="utf-8")
        start_ms = round(cursor_frames * 1000 / FPS)
        speech_end_ms = round((cursor_frames + allocations[i]) * 1000 / FPS)
        cursor_frames += frames
        end_ms = round(cursor_frames * 1000 / FPS)
        records.append({"scene": item["path"].stem, "defaultDurationMs": item["durationMs"],
                        "speechDurationFrames": allocations[i], "speechDurationMs": speech_end_ms - start_ms,
                        "startMs": start_ms, "speechEndMs": speech_end_ms, "endMs": end_ms,
                        "boundaryMethod": "estimated-by-script-word-count", "trimmed": False, "timeStretch": False})
    # Keep each sound attached to its original scene and map its local position proportionally.
    for event in manifest.get("audio", {}).get("events", []):
        old_at = int(event["atMs"])
        for i, (old_start, old_end) in enumerate(old_bounds):
            if old_start <= old_at < old_end:
                old_span = max(1, old_end - old_start)
                offset = min(allocations[i] - 1, round((old_at - old_start) / old_span * allocations[i]))
                event["atMs"] = round((sum(allocations[:i]) + offset) * 1000 / FPS)
                break
    voice_output = root / "voice-timeline.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(source_audio), "-af", "apad=pad_dur=0.7",
         "-ar", str(RATE), "-ac", "2", "-c:a", "pcm_s16le", str(voice_output)])
    timeline_ms = round(cursor_frames * 1000 / FPS)
    manifest["format"]["durationMs"] = timeline_ms
    manifest["audio"]["generated"]["voiceWav"] = "voice-timeline.wav"
    manifest["audio"]["timeline"] = {"mode": "external-audio-driven", "fps": FPS, "durationMs": timeline_ms,
        "voiceDurationSeconds": round(speech_seconds, 6), "ctaHoldFramesAfterSpeech": CTA_HOLD_FRAMES,
        "preserveNarration": True, "trim": False, "timeStretch": False,
        "timingAccuracy": "scene boundaries estimated by script word counts; not word-level alignment"}
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    timing = {"sourceFile": source_audio.name, "sampleRate": RATE, "channels": 2, "fps": FPS,
        "timelineDurationMs": timeline_ms, "voiceDurationSeconds": round(speech_seconds, 6), "scenes": records,
        "policy": {"preserveAllSpeech": True, "audioTrim": False, "timeStretch": False,
                   "ctaHoldFramesAfterSpeech": CTA_HOLD_FRAMES, "boundaryMethod": "estimated-by-script-word-count",
                   "wordLevelAlignment": False}}
    (root / "voiceover-timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"externalVoiceover": True, "sourceFile": source_audio.name,
        "voiceDurationSeconds": round(speech_seconds, 3), "timelineDurationMs": timeline_ms,
        "sceneCount": len(records), "trimmed": False, "timeStretch": False,
        "boundaryMethod": "estimated-by-script-word-count"}, ensure_ascii=False))

if __name__ == "__main__":
    main()
