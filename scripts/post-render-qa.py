#!/usr/bin/env python3
"""Post-render technical QA and per-scene contact sheet generation.

This script analyzes the final MP4. It never edits the video or trims audio.
Style history is updated only when --approve-style is explicitly supplied after
human review of the rendered result.
"""
from __future__ import annotations

import argparse
import json
import math
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError as exc:
    raise SystemExit("Pillow is required for contact-sheet composition (install python3-pil)") from exc

ROOT = Path(__file__).resolve().parents[1]


def run(args: list[str], *, capture: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(args, check=True, text=True, stdout=subprocess.PIPE if capture else None,
                          stderr=subprocess.PIPE if capture else None)


def probe_json(path: Path, entries: str, select: str | None = None) -> dict:
    args = ["ffprobe", "-v", "error"]
    if select:
        args += ["-select_streams", select]
    args += ["-show_entries", entries, "-of", "json", str(path)]
    return json.loads(run(args).stdout)


def media_duration(path: Path) -> float:
    value = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                 "-of", "default=nw=1:nk=1", str(path)]).stdout.strip()
    return float(value)


def load_scene_timing(project_root: Path, manifest: dict, video_seconds: float) -> list[dict]:
    timing_file = project_root / "voiceover-timing.json"
    if timing_file.exists():
        data = json.loads(timing_file.read_text(encoding="utf-8"))
        scenes = data.get("scenes", [])
        normalized = []
        for index, item in enumerate(scenes):
            start = float(item.get("startMs", item.get("start_ms", 0))) / 1000
            end = float(item.get("endMs", item.get("end_ms", 0))) / 1000
            if end <= start:
                continue
            normalized.append({"id": item.get("id", item.get("scene", f"scene-{index+1}")),
                               "start": start, "end": end, "source": "voiceover-timing.json"})
        if normalized:
            return normalized

    cursor = 0.0
    result = []
    for index, rel in enumerate(manifest.get("scenes", [])):
        scene_path = project_root / rel
        source = scene_path.read_text(encoding="utf-8")
        match = re.search(r"\bdurationMs\s*:\s*(\d+(?:\.\d+)?)", source)
        if not match:
            raise RuntimeError(f"Cannot determine durationMs for scene: {scene_path}")
        duration = float(match.group(1)) / 1000
        scene_id = re.search(r"\bid\s*:\s*['\"]([^'\"]+)", source)
        result.append({"id": scene_id.group(1) if scene_id else scene_path.stem,
                       "start": cursor, "end": cursor + duration, "source": "scene-module"})
        cursor += duration
    if not result:
        raise RuntimeError("No scene timing available in manifest or scene modules")
    if abs(cursor - video_seconds) > max(0.5, len(result) * 0.08):
        raise RuntimeError(
            f"Scene duration sum ({cursor:.3f}s) does not match encoded video ({video_seconds:.3f}s); "
            "provide voiceover-timing.json or reconcile scene durations."
        )
    return result


def extract_frame(video: Path, timestamp: float, destination: Path) -> None:
    safe_time = max(0.0, timestamp)
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{safe_time:.4f}",
         "-i", str(video), "-frames:v", "1", "-vf", "scale=640:640:force_original_aspect_ratio=decrease",
         "-update", "1", str(destination)])


