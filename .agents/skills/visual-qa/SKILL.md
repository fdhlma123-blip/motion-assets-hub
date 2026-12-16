---
name: visual-qa
description: Automated and human review requirements for rendered MP4, mobile typography, language, motion artifacts, and audio integrity.
---

# Visual QA

A successful encoder exit is not proof of an acceptable video. Run the independent \`scripts/post-render-qa.py\` after rendering inside GitHub Actions.

## Required visual evidence

- Generate a contact sheet from the final encoded MP4 with three samples per scene (start, midpoint, end).
- Verify every sampled frame has no cropped or off-canvas text, no overlap with card edges, and adequate safe margins.
- For 9:16 scenes, enforce 52–64px titles, 28–36px body/code text, and no rendered text below 24px.
- Screen language must match Arabic narration: explanatory content is Modern Standard Arabic and RTL. English is allowed only for exact tool names and short literal code/commands. No English decorative badges or micro-labels.
- A typewriter scene may have at most one active cursor at any frame. Lines reveal sequentially, with a fixed reserved text width and stable RTL/LTR anchor. Static window chrome must not animate as typewriter text.
- Verify transition layers are fully absent after their 0.35–0.45s window; no faint circles, rectangles, masks, or overlay remnants may survive into the next scene.
- Inspect the actual frames around scene boundaries, not only the contact sheet. Automated static checks are evidence, not a replacement for human review.

## Audio and synchronization

- Probe final MP4 audio with ffprobe; measure integrated loudness and true peak with FFmpeg loudnorm.
- For narration, accept -16 to -12 LUFS integrated and true peak at or below -1 dBTP unless the delivery spec says otherwise.
- Compare encoded duration with voiceover timing; fail if speech is truncated or unexplained silence exceeds 1.25s.
- Never fix audio by trimming or time-stretching the voiceover.
- Audio-reactive waveforms must use measured RMS/envelope samples from the actual final narration/mix.

## Report and approval

- Write \`qa-report.json\` with timing, audio, visual checks, language/typewriter checks, and warnings.
- Keep \`humanQaStatus: "pending-human-qa"\` until a human reviews the rendered video.
- Upload MP4, contact sheet, visual-qa.json, qa-report.json, and timing evidence.
- Never update \`recent_styles.json\` unless the user explicitly approves. \`approve_style: false\` must leave it unchanged.


## Optional measured-geometry contract
New directors may expose `window.__projectDirector.getQaGeometry({width,height,t,frame,scene,sceneIndex})` and return measured `{id,kind,x,y,width,height}` rectangles in output-pixel coordinates. The renderer samples this optional hook at the three contact-sheet moments per scene. The independent QA checks positive dimensions, frame containment, and text-to-text intersections. Existing directors without the hook remain compatible: report geometry unavailable and retain the existing source-contract and human-review checks; do not fail them solely for missing geometry metadata. See `../motion-production-director/references/post-render-qa.md`.
