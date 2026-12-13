#!/usr/bin/env python3
"""Generate original, license-clean motion-graphics SFX from synthesized waveforms."""
import argparse, json, math, random, struct, subprocess, wave
from pathlib import Path

def envelope(t, duration, attack=0.012, release=0.10):
    return min(1.0, t/max(attack, 1e-6), max(0.0, (duration-t)/max(release, 1e-6)))

def synth(kind, duration, rate, gain, seed):
    rng = random.Random(seed)
    count = max(1, int(duration * rate))
    out = [0.0] * count
    phase = 0.0
    lp = 0.0
    for i in range(count):
        t = i / rate
        env = envelope(t, duration, 0.008 if kind == "pop" else 0.025, 0.16 if kind == "whoosh" else 0.12)
        if kind == "whoosh":
            noise = rng.uniform(-1.0, 1.0)
            lp += 0.105 * (noise - lp)
            sweep = 0.65 + 0.35 * math.sin(math.pi * min(1.0, t/duration))
            tone = math.sin(2*math.pi*(115 + 90*t/duration)*t) * 0.10
            value = (lp * 0.72 + tone) * env * sweep
        elif kind == "pop":
            freq = 210 * math.exp(-5.0*t) + 68
            phase += 2*math.pi*freq/rate
            value = (math.sin(phase) * 0.78 + math.sin(phase*2.01)*0.16) * env
        elif kind == "click":
            freq = 980 * math.exp(-22.0*t) + 180
            phase += 2*math.pi*freq/rate
            value = (math.sin(phase)*0.62 + math.sin(phase*2.7)*0.12) * env
        elif kind == "typing":
            noise = rng.uniform(-1.0,1.0)
            lp += 0.24 * (noise-lp)
            gate = 1.0 if int(t*34)%3==0 else 0.18
            value = lp * gate * env * 0.72
        elif kind == "chime":
            value = sum(a * math.sin(2*math.pi*f*t) for f,a in ((660,.55),(990,.27),(1320,.12)))
            value *= math.exp(-3.7*t) * env
        else:
            raise ValueError("Unsupported SFX type: " + kind)
        out[i] = max(-0.95, min(0.95, value * gain))
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    args = ap.parse_args()
    root = Path("videos") / args.project
    manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    audio = manifest.get("audio")
    if not audio:
        raise SystemExit("manifest.audio is required")
    rate = int(audio.get("sampleRate", 48000))
    channels = int(audio.get("channels", 2))
    if rate != 48000 or channels != 2:
        raise SystemExit("SFX master must be stereo 48 kHz")
    scene_modules = []
    for rel in manifest["scenes"]:
        source = (root / rel).read_text(encoding="utf-8")
        import re
        match = re.search(r"durationMs\s*:\s*(\d+)", source)
        if not match:
            raise SystemExit("Cannot read durationMs from " + rel)
        scene_modules.append(int(match.group(1)))
    timeline_ms = sum(scene_modules)
    frames = int(math.ceil(timeline_ms * rate / 1000))
    mix = [0.0] * frames
    events = audio.get("events", [])
    for index, event in enumerate(events):
        at = int(event["atMs"])
        kind = event["type"]
        duration = {"whoosh":0.42, "pop":0.18, "click":0.055, "typing":0.24, "chime":0.95}.get(kind)
        if duration is None:
            raise SystemExit("Unknown SFX type: " + kind)
        if at < 0 or at >= timeline_ms:
            raise SystemExit(f"Event outside timeline: {event.get('id')}")
        event_gain = float(event.get("gain", 0.25)) * (0.70 if kind == "pop" else 1.0)
        samples = synth(kind, duration, rate, event_gain*float(audio.get("masterGain", 0.42)), index+2026)
        start = int(at * rate / 1000)
        for j, value in enumerate(samples):
            if start+j < frames:
                mix[start+j] += value
    # Smooth cosine fade over the final 500ms of the complete SFX bed.
    fade_samples = min(frames, int(0.5 * rate))
    fade_start = frames - fade_samples
    if fade_samples:
        for i in range(fade_start, frames):
            p = (i - fade_start) / max(1, fade_samples - 1)
            mix[i] *= 0.5 * (1.0 + math.cos(math.pi * p))
    peak = max((abs(x) for x in mix), default=0.0)
    if peak > 0.92:
        scale = 0.92 / peak
        mix = [x*scale for x in mix]
    wav_path = root / audio.get("generated", {}).get("wav", "sfx.wav")
    aac_path = root / audio.get("generated", {}).get("aac", "sfx.aac")
    wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(rate)
        pcm = bytearray()
        for value in mix:
            sample = int(max(-1.0, min(1.0, value)) * 32767)
            pcm.extend(struct.pack("<hh", sample, sample))
        wf.writeframes(pcm)
    subprocess.run(["ffmpeg","-y","-v","error","-i",str(wav_path),"-c:a","aac","-b:a","128k","-ar","48000","-ac","2",str(aac_path)],check=True)
    print(json.dumps({"wav":str(wav_path),"aac":str(aac_path),"durationMs":timeline_ms,"sampleRate":rate,"channels":channels,"events":len(events),"peak":round(max(abs(x) for x in mix),4)},ensure_ascii=False))

if __name__ == "__main__":
    main()
