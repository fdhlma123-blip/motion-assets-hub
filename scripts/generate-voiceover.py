#!/usr/bin/env python3
"""Generate Arabic narration per scene and mix it with the project's SFX."""
import json, re, subprocess, tempfile
from pathlib import Path
root = Path("videos/agent-cognition-lab")
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
segments = []
for rel in manifest["scenes"]:
    source = (root / rel).read_text(encoding="utf-8")
    narration = re.search(r'narration:"((?:\\.|[^"])*)"', source)
    duration = re.search(r'durationMs:(\d+)', source)
    if not narration or not duration:
        raise SystemExit("Missing narration or duration in " + rel)
    segments.append((json.loads('"' + narration.group(1) + '"'), int(duration.group(1)) / 1000))
with tempfile.TemporaryDirectory() as temp:
    temp = Path(temp)
    wavs = []
    for i, (text, seconds) in enumerate(segments):
        mp3, wav = temp / f"voice-{i}.mp3", temp / f"voice-{i}.wav"
        subprocess.run(["edge-tts", "--voice", "ar-SA-HamedNeural", "--rate", "+3%", "--text", text, "--write-media", str(mp3)], check=True)
        actual = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)], text=True).strip())
        tempo = max(.82, min(1.22, actual / (seconds * .88)))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(mp3), "-filter:a", f"atempo={tempo:.5f},apad,atrim=0:{seconds:.3f},asetpts=PTS-STARTPTS", "-ar", "48000", "-ac", "2", str(wav)], check=True)
        wavs.append(wav)
    voice = temp / "voice.wav"
    args = ["ffmpeg", "-y", "-v", "error"]
    for wav in wavs:
        args += ["-i", str(wav)]
    graph = "".join(f"[{i}:a]" for i in range(len(wavs))) + f"concat=n={len(wavs)}:v=0:a=1[out]"
    subprocess.run(args + ["-filter_complex", graph, "-map", "[out]", "-ar", "48000", "-ac", "2", str(voice)], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(voice), "-i", str(root / "sfx.wav"), "-filter_complex", "[0:a]volume=1.0[v];[1:a]volume=0.22[s];[v][s]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.92[out]", "-map", "[out]", "-ar", "48000", "-ac", "2", str(root / "final-audio.wav")], check=True)
    print(json.dumps({"voice": "ar-SA-HamedNeural", "sceneCount": len(segments), "durationSeconds": sum(x[1] for x in segments), "output": str(root / "final-audio.wav")}, ensure_ascii=False))
