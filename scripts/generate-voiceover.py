#!/usr/bin/env python3
"""Generate lossless-in-content Arabic narration and an audio-driven scene timeline.

Spoken audio is never time-stretched or trimmed. Scene durations are rounded up to
whole video frames; silence is appended after each complete utterance.
"""
import argparse, json, math, re, subprocess, tempfile, wave
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--project", default="agent-cognition-lab")
ARGS = parser.parse_args()
if not re.fullmatch(r"[A-Za-z0-9._-]+", ARGS.project):
    raise SystemExit("Invalid project name")
ROOT = Path("videos") / ARGS.project
RATE, CHANNELS, FPS = 48000, 2, 30
BREATH_FRAMES = None
CTA_HOLD_FRAMES = None
VOICE = "ar-SA-HamedNeural"

def run(args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

def probe_duration(path):
    raw = run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(path)]).stdout.strip()
    return float(raw)

def write_silence(path, seconds):
    frames = round(seconds * RATE)
    with wave.open(str(path),"wb") as f:
        f.setnchannels(CHANNELS); f.setsampwidth(2); f.setframerate(RATE)
        chunk = b"\0" * (min(frames, RATE) * CHANNELS * 2)
        left = frames
        while left:
            count = min(left, RATE)
            f.writeframes(chunk[:count * CHANNELS * 2])
            left -= count
    return frames / RATE

def replace_caption_times(source, speech_seconds, scene_seconds, rel):
    match = re.search(r'captions:(\[[\s\S]*?\])', source)
    if not match:
        raise RuntimeError(f"Captions array missing in {rel}")
    ratio = speech_seconds / scene_seconds
    def retime(m):
        start, end = float(m.group(1)), float(m.group(2))
        if start < 0 or end <= start or end > 1.000001:
            raise RuntimeError(f"Caption fractions must be within 0..1 in {rel}: {start}..{end}")
        return f"start:{start*ratio:.8f},end:{end*ratio:.8f}"
    updated, count = re.subn(r'start:(\d+(?:\.\d+)?|\.\d+),end:(\d+(?:\.\d+)?|\.\d+)', retime, match.group(1))
    if count == 0:
        raise RuntimeError(f"No caption timing pairs found in {rel}")
    return source[:match.start(1)] + updated + source[match.end(1):], count

manifest_path = ROOT / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
BREATH_FRAMES = int(manifest.get("audio", {}).get("timeline", {}).get("breathFrames", 5))
CTA_HOLD_FRAMES = int(manifest.get("audio", {}).get("timeline", {}).get("ctaHoldFramesAfterSpeech", 21))
if not 1 <= BREATH_FRAMES <= 24 or not 12 <= CTA_HOLD_FRAMES <= 36:
    raise SystemExit("Breath/CTA frame settings are outside safe limits")
scene_records, voice_parts = [], []
cursor_ms = 0

