---
name: visual-qa
description: Automated and human review requirements for rendered MP4, per-scene contact sheets, audio integrity, and approved-style history.
---

# Visual QA

A successful encoder exit is not proof of an acceptable video. Run the independent `scripts/post-render-qa.py` after the existing renderer. Keep all QA and rendering work inside GitHub Actions.

## Required visual evidence

- Generate a PNG Contact Sheet from the final encoded MP4, not only from pre-encode frames.
- Include exactly three representative samples for every scene: near its start, midpoint, and near its end. Label every sample with scene ID and timestamp/frame.
- Derive scene boundaries from `voiceover-timing.json` when present; otherwise derive them from the actual scene module durations and verify the sum against the encoded video duration.
- Arrange the sheet for phone review, preserve aspect ratio, and use readable labels. Upload `contact-sheet.png` as an artifact.
- Automated checks can validate image generation and technical metadata, but must not claim to detect every visual overlap or aesthetic defect. Human inspection remains mandatory for framing, contrast, clipping, typography, and text overlap.

## Required audio checks

- Probe the final MP4's audio stream and duration with `ffprobe`.
- Measure integrated loudness and true peak using FFmpeg `loudnorm` analysis. For narrated content, target approximately -14 LUFS integrated (acceptance window -16 to -12 LUFS) and true peak no higher than -1 dBTP unless a project-specific broadcast delivery spec overrides it.
- Compare encoded audio/video duration against the measured voiceover timeline. Fail if the video/audio ends before the complete narration timeline or if the audio track is unexpectedly missing.
- Inspect the tail with `silencedetect`. Distinguish a declared CTA/intentional hold from unexplained dead air; report the tail duration and fail unexplained trailing silence longer than 1.25 seconds.
- Never repair a failure by trimming, time-stretching, or truncating voiceover. Extend the visual timeline or correct the mix/render path instead.

## Report and approval

- Write `videos/<project>/qa-report.json` with scene sample coverage, audio/video durations, integrated LUFS, true peak, tail-silence assessment, warnings, and an overall technical status.
- Preserve the existing `visual-qa.json`; set/retain `humanQaStatus: "pending-human-qa"` until a human approves.
- Upload the final MP4, contact sheet, `qa-report.json`, and existing `visual-qa.json` as GitHub Actions artifacts.
- Never update root `recent_styles.json` automatically after rendering. A style is logged only when the user explicitly approves the rendered result.
- The explicit workflow-dispatch input `approve_style` is the approval gate. Only when it is true may the QA script append a record. Keep only the latest three approved records.
- Record project, approval timestamp, palettes, layout/composition identities, camera styles, and transition identities. Do not mark automated QA as human approval.
