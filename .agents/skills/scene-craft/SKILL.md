---
name: scene-craft
description: Project-specific art direction, dimensional scene design, social-first motion choreography, kinetic typography, camera language, and synchronized sound for original motion-graphics videos.
---

# Scene Craft

These are craft standards, not a visual template. Every project owns its identity. Choose palette, materials, lighting, typography, composition, camera language, and motion grammar from the subject and story. Never impose one global dark, neon, gradient, or brand treatment.

## 1. Art direction and visual depth

- Design for the actual platform and aspect ratio first. For 9:16, protect top/bottom UI-safe zones, maintain generous side margins, and make the focal message readable on a phone.
- Avoid dead, flat, single-color backgrounds. Build a restrained three-plane environment whose visual language is adapted to each project:
  1. Light field: a radial illumination gradient or equivalent soft volumetric light, positioned to support the focal subject.
  2. Atmospheric motion: sparse, fine particles with varied scale, depth, opacity, and slow independent drift. Keep density low enough that particles never compete with text.
  3. Out-of-focus depth plane: a small number of large, softly blurred environmental forms, silhouettes, or subject-related geometry behind the content. Use blur to imply depth of field, not obscure important information.
- These are three functional depth planes, not three mandatory effects in every shot. A project may reinterpret them through paper, glass, studio light, editorial texture, architecture, technical schematics, or another subject-appropriate material system. Avoid excessive blur, banding, noisy grain, and decorative clutter.
- Separate foreground, midground, and background with deliberate scale, parallax, contrast, and motion speed. Never let background particles or blur harm text legibility.
- Define a unique visual identity per project. Neighboring scenes must vary composition, subject scale, camera/framing, and motion emphasis—not merely colors or text.

## 2. Narrative navigation and hierarchy

- For multi-step stories, add a compact numbered progress rail near the top (for example, 1 · 2 · 3 · 4). Distinguish completed, current, and upcoming steps through shape, weight, fill, or motion; do not rely on color alone.
- Keep the progress rail subordinate to the hook and title. Use it only when the story genuinely has ordered stages; omit it for standalone emotional or cinematic scenes.
- Use one dominant message and no more than 2–3 supporting visual groups per mobile scene. Avoid tiny side labels and decorative metadata.
- Arabic descriptive copy must be Modern Standard Arabic, RTL, and right-aligned where appropriate. Keep literal product names, paths, and code LTR in isolated regions. Do not let changing text width shift its anchor.
- Reserve text bounds before revealing text. Prefer concise statements over paragraph blocks.

## 3. Dynamic highlighted captions

- Support a dedicated lower caption zone for concise, synchronized spoken-word captions where the format benefits from them. Keep it clear of platform controls and the main subject.
- Highlight only 1–2 meaningful keywords at a time. Use the project's own accent/material treatment (weight, underline, marker, glow, or contrast panel); do not force a universal highlight color.
- Synchronize caption word/phrase timing to measured narration timing. Do not guess timing from character count when word-level timestamps are available.
- Keep captions concise, legible, and visually clean. Avoid displaying the full narration as oversized text or duplicating every word in multiple places.
- Preserve RTL phrase order and punctuation. Mixed Arabic/English tool names must be segmented so bidi rendering remains stable.

## 4. Motion choreography and transitions

- Motion must communicate hierarchy, causality, and state. Use coordinated position, scale, opacity, masks, depth, and rotation only where each property adds meaning.
- A typewriter scene has one active cursor globally. Reveal one line at a time; the next line cannot start until the previous line is complete. Keep the line anchor fixed throughout the reveal.
- Prefer controlled acceleration, anticipation, overshoot, and settle. Avoid jitter, accidental drift, repeated generic fades, and motion that does not support narration.
- Use a fast Glowing Light Sweep as the preferred transition option when it suits the visual identity: target 0.25–0.30 seconds, with a narrow luminous sweep, restrained bloom, and subtle directional motion blur. Synchronize its peak with a single restrained whoosh SFX. It must not wash out the frame or obscure the subject.
- The sweep is a preferred transition, not a mandatory global transition. Other concepts may use hard cuts, match cuts, wipes, camera moves, or graphic transitions when they better serve the story. Do not repeat the same transition on every cut.
- Motion blur must be subtle, directional, and temporally aligned with actual movement. Avoid persistent blur, smeared text, and afterimages.
- Transition overlays must be clipped to the stage, fully removed at completion, and absent from all later frames. Exits must not leave residual masks, particles, glows, or geometry.

## 5. Live interaction and micro-feedback

- Use an Animated Cursor only when the scene depicts an interface or a meaningful interaction. Keep one cursor visible at a time, with a stable pointer shape, readable path, purposeful pauses, and accurate target positioning.
- Show the action, not just the pointer: hover/focus, button press with restrained downscale/depression, state change, and resulting confirmation.
- On completion of a meaningful step or final CTA, use a brief Spark Burst, Checkmark Pop, or equivalent micro-feedback. Keep bursts small, short-lived, and anchored to the event.
- Avoid stacking cursor clicks, checkmarks, spark bursts, and whooshes on every event. One clear feedback cue per action is usually enough.
- Cursor and UI interactions must follow narration timing and must not imply a real action was executed if the scene is only an illustrative simulation.

## 6. Physical motion, camera, and sound

- For physical motion, define stable containers with explicit clipping and stacking order. Keep subject and shadow in separate layers; shadows respond to height and contact. Use subtle squash/stretch and recover to rest.
- Use camera movement to reveal relationships or direct attention. Keep camera moves smooth and bounded.
- Keep continuous motion purposeful and restrained. Preserve calm reading intervals.
- Synchronize SFX to meaningful visual events. Keep narration intelligible and avoid masking consonants with impacts or whooshes.
- Preserve the complete voiceover. Extend visuals rather than trimming or time-stretching speech.
- Audio-reactive visuals must use the measured envelope/RMS of the actual rendered narration or mix, never an unrelated synthetic sine wave.

## 7. Quality gate

Before delivery, inspect representative frames and the full contact sheet for mobile-safe bounds, hierarchy, Arabic RTL and mixed-direction text integrity, depth separation, caption synchronization and highlighted-word count, cursor uniqueness and target accuracy, transition duration/blur/SFX synchronization, complete cleanup, clipping, jitter, and repeated scene grammar.
- Distinguish automated checks from human inspection. Keep human QA pending until a person reviews the rendered frames.


## Motion Production Director integration
For new work, follow `.agents/skills/motion-production-director/SKILL.md` as the orchestration entry point. Apply `references/visual-art-direction.md` and `references/motion-choreography.md` from that skill. The selected concept must define scene-specific composition, measured typography bounds, camera language, and transition cleanup; do not create a reusable visual template.
