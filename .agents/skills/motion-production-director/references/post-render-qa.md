# Post-Render QA and Approval

## Required evidence
- Probe the final MP4 with ffprobe: codec, dimensions, frame rate, duration, audio stream and duration.
- Generate a contact sheet from the final encoded MP4 with start, midpoint, and end samples for every scene.
- Inspect scene boundaries and transition-clear frames.
- Measure integrated loudness and true peak on the final audio stream.
- Validate subtitle/text safe regions, overflow, and text-to-text intersections using measured geometry when supplied.
- Keep human review separate: automated success never means human approval.

## Optional geometry contract
New directors may expose `window.__projectDirector.getQaGeometry({width,height,t,frame,scene,sceneIndex})`, returning an array of rectangles:
`{id,kind:"text"|"visual",x,y,width,height}` in output-pixel coordinates.
The renderer samples this hook at contact-sheet frames and writes `geometryAudit` into visual-qa.json. The hook is optional to preserve compatibility with existing directors. If absent, report geometry as unavailable for legacy output; do not fail an otherwise valid old project solely because it lacks the hook.

When present, reject non-positive rectangles, out-of-frame rectangles, and intersections between text rectangles. Do not silently infer measurements from source markers.

## Style approval
Only an explicit `approve_style: true` / `--approve-style` action after a passed QA run may update recent_styles.json. Record per-scene palette, layout, camera style, transition, SHA-256 fingerprints, approval timestamp, and human-approved status. Retain only the latest three human-approved projects. A render without approval must leave the ledger byte-for-byte unchanged.
