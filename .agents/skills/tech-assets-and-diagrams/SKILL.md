---
name: tech-assets-and-diagrams
description: Real technical logos, product/interface visuals, terminal/code reveals, and animated data-flow diagrams for software, AI, API, and open-source explainer videos.
---

# Tech Assets and Diagrams

The motion-production-director invokes this skill automatically for technical subjects, including AI tools, open-source projects, APIs, developer tools, and software workflows. Build for the repository's actual Node.js + Playwright renderer, `motion/element-motion.js`, and `catalog.json`. Do not use Python/Pillow as the scene-rendering engine.

## 1. Real icons and logos

1. Search `catalog.json` first. Inspect indexed icon, shape, and illustration paths (including the existing illustration collection) and select semantically relevant assets. Confirm each selected path exists.
2. If an official logo is missing, fetch only the individual official asset needed for this project:
   - Prefer the project's official brand assets or official GitHub organization/repository avatar.
   - Simple Icons and Devicon may be used when the exact brand mark is available and their license/brand terms are respected.
   - Prefer official SVG sources; raster image is acceptable when no usable SVG exists.
3. Save the asset inside the project's own assets directory, e.g. `videos/<project>/assets/brands/<slug>.svg`, and reference it locally from the project director. Keep a source record containing upstream URL, retrieval date, license/terms status, and attribution in the repository's `SOURCES.md` or project asset notes.
4. Validate downloaded SVG as well-formed, local, and safe to render. Reject scripts, event-handler attributes, external references, embedded active content, and untrusted data URLs. Preserve original proportions and viewBox.
5. Never invent a logo, use a generic colored square as a logo stand-in, or substitute emoji for a real product mark. If no trustworthy asset is available, use a clearly labeled text wordmark or a neutral diagram node—not a fake logo—and disclose the limitation.

## 2. Playwright-native technical components

Build reusable DOM/SVG components in the project-specific director using the existing Playwright page and renderer lifecycle. Keep components composable and data-driven; do not introduce another renderer.

### Tool Cards
- Use a recognizable product identity, official logo, concise tool name, and one differentiating capability.
- Distinguish active and inactive tools through hierarchy, not just color: scale/position/contrast/outline and a clear active-state indicator.
- Keep labels short and legible at the final output dimensions. Avoid a wall of repeated cards.

### Terminal and Code Reveal
- Render terminal chrome only when the concept benefits from it. Use realistic monospace typography, controlled line lengths, syntax hierarchy, and staged line/character reveals.
- Show only meaningful commands, API request/response fragments, configuration keys, or evidence. Never display fabricated terminal output as a real execution result.
- Use cursor/highlight motion to direct attention. Keep code complementary to narration rather than transcribing it word-for-word.
- Respect RTL for surrounding Arabic UI while keeping code and paths LTR.

### Animated SVG Data-Flow Connectors
- Draw connectors as SVG paths between real component nodes.
- Animate path reveal with `stroke-dasharray` / `stroke-dashoffset`, then move a small pulse/marker along the path when it clarifies direction.
- Show directionality, labels, request/response distinctions, and state changes. Avoid crossing connectors and ambiguous arrowheads.
- Keep connector animation synchronized with the node activation and narration timeline.

## 3. Entrance, focus, and exit choreography

- Use the existing `motion/element-motion.js` API (`getElementMotion`) and the renderer's established role/elapsed-time conventions. Inspect the current signature before use; do not reimplement it.
- Sequence tool entrances with staggered position/scale/opacity/blur or mask properties. Do not reveal all tools simultaneously with flat fades.
- During narration about one tool, focus the camera/framing on that active tool or node. Increase its visual prominence and reduce inactive tools' opacity/contrast (keep them discernible, not invisible).
- Use a controlled focus transition (pan/zoom/crop or layout reflow) that does not clip labels or connectors. Restore the full system view when explaining relationships.
- Exit supporting tools faster than their entrance sequence when the narrative moves on, clearing the composition for the next idea.
- Vary the camera and layout according to the concept; do not impose the same tool-card grid on every technical video.

## 4. Evidence and quality controls

- Use actual official product names and marks. Distinguish an illustrative UI mockup from a real screenshot or executed result.
- Validate all local asset paths and source records before rendering.
- Verify SVG and code text contrast, safe margins, readable code size, and connector endpoints in the final Contact Sheet.
- Keep technical diagrams semantically accurate: request/response, authentication, tool invocation, data direction, and control flow must not be visually reversed.
- Do not claim a logo is official or a license is permissive unless verified from its source.
