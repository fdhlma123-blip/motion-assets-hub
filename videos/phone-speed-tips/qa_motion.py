#!/usr/bin/env python3
"""Project-specific final MP4, narration-integrity, loudness, and motion QA."""
import json, re, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parent
VIDEO = ROOT / "out.mp4"
def run(args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
def probe():
    return json.loads(run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(VIDEO)]).stdout)
def main():
    assert VIDEO.is_file() and VIDEO.stat().st_size > 100_000, "Final MP4 missing or unexpectedly small"
    d=probe()
    v=next(x for x in d["streams"] if x.get("codec_type")=="video")
    a=next(x for x in d["streams"] if x.get("codec_type")=="audio")
    assert (v["codec_name"],v["width"],v["height"],v["pix_fmt"],v["r_frame_rate"])==("h264",1080,1920,"yuv420p","30/1"), v
    assert (a["codec_name"],a["sample_rate"],a["channels"])==("aac","48000",2), a
    duration=float(d["format"]["duration"])
    timing=json.loads((ROOT/"voiceover-timing.json").read_text(encoding="utf-8"))
    manifest=json.loads((ROOT/"manifest.json").read_text(encoding="utf-8"))
    assert abs(duration-timing["timelineDurationMs"]/1000)<0.12, (duration,timing["timelineDurationMs"])
    assert timing["policy"]["preserveAllSpeech"] and not timing["policy"]["audioTrim"] and not timing["policy"]["timeStretch"]
    assert len(timing["scenes"])==5 and all(not s["trimmed"] and not s["timeStretch"] for s in timing["scenes"])
    assert all(s["speechDurationMs"] <= s["finalSceneDurationMs"] for s in timing["scenes"])
    assert all(timing["scenes"][i]["endMs"]==timing["scenes"][i+1]["startMs"] for i in range(4))
    for rec, rel in zip(timing["scenes"], manifest["scenes"]):
        src=(ROOT/rel).read_text(encoding="utf-8")
        m=re.search(r'narration:"((?:\\.|[^"])*)"',src)
        assert m, "Missing source narration in "+rel
        spoken=json.loads('"'+m.group(1)+'"')
        assert rec.get("narration")==spoken, "Narration source mismatch: "+rel
    log=run(["ffmpeg","-hide_banner","-i",str(VIDEO),"-af","loudnorm=I=-14.2:TP=-1:LRA=7:print_format=json","-f","null","-"]).stderr
    m=re.search(r'\{\s*\n\s*"input_i"[\s\S]*?\}',log)
    assert m, "Could not measure integrated loudness"
    loud=json.loads(m.group(0))
    lufs=float(loud["input_i"]); peak=float(loud["input_tp"])
    assert -14.5 <= lufs <= -14.0, "Integrated loudness outside -14 to -14.5 LUFS: "+str(lufs)
    assert peak <= -1.0, "True peak exceeds -1 dBTP: "+str(peak)
    with tempfile.TemporaryDirectory() as td:
        pattern=str(Path(td)/"frame-%04d.png")
        run(["ffmpeg","-v","error","-i",str(VIDEO),"-vf","fps=2,scale=54:96:flags=area","-vsync","0",pattern])
        frames=sorted(Path(td).glob("frame-*.png"))
        assert len(frames)>=8, "Not enough motion samples"
        diffs=[]
        for x,y in zip(frames,frames[1:]):
            aimg=Image.open(x).convert("RGB").crop((8,28,46,78))
            bimg=Image.open(y).convert("RGB").crop((8,28,46,78))
            diffs.append(ImageStat.Stat(ImageChops.difference(aimg,bimg)).mean[0])
        for i in range(max(0,len(diffs)-3)):
            window=diffs[i:i+4]
            assert not all(x < 0.08 for x in window), "Potential dead hold longer than 2 seconds near "+str(i*.5)+"s"
        motion_sample_count=len(frames)
    visual=json.loads((ROOT/"visual-qa.json").read_text(encoding="utf-8"))
    assert visual["checks"]["rtlApplied"] and visual["checks"]["customDirectorActive"]
    font=visual.get("typographyAudit") or {}
    assert font.get("fontFamily")=="IBM Plex Sans Arabic" and font.get("ready") and font.get("available"), font
    assert visual["checks"]["geometryAvailable"] and visual["checks"]["contactSheetGenerated"]
    assert visual["humanQaStatus"]=="pending-human-qa"
    report={
      "project":"phone-speed-tips","status":"automated-qa-passed-pending-human-listening",
      "durationSeconds":round(duration,3),"dimensions":"1080x1920","fps":30,
      "fontFamily":"IBM Plex Sans Arabic","direction":"rtl","lineHeight":1.45,"letterSpacing":0,
      "videoCodec":"h264","pixelFormat":"yuv420p","videoBitrateKbps":round(int(d["format"].get("bit_rate",0))/1000,1),
      "audioCodec":"aac","sampleRate":48000,"channels":2,"integratedLufs":round(lufs,2),"truePeakDbtp":round(peak,2),
      "speechSegments":len(timing["scenes"]),"speechPreserved":True,"audioTrim":False,"timeStretch":False,
      "breathFrames":timing["policy"]["breathFrames"],"motionSamples":motion_sample_count,"deadHoldWindowSeconds":2,
      "pronunciation":"Edge TTS source text fully synthesized and preserved; human listening is still required for phonetic approval",
      "humanQaStatus":"pending-human-qa"
    }
    (ROOT/"phone-speed-tips-qa.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False))
if __name__=="__main__": main()