with tempfile.TemporaryDirectory() as td:
    temp = Path(td)
    for index, rel in enumerate(manifest["scenes"]):
        scene_path = ROOT / rel
        source = scene_path.read_text(encoding="utf-8")
        narration_match = re.search(r'narration:"((?:\\.|[^"])*)"', source)
        duration_match = re.search(r'durationMs:(\d+)', source)
        if not narration_match or not duration_match:
            raise RuntimeError(f"Missing narration/durationMs in {scene_path}")
        narration = json.loads('"' + narration_match.group(1) + '"')
        default_ms = int(duration_match.group(1))
        mp3, speech_wav = temp/f"voice-{index:02d}.mp3", temp/f"speech-{index:02d}.wav"
        run(["edge-tts","--voice",VOICE,"--rate","+0%","--text",narration,"--write-media",str(mp3)])
        source_seconds = probe_duration(mp3)
        # Decode/resample only. No atempo and no atrim: all generated speech is retained.
        run(["ffmpeg","-y","-v","error","-i",str(mp3),"-ar",str(RATE),"-ac",str(CHANNELS),"-c:a","pcm_s16le",str(speech_wav)])
        speech_seconds = probe_duration(speech_wav)
        if speech_seconds <= 0:
            raise RuntimeError(f"Empty narration segment: {rel}")

        is_last = index == len(manifest["scenes"]) - 1
        tail_frames = CTA_HOLD_FRAMES if is_last else BREATH_FRAMES
        target_frames = math.ceil((speech_seconds + tail_frames/FPS) * FPS - 1e-9)
        scene_seconds = target_frames / FPS
        silence_seconds = scene_seconds - speech_seconds
        if silence_seconds + 1e-6 < tail_frames/FPS:
            target_frames += 1
            scene_seconds = target_frames/FPS
            silence_seconds = scene_seconds-speech_seconds
        scene_ms = round(scene_seconds*1000)
        speech_ms = round(speech_seconds*1000)
        source, caption_count = replace_caption_times(source,speech_seconds,scene_seconds,rel)
        source = re.sub(r'durationMs:\d+',f'durationMs:{scene_ms}',source,count=1)
        scene_path.write_text(source,encoding="utf-8")

        silence = temp/f"silence-{index:02d}.wav"
        write_silence(silence,silence_seconds)
        voice_parts.extend([speech_wav,silence])
        start_ms = cursor_ms
        scene_records.append({
            "scene":Path(rel).stem,
            "narration":narration,
            "defaultDurationMs":default_ms,
            "sourceAudioDurationSeconds":round(source_seconds,6),
            "speechAudioDurationSeconds":round(speech_seconds,6),
            "speechDurationMs":speech_ms,
            "silenceAfterSpeechMs":round(silence_seconds*1000),
            "requiredBreathOrCtaHoldMs":round(tail_frames/FPS*1000),
            "finalSceneDurationMs":scene_ms,
            "startMs":start_ms,
            "speechEndMs":start_ms+speech_ms,
            "endMs":start_ms+scene_ms,
            "captionIntervals":caption_count,
            "timeStretch":False,
            "trimmed":False
        })
        cursor_ms += scene_ms

    concat_list = temp/"voice-concat.txt"
    concat_list.write_text("".join(f"file '{p.resolve()}'\n" for p in voice_parts),encoding="utf-8")
    voice_output = ROOT/"voice-timeline.wav"
    run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(concat_list),"-c:a","pcm_s16le","-ar",str(RATE),"-ac",str(CHANNELS),str(voice_output)])

# Shift existing SFX events with their owning scene when earlier narration expands.
original_cursor = 0
for event in manifest.get("audio", {}).get("events", []):
    old_at = int(event["atMs"])
    owner = None
    for record in scene_records:
        default_end = original_cursor + record["defaultDurationMs"]
        if original_cursor <= old_at < default_end:
            owner = record
            local_offset = old_at - original_cursor
            break
        original_cursor = default_end
    original_cursor = 0
    if owner is not None:
        event["atMs"] = owner["startMs"] + min(local_offset, max(0, owner["finalSceneDurationMs"] - 100))

voice_duration = probe_duration(voice_output)
expected_seconds = cursor_ms/1000
if abs(voice_duration-expected_seconds) > 0.025:
    raise RuntimeError(f"Voice timeline duration mismatch: {voice_duration:.6f} != {expected_seconds:.6f}")

manifest["format"]["durationMs"] = cursor_ms
manifest["audio"]["generated"]["voiceWav"] = "voice-timeline.wav"
manifest["audio"]["timeline"] = {
    "mode":"audio-driven",
    "fps":FPS,
    "breathFrames":BREATH_FRAMES,
    "ctaHoldFramesAfterSpeech":CTA_HOLD_FRAMES,
    "durationMs":cursor_ms,
    "voiceDurationSeconds":round(voice_duration,6),
    "timingLog":"voiceover-timing.json"
}
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
(ROOT/"voiceover-timing.json").write_text(json.dumps({
    "voice":VOICE,"sampleRate":RATE,"channels":CHANNELS,"fps":FPS,
    "timelineDurationMs":cursor_ms,"voiceTimelineDurationSeconds":round(voice_duration,6),
    "scenes":scene_records,
    "policy":{"timeStretch":False,"audioTrim":False,"preserveAllSpeech":True,"sceneDurationSource":"decoded speech duration","breathFrames":BREATH_FRAMES,"breathMs":round(BREATH_FRAMES/FPS*1000),"ctaHoldAfterLastSpeechMs":round(CTA_HOLD_FRAMES/FPS*1000)}
},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps({"sceneCount":len(scene_records),"durationSeconds":round(voice_duration,3),
                  "voiceOutput":str(voice_output),"timingLog":str(ROOT/"voiceover-timing.json"),
                  "trimmed":False,"timeStretch":False,"scenes":scene_records},ensure_ascii=False))
