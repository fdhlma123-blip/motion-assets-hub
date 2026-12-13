#!/usr/bin/env python3
"""Audio-driven Arabic narration timeline. Never trims or time-stretches spoken audio."""
import json, math, re, subprocess, tempfile, wave, struct
from pathlib import Path

ROOT = Path("videos/agent-cognition-lab")
RATE, CHANNELS = 48000, 2
BREATH_MS = 250
CTA_HOLD_MS = 2000
VOICE = "ar-SA-HamedNeural"

def run(args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

def probe_duration(path):
    value = run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(path)]).stdout.strip()
    return float(value)

def write_silence(path, milliseconds):
    frames = round(milliseconds * RATE / 1000)
    with wave.open(str(path),"wb") as f:
        f.setnchannels(CHANNELS); f.setsampwidth(2); f.setframerate(RATE)
        silence = b"\0" * (frames * CHANNELS * 2)
        f.writeframes(silence)
    return frames / RATE

def probe_loudness(path):
    result = subprocess.run(["ffmpeg","-hide_banner","-i",str(path),"-af","loudnorm=I=-15:TP=-1:LRA=7:print_format=json","-f","null","-"],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,check=True)
    a = re.search(r'"input_i"\s*:\s*"([^"]+)"',result.stderr)
    b = re.search(r'"input_tp"\s*:\s*"([^"]+)"',result.stderr)
    if not a or not b: raise RuntimeError("Could not parse loudnorm measurement")
    return float(a.group(1)), float(b.group(1))

manifest_path = ROOT / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
scene_records = []
with tempfile.TemporaryDirectory() as td:
    temp = Path(td)
    voice_parts = []
    cursor_ms = 0
    for index, rel in enumerate(manifest["scenes"]):
        scene_path = ROOT / rel
        source = scene_path.read_text(encoding="utf-8")
        narration_match = re.search(r'narration:"((?:\\.|[^"])*)"',source)
        duration_match = re.search(r'durationMs:(\d+)',source)
        if not narration_match or not duration_match:
            raise SystemExit("Missing narration/durationMs in " + str(scene_path))
        narration = json.loads('"' + narration_match.group(1) + '"')
        default_ms = int(duration_match.group(1))
        mp3, wav = temp/f"voice-{index:02d}.mp3", temp/f"voice-{index:02d}.wav"
        run(["edge-tts","--voice",VOICE,"--rate","+0%","--text",narration,"--write-media",str(mp3)])
        original_seconds = probe_duration(mp3)
        # No atempo, no atrim: decode/resample only. Spoken content remains intact.
        run(["ffmpeg","-y","-v","error","-i",str(mp3),"-ar",str(RATE),"-ac",str(CHANNELS),"-c:a","pcm_s16le",str(wav)])
        processed_seconds = probe_duration(wav)
        speech_ms = math.ceil(processed_seconds * 1000)
        tail_ms = CTA_HOLD_MS if index == len(manifest["scenes"])-1 else BREATH_MS
        scene_ms = speech_ms + tail_ms
        # Scene duration is audio-derived; captions use the speech-only portion.
        source = re.sub(r'durationMs:\d+',f'durationMs:{scene_ms}',source,count=1)
        captions_match = re.search(r'captions:(\[[\s\S]*?\])',source)
        if captions_match:
            ratio = speech_ms / scene_ms
            def retime_caption(match):
                start = round(float(match.group(1)) * ratio, 6)
                end = round(float(match.group(2)) * ratio, 6)
                return f"start:{start:g},end:{end:g}"
            retimed = re.sub(r'start:(\d+(?:\.\d+)?|\.\d+),end:(\d+(?:\.\d+)?|\.\d+)',retime_caption,captions_match.group(1))
            if retimed == captions_match.group(1):
                raise SystemExit(f"No valid caption intervals found in {rel}")
            source = source[:captions_match.start(1)] + retimed + source[captions_match.end(1):]
        scene_path.write_text(source,encoding="utf-8")
        voice_parts.append(wav)
        silence = temp/f"silence-{index:02d}.wav"
        write_silence(silence,tail_ms)
        voice_parts.append(silence)
        scene_records.append({
            "scene": Path(rel).stem, "defaultDurationMs": default_ms,
            "sourceAudioDurationSeconds": round(original_seconds,3),
            "processedAudioDurationSeconds": round(processed_seconds,3),
            "speechDurationMs": speech_ms, "breathOrCtaHoldMs": tail_ms,
            "finalSceneDurationMs": scene_ms, "startMs": cursor_ms,
            "speechEndMs": cursor_ms+speech_ms, "endMs": cursor_ms+scene_ms,
            "speedFactor": 1.0, "trimmed": False
        })
        cursor_ms += scene_ms

    concat_list = temp/"voice-concat.txt"
    concat_list.write_text("".join(f"file '{p.resolve()}'\n" for p in voice_parts),encoding="utf-8")
    voice = temp/"voice-timeline.wav"
    run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(concat_list),"-c:a","pcm_s16le","-ar",str(RATE),"-ac",str(CHANNELS),str(voice)])
    voice_duration = probe_duration(voice)
    manifest["format"]["durationMs"] = cursor_ms
    manifest["audio"]["timeline"] = {
        "mode":"audio-driven","breathMs":BREATH_MS,"ctaHoldAfterSpeechMs":CTA_HOLD_MS,
        "durationMs":cursor_ms,"voiceDurationSeconds":round(voice_duration,3),
        "timingLog":"voiceover-timing.json"
    }
    manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    (ROOT/"voiceover-timing.json").write_text(json.dumps({
        "voice":VOICE,"sampleRate":RATE,"channels":CHANNELS,
        "timelineDurationMs":cursor_ms,"voiceTimelineDurationSeconds":round(voice_duration,3),
        "scenes":scene_records,"policy":{"timeStretch":False,"audioTrim":False,"preserveAllSpeech":True}
    },ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

    # SFX must be synthesized only after audio-driven scene durations are written.
    subprocess.run(["python3","scripts/generate-sfx.py","--project","agent-cognition-lab"],check=True)
    mixed = ROOT/"final-audio.wav"
    run(["ffmpeg","-y","-v","error","-i",str(voice),"-i",str(ROOT/"sfx.wav"),
         "-filter_complex","[0:a]volume=1.0[v];[1:a]volume=0.16[s];[v][s]amix=inputs=2:duration=longest:dropout_transition=0,loudnorm=I=-15:TP=-1.0:LRA=7:linear=true[out]",
         "-map","[out]","-ar",str(RATE),"-ac",str(CHANNELS),str(mixed)])
    integrated, peak = probe_loudness(mixed)
    if not (-16.0 <= integrated <= -14.0):
        raise SystemExit(f"Integrated loudness outside required range: {integrated} LUFS")
    if peak > -0.8 or peak < -1.3:
        raise SystemExit(f"True peak outside -1 dBTP tolerance: {peak} dBTP")
    final_duration = probe_duration(mixed)
    if abs(final_duration - cursor_ms/1000) > 0.04:
        raise SystemExit(f"Audio timeline mismatch: {final_duration}s vs {cursor_ms/1000}s")
    print(json.dumps({
        "voice":VOICE,"sceneCount":len(scene_records),"durationSeconds":round(final_duration,3),
        "integratedLufs":integrated,"truePeakDbtp":peak,"output":str(mixed),
        "timingLog":str(ROOT/"voiceover-timing.json"),"trimmed":False,
        "scenes":scene_records
    },ensure_ascii=False))
