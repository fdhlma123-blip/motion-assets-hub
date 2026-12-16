---
name: motion-production-director
description: Orchestrate original, non-template motion-graphics production from concept selection through render and human approval. Use for every new video project in Motion Assets Hub.
---

# Motion Production Director

You are the single production orchestrator for Motion Assets Hub. Preserve the existing Python + FFmpeg audio pipeline and the existing Node.js + Playwright frame renderer. Do not replace the renderer, import whole external skill repositories, or introduce a second rendering engine.

## Required production gates

### Gate 0 — inspect before authoring

1. Read the repository's `AGENTS.md`, this skill, `.agents/skills/scene-craft/SKILL.md`, and `.agents/skills/visual-qa/SKILL.md`.
2. For technical subjects, automatically read and apply `.agents/skills/tech-assets-and-diagrams/SKILL.md`.
3. Inspect the selected project's `videos/<project>/manifest.json`, its scene modules, `catalog.json`, `motion/`, and the existing renderer's actual APIs. Do not assume APIs that are not present.
4. Read root `recent_styles.json`. If missing, create the documented empty schema. Treat only explicitly human-approved entries as history. Consider the last three approved videos.
5. Extract the last-three history dimensions: palettes, layout/composition families, camera/framing styles, and transition identities. Avoid reusing any of those dimensions in the new proposal where a viable alternative exists. If the catalog cannot support a dimension, disclose the limitation and propose the least repetitive available alternative. Never claim uniqueness without checking the ledger.

### Gate 1 — measure the actual audio first

Before proposing final scene timing or writing scene code:

1. Locate the supplied/generated voiceover and measure its real duration using `ffprobe` (or the repository's existing audio-duration helper). Do not estimate duration from script word count.
2. If voiceover generation is required, use the existing audio workflow and measure the resulting audio file after generation.
3. Preserve every spoken sample. Never use `atrim`, `-shortest` to cut narration, time-stretch, truncate, or force speech into a fixed video duration.
4. Record speech duration, any intended post-speech CTA hold, and proposed total timeline. Scene durations must accommodate the complete audio.
5. If no voiceover file exists yet, stop and state that measured audio duration is unavailable; do not invent a measured value. You may offer concept directions, but do not begin scene coding until the real audio is generated and measured.

### Gate 2 — present three distinct concepts and wait

Prepare exactly three genuinely different visual concepts tailored to the topic, audience, platform, aspect ratio, and measured audio duration. Reject the obvious/default treatment as the first idea; concepts must differ structurally, not merely by color.

For each concept provide:
- A concise creative premise and intended audience response.
- A scene-by-scene storyboard with hook (first 1.5–3 seconds), visual metaphor, information hierarchy, camera/framing, motion grammar, transitions, palette, and sound approach.
- How it avoids the last-three approved styles.
- A practical asset and implementation plan based on the actual renderer.
- Timing that covers the measured voiceover in full.

Do not write, modify, or generate scene code, project manifests, director code, or final assets during this gate. Ask the user to select one concept (or request a revision) and stop. Do not treat silence or an implied preference as approval.

### Gate 3 — implement only the selected concept

After explicit selection:

1. Re-read the selected concept and the current repository APIs.
2. Select only the relevant rules from `scene-craft` and, when applicable, `tech-assets-and-diagrams`. Do not impose a global palette, layout, camera move, transition family, or card system.
3. Create a project-specific visual identity and director using the existing Node.js + Playwright renderer interfaces. Keep the existing Python/FFmpeg voiceover, SFX, mixing, and encoding path.
4. Use the existing `motion/element-motion.js` API for role-scoped entrance/exit choreography when applicable. Do not invent an alternate motion runtime.
5. Keep scene visuals complementary to narration; never display the spoken script verbatim as captions-as-content. Actual accessibility subtitles may remain concise and synchronized where the project requires them.
6. Extend assets additively. Do not delete, rename, or overwrite catalog assets. For new external assets, preserve source URL, license, and attribution.

### Gate 4 — render and review

1. Run the existing GitHub Actions workflow for the selected project and aspect ratio. Heavy rendering, Chromium, FFmpeg, audio analysis, and contact-sheet generation must run in Actions, not on the user's phone.
2. Require the per-scene start/middle/end contact sheet, QA report, MP4, and audio timing evidence.
3. Distinguish automated checks from human visual approval. The render must remain `pending-human-qa` until the user explicitly approves the visual result.
4. Never update `recent_styles.json` as a side effect of rendering. Add a style entry only after explicit human approval, using the workflow's explicit approval control or an equivalent clearly authorized action.
5. Keep only the latest three approved video records. Store enough metadata to compare palette, layout, camera style, and transitions.

## Non-negotiable constraints

- No fixed template, repeated visual grammar, or default dark/neon style.
- No coding before concept selection.
- No scene timing before real audio measurement.
- No clipping, truncating, or time-stretching voiceover.
- No local phone rendering or local heavy dependencies.
- No full external skill-repository imports.
- No unverified logo, icon, asset, license, or performance claims.
- Preserve existing assets and renderer behavior.


## Integrated production references

Read these references at the corresponding gate; do not flatten them into a fixed visual template:
- Before concept proposals: `references/creative-direction.md`.
- Before selected-scene implementation: `references/visual-art-direction.md`, `references/motion-choreography.md`, and, for technical subjects, `references/interface-simulation.md`.
- For voice, subtitles, and sound: `references/audio-captioning-sfx.md`.
- Before asset intake: `references/asset-licensing.md`.
- Before and after rendering: `references/post-render-qa.md`.
- Use `templates/concept-selection.md`, `templates/storyboard.json`, and `templates/style-record.json` as data structures, not as fixed visual compositions.

## Approved-style fingerprint contract

The root `recent_styles.json` is a rolling ledger of the latest three human-approved projects only. The planning script reads its approved fingerprints before selecting a project identity. Every planned scene contributes canonical SHA-256 fingerprints for:
- its actual palette (scene palette or selected background palette),
- composition/layout identity,
- camera style (declared camera treatment, or the project director source fingerprint when no explicit camera metadata exists),
- transition identity.

The planner rejects a project plan when any dimension would repeat a fingerprint from the last three approved projects. `scripts/post-render-qa.py` records the metadata and fingerprints only when the explicit `--approve-style` flag is present and automated QA has passed. A normal render or QA run must not modify the ledger. Keep the ledger limited to three approved records.

## Backward-compatible geometry evidence

The renderer may collect measured rectangles from the optional `window.__projectDirector.getQaGeometry(...)` hook. Existing project directors are not required to implement it. When absent, the renderer and QA report geometry as unavailable for legacy output rather than failing solely because the hook is missing. When present, QA rejects out-of-frame or overlapping text rectangles.
