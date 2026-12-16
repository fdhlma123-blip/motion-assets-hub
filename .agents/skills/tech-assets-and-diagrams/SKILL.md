---
name: tech-assets-and-diagrams
description: Authentic, animated software-interface simulations, product marks, technical diagrams, and evidence-led visual explanations for developer tools and digital workflows.
---

# Tech Assets and Diagrams

Invoke this skill for technical subjects, software tools, AI workflows, APIs, developer products, and engineering explainers. Build with the repository's actual Node.js + Playwright renderer, project-specific director, motion modules, and catalog. Do not introduce another rendering engine.

## 1. Verified product identity and asset handling

1. Inspect catalog.json first. Confirm every selected asset exists and is semantically relevant.
2. Prefer official product/brand assets and verified source repositories. Preserve source URL, retrieval date, license/terms status, and attribution in SOURCES.md or project asset notes.
3. Validate SVGs before rendering: reject scripts, event handlers, external references, embedded active content, and unsafe data URLs. Preserve viewBox and proportions.
4. Never invent logos or imply that an illustrative interface is an actual screenshot. If an official mark cannot be verified, use a clearly identified text wordmark or neutral diagram node and disclose the limitation.
5. Preserve all existing catalog assets. New assets are additive; never replace or delete existing files.

## 2. No icon-in-a-card tool presentations

- Do not present a software tool as merely a logo placed inside a static card, tile, or icon grid. The tool must be explained through a miniature live simulation of its relevant working interface.
- A logo may appear as a small identity marker within the simulated environment, but it must not be the main visual content.
- Choose the interface simulation that matches the tool's actual function. Do not force every tool into the same window frame or layout.
- Label simulations as illustrative when necessary. Do not fabricate real execution results, repository states, terminal output, screenshots, or performance metrics.

## 3. Required interface simulation patterns

### Code, Git, and repository workflows
- Show a compact but recognizable repository explorer/file tree with meaningful folders and filenames.
- Pair it with a live diff/editor pane: additions and removals should be visually distinct, line numbers stable, and the change should reveal progressively.
- Use one stable animated cursor only. It may select a file, move to a line, highlight a change, or trigger a commit/push action; never show multiple competing pointers.
- Depict Git actions as a causal sequence (edit → diff/stage → commit → push), with branches/remotes represented accurately. A push is not the same as a successful workflow run.
- Keep code/path content LTR and surrounding Arabic explanation RTL. Use realistic short snippets, not walls of tiny code.

### Video editing and rendering tools
- Show a genuine timeline metaphor with tracks, clips, frame thumbnails, time ruler, and a visible Playhead moving across the sequence.
- The Playhead must advance continuously in sync with narration/event being explained. Highlight the active clip or render stage as it is reached.
- Depict render progress and output creation as separate states. Do not imply an MP4 exists before the render/output stage completes.
- When useful, show a preview monitor with the current frame and a compact export/status region. Keep the timeline readable at final mobile dimensions.

### Design and image tools
- Use a visible transparency grid where relevant, a selected-object bounding frame with corner/edge handles, and clear transform or layer feedback.
- Demonstrate an actual edit operation (select, resize, move, mask, or adjust) rather than showing a static logo.
- Use a Before/After comparison with a controlled wipe or slider reveal. Preserve identical framing so the change is attributable to the operation.
- Distinguish transparency from a white background; do not use a checkerboard as decoration when transparency is not relevant.

### Audio and voice tools
- Show a microphone or recording input with live waveform/level-meter motion driven by actual measured audio energy.
- Waveform amplitude and meter response must be derived from the real narration/mix RMS envelope when available, not an arbitrary oscillator.
- Show recording, processing, and final waveform as distinct states. Keep speech intelligible and do not imply that a synthetic visualization is a measured waveform.

### Browser automation and Playwright
- Simulate a browser viewport with a recognizable page structure, focused target, cursor movement, and explicit interaction states.
- Show navigation, locator/target selection, click/fill, and resulting page state in causal order.
- Use realistic interface controls and concise visible content. Do not invent successful automation outcomes unless explicitly presented as an illustrative scenario.

### FFmpeg and media pipeline
- Show an actual command-line/export context with a concise FFmpeg command, input/output relationship, progress or frame-processing visualization, and a resulting MP4 file only after completion.
- Distinguish source frames, audio input, encoding, and final container output. Use accurate labels and directionality.

## 4. Connected tool constellation for the opening

- For an opening that introduces multiple tools, gather their verified marks into a single dynamic, connected constellation rather than a row of static icon cards.
- Animate marks into the scene with distinct but coordinated trajectories, then settle them into a meaningful network, orbital, or grid arrangement connected by luminous paths.
- Give each node a clear role label (for example: repository, orchestration, browser automation, encoding) and make data/control relationships and direction unambiguous.
- Keep role labels large enough for mobile viewing. Use no more nodes than the story can explain in the opening.
- Glow is a material/lighting choice, not a fixed neon palette requirement. Match paths, nodes, and background treatment to the selected project's identity.
- Avoid connector crossings, decorative network noise, and arbitrary arrangements that imply relationships that do not exist.

## 5. DOM/SVG implementation and motion

- Build components in the project-specific director using the existing Playwright page lifecycle. Keep components composable and data-driven.
- Inspect current renderer and motion/element-motion.js signatures before use. Use getElementMotion and established role/elapsed-time conventions where applicable; do not invent a parallel motion runtime.
- Use SVG paths for connectors. Animate path reveal with stroke-dasharray / stroke-dashoffset; move a small pulse marker along the path only when it clarifies direction.
- Sequence interface actions to narration: focus → cursor approach → hover/press → state change → confirmation. Use restrained micro-feedback.
- Keep the active tool/interface prominent while the rest of the system remains discernible. Restore the full workflow view when explaining relationships.
- Respect clipping, z-order, safe margins, RTL/LTR isolation, and text contrast. Do not place critical labels over moving particles or blurred forms.

## 6. Technical truth and quality controls

- Ensure data flow, request/response, branch/remote behavior, automation state, timeline progression, audio energy, and encoding stages are semantically accurate.
- Distinguish mock UI from real screenshots and illustrative sequences from actual execution evidence.
- Never fabricate command output, success indicators, metrics, filenames, or product capabilities.
- Verify asset paths, licensing/source records, SVG safety, interface legibility, cursor count, Playhead progression, waveform source, connector endpoints, and Before/After alignment in the final contact sheet.
- Automated QA cannot establish that an interface simulation is factually faithful; flag uncertain details for human review.


## Integrated director reference
For new projects, also apply `.agents/skills/motion-production-director/references/interface-simulation.md` and `references/asset-licensing.md`. Simulations must model meaningful state changes and use one stable cursor; logo and asset provenance must be recorded. This skill remains an implementation reference and does not replace the production concept-selection gate.