def create_contact_sheet(video: Path, project_root: Path, scenes: list[dict]) -> list[dict]:
    temp = project_root / ".qa-contact-frames"
    temp.mkdir(exist_ok=True)
    samples = []
    for scene_index, scene in enumerate(scenes):
        start, end = float(scene["start"]), float(scene["end"])
        span = max(0.0, end - start)
        stamps = [start + min(0.08, span * 0.08), (start + end) / 2,
                  max(start, end - min(0.08, span * 0.08))]
        for point, timestamp in zip(("start", "middle", "end"), stamps):
            frame_path = temp / f"{scene_index:03d}-{point}.png"
            extract_frame(video, timestamp, frame_path)
            if not frame_path.exists() or frame_path.stat().st_size == 0:
                raise RuntimeError(f"Failed to extract {point} frame for {scene['id']}")
            samples.append({"scene": scene["id"], "point": point, "timestampSeconds": round(timestamp, 3),
                            "file": frame_path})

    columns = 3
    cell_w, image_h, label_h, margin = 640, 360, 42, 18
    rows = math.ceil(len(samples) / columns)
    sheet = Image.new("RGB", (columns * cell_w, rows * (image_h + label_h)), "#111827")
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    except OSError:
        font = ImageFont.load_default()

    for index, item in enumerate(samples):
        image = Image.open(item["file"]).convert("RGB")
        image.thumbnail((cell_w, image_h), Image.Resampling.LANCZOS)
        x, y = (index % columns) * cell_w, (index // columns) * (image_h + label_h)
        px, py = x + (cell_w - image.width) // 2, y + (image_h - image.height) // 2
        sheet.paste(image, (px, py))
        label = f"{item['scene']} | {item['point']} | {item['timestampSeconds']:.2f}s"
        draw.text((x + margin, y + image_h + 8), label[:82], fill="#F9FAFB", font=font)
    output = project_root / "contact-sheet.png"
    sheet.save(output, format="PNG", optimize=True)
    return [{"scene": x["scene"], "point": x["point"], "timestampSeconds": x["timestampSeconds"]}
            for x in samples]


def audio_analysis(video: Path, audio_expected: bool, has_voiceover: bool, timing_data: dict | None) -> dict:
    streams = probe_json(video, "stream=codec_type,codec_name,sample_rate,channels,duration")
    audio_streams = [s for s in streams.get("streams", []) if s.get("codec_type") == "audio"]
    if not audio_streams:
        if audio_expected:
            raise RuntimeError("The project expects audio, but final MP4 has no audio stream")
        return {"present": False, "voiceoverExpected": False, "status": "not-applicable"}

    raw_audio_duration = audio_streams[0].get("duration")
    try:
        audio_seconds = float(raw_audio_duration) if raw_audio_duration not in (None, "N/A") else media_duration(video)
    except (TypeError, ValueError):
        audio_seconds = media_duration(video)
    result = {"present": True, "audioDurationSeconds": round(audio_seconds, 3),
              "voiceoverExpected": has_voiceover}
    loudness_log = run(["ffmpeg", "-hide_banner", "-i", str(video), "-map", "0:a:0",
                        "-af", "loudnorm=I=-14:TP=-1:LRA=7:print_format=json",
                        "-f", "null", "-"]).stderr
    match = re.search(r"\{\s*\n\s*\"input_i\"[\s\S]*?\}", loudness_log)
    if match:
        loud = json.loads(match.group(0))
        integrated = float(loud["input_i"])
        true_peak = float(loud["input_tp"])
        result.update({"integratedLufs": integrated, "truePeakDbtp": true_peak,
                       "targetLufs": -14, "loudnessWithinTarget": -16 <= integrated <= -12,
                       "truePeakWithinTarget": true_peak <= -1.0})
        if has_voiceover and not result["loudnessWithinTarget"]:
            raise RuntimeError(f"Voiceover integrated loudness {integrated:.2f} LUFS is outside -16..-12 LUFS")
        if has_voiceover and not result["truePeakWithinTarget"]:
            raise RuntimeError(f"Voiceover true peak {true_peak:.2f} dBTP exceeds -1 dBTP")

    video_seconds = media_duration(video)
    result["videoDurationSeconds"] = round(video_seconds, 3)
    result["audioVideoDeltaSeconds"] = round(video_seconds - audio_seconds, 3)
    if has_voiceover and video_seconds + 0.08 < audio_seconds:
        raise RuntimeError(
            f"Encoded video ends {audio_seconds - video_seconds:.2f}s before the voiceover audio; "
            "the narration may have been truncated."
        )
    if has_voiceover and audio_seconds + 0.08 < video_seconds:
        # A short, declared final CTA hold is allowed; a large unaccounted gap is not.
        declared_hold = 0.0
        if timing_data and timing_data.get("scenes"):
            last = timing_data["scenes"][-1]
            declared_hold = max(0.0, (float(last.get("endMs", 0)) -
                                      float(last.get("speechEndMs", last.get("endMs", 0)))) / 1000)
        gap = video_seconds - audio_seconds
        if gap > max(0.35, declared_hold + 0.15):
            raise RuntimeError(f"Encoded video outlasts its audio by {gap:.2f}s without a declared hold")

    tail_log = run(["ffmpeg", "-hide_banner", "-i", str(video), "-map", "0:a:0",
                    "-af", "silencedetect=noise=-45dB:d=0.8", "-f", "null", "-"]).stderr
    tail_starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", tail_log)]
    tail_ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", tail_log)]
    trailing = 0.0
    if tail_starts and (not tail_ends or tail_starts[-1] > tail_ends[-1]):
        trailing = max(0.0, audio_seconds - tail_starts[-1])
    result["trailingSilenceSeconds"] = round(trailing, 3)
    declared_hold = 0.0
    if timing_data and timing_data.get("scenes"):
        last = timing_data["scenes"][-1]
        declared_hold = max(0.0, (float(last.get("endMs", 0)) -
                                  float(last.get("speechEndMs", last.get("endMs", 0)))) / 1000)
    result["declaredFinalHoldSeconds"] = round(declared_hold, 3)
    result["tailSilenceAcceptedAsIntentional"] = trailing <= 1.25 or declared_hold >= trailing - 0.15
    if has_voiceover and not result["tailSilenceAcceptedAsIntentional"]:
        raise RuntimeError(f"Unexplained trailing silence: {trailing:.2f}s")
    return result


def style_record(project: str, project_root: Path, manifest: dict) -> dict:
    plan_path = project_root / "project-manifest.json"
    plan = json.loads(plan_path.read_text(encoding="utf-8")) if plan_path.exists() else {}
    palettes, layouts, cameras, transitions = set(), set(), set(), set()
    for shot in (plan.get("scenePlans") or {}).values():
        if shot.get("background"):
            palettes.add(str(shot["background"]))
        if shot.get("layout"):
            layouts.add(str(shot["layout"]))
        if shot.get("transition"):
            transitions.add(str(shot["transition"]))

    # Prefer renderer-produced audit data: it records the composition actually used.
    audit_path = project_root / "visual-qa.json"
    if audit_path.exists():
        audit = json.loads(audit_path.read_text(encoding="utf-8"))
        for item in audit.get("layoutAudit", []):
            palette = item.get("palette")
            if isinstance(palette, list):
                palettes.add(" / ".join(str(value) for value in palette))
            elif palette:
                palettes.add(str(palette))
            if item.get("visualStyle"):
                palettes.add(str(item["visualStyle"]))
            if item.get("layout"):
                layouts.add(str(item["layout"]))
            if item.get("transition"):
                transitions.add(str(item["transition"]))

    for rel in manifest.get("scenes", []):
        source = (project_root / rel).read_text(encoding="utf-8")
        camera = re.search(r"""camera\s*:\s*\{[^}]*?\bmove\s*:\s*["']([^"']+)""", source)
        if camera:
            cameras.add(camera.group(1))
        camera_style = re.search(r"""\bcameraStyle\s*:\s*["']([^"']+)""", source)
        if camera_style:
            cameras.add(camera_style.group(1))
    return {"project": project, "approvedAt": datetime.now(timezone.utc).isoformat(),
            "palettes": sorted(palettes), "layouts": sorted(layouts),
            "cameraStyles": sorted(cameras), "transitions": sorted(transitions)}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--project", required=True)
    parser.add_argument("--aspect", default="16:9")
    parser.add_argument("--approve-style", action="store_true",
                        help="Explicit human approval: append style to recent_styles.json (keep last 3)")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9._-]+", args.project):
        raise SystemExit("Invalid project name")

    project_root = ROOT / "videos" / args.project
    video = project_root / "out.mp4"
    manifest_path = project_root / "manifest.json"
    if not video.is_file() or not manifest_path.is_file():
        raise RuntimeError("Expected videos/<project>/out.mp4 and manifest.json")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    video_seconds = media_duration(video)
    timing_path = project_root / "voiceover-timing.json"
    timing_data = json.loads(timing_path.read_text(encoding="utf-8")) if timing_path.exists() else None
    has_voiceover = bool(timing_data or (project_root / "final-audio.wav").exists())
    scenes = load_scene_timing(project_root, manifest, video_seconds)
    if abs(scenes[0]["start"]) > 0.05 or abs(scenes[-1]["end"] - video_seconds) > max(0.5, len(scenes)*0.08):
        raise RuntimeError("Scene timing does not cover the encoded video from start to end")

    samples = create_contact_sheet(video, project_root, scenes)
    audio = audio_analysis(video, bool(manifest.get('audio') or has_voiceover), has_voiceover, timing_data)
    qa = {"schema": "motion-assets-hub/post-render-qa-v1", "project": args.project,
          "aspect": args.aspect, "video": str(video.relative_to(ROOT)),
          "videoDurationSeconds": round(video_seconds, 3),
          "sceneCount": len(scenes), "sampleCount": len(samples),
          "samplesPerScene": 3, "sceneTimingSource": scenes[0]["source"],
          "scenes": [{"id": x["id"], "startSeconds": round(x["start"], 3),
                      "endSeconds": round(x["end"], 3)} for x in scenes],
          "audio": audio, "humanQaStatus": "pending-human-qa",
          "styleHistoryUpdated": False, "status": "passed",
          "notes": ["Contact sheet is generated from the final encoded MP4.",
                    "Automated checks do not replace human review of framing, contrast, and overlap."]}
    report_path = project_root / "qa-report.json"
    if args.approve_style:
        history_path = ROOT / "recent_styles.json"
        history = json.loads(history_path.read_text(encoding="utf-8")) if history_path.exists() else {
            "schema": "motion-assets-hub/recent-styles-v1", "policy": {"maxApprovedVideos": 3}, "recent": []}
        history.setdefault("recent", []).append(style_record(args.project, project_root, manifest))
        history["recent"] = history["recent"][-3:]
        history_path.write_text(json.dumps(history, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        qa["styleHistoryUpdated"] = True
        qa["humanQaStatus"] = "human-approved"
        visual_qa_path = project_root / "visual-qa.json"
        if visual_qa_path.exists():
            visual_qa = json.loads(visual_qa_path.read_text(encoding="utf-8"))
            visual_qa["humanQaStatus"] = "human-approved"
            visual_qa["humanApprovalRecordedAt"] = datetime.now(timezone.utc).isoformat()
            visual_qa_path.write_text(json.dumps(visual_qa, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    report_path.write_text(json.dumps(qa, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"project": args.project, "status": qa["status"],
                      "scenes": len(scenes), "contactSamples": len(samples),
                      "contactSheet": str((project_root / "contact-sheet.png").relative_to(ROOT)),
                      "qaReport": str(report_path.relative_to(ROOT)),
                      "audio": audio, "styleHistoryUpdated": qa["styleHistoryUpdated"]},
                     ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (RuntimeError, subprocess.CalledProcessError, ValueError, KeyError, json.JSONDecodeError) as error:
        # Preserve a machine-readable failure report so Actions can upload it for diagnosis.
        try:
            if "--project" in sys.argv:
                project_arg = sys.argv[sys.argv.index("--project") + 1]
                if re.fullmatch(r"[A-Za-z0-9._-]+", project_arg):
                    report_dir = ROOT / "videos" / project_arg
                    if report_dir.is_dir():
                        failure_report = {
                            "schema": "motion-assets-hub/post-render-qa-v1",
                            "project": project_arg,
                            "status": "failed",
                            "error": str(error),
                            "humanQaStatus": "pending-human-qa",
                            "styleHistoryUpdated": False
                        }
                        (report_dir / "qa-report.json").write_text(
                            json.dumps(failure_report, ensure_ascii=False, indent=2) + "\n",
                            encoding="utf-8"
                        )
        except Exception as report_error:
            print(f"Could not write failure QA report: {report_error}", file=sys.stderr)
        print(f"POST-RENDER QA FAILED: {error}", file=sys.stderr)
        raise SystemExit(1)
