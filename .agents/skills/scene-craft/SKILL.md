---
name: scene-craft
description: Flexible broadcast-grade art direction, motion choreography, camera language, pacing, and sound design for bespoke motion-graphics scenes.
---

# Scene Craft

Treat these rules as production constraints, not a fixed visual template. Preserve the existing renderer and project-specific visual direction.

## Mobile composition and screen language

- For 9:16 work, use only 2–3 dominant visual groups per scene. Prefer generous negative space, clear hierarchy, and large touch-screen-readable forms.
- Titles must be 52–64px; explanatory text and code 28–36px. Never render text below 24px, including labels, badges, captions, and metadata.
- Spoken explanations must appear in clear Modern Standard Arabic with RTL alignment. English on-screen text is restricted to exact tool/product names (for example GitHub, Codex, FFmpeg, MP4) and short literal code/commands. Translate all descriptive labels, headings, badges, and UI explanations into Arabic.
- Remove decorative English micro-labels, section tags, and side badges. Do not use a badge merely to make a composition look technical.
- Reserve text bounds before revealing text. Keep Arabic RTL and code LTR in separate fixed-width regions; never let a typewriter's changing text width move its origin.

## Motion choreography

- Build entrances from coordinated position, scale, opacity, masks, and depth only when each property serves the idea. Use intentional acceleration, settle, overshoot, and deceleration.
- A typewriter scene has one active cursor globally. Reveal one line at a time; the next line cannot start until the previous line is complete. Static window chrome and labels never use typewriter animation.
- Avoid jitter: reserve the full line width invisibly or measure the full line and keep a fixed left/right anchor throughout the reveal.
- Use easing curves with clear intent. Prefer repository motion modules when they fit the project.
- Exits must complete inside the scene viewport and must not leave residual overlays, masks, clipping paths, or transition geometry in later scenes.
- For physical motion, define a stable container with explicit clipping and stacking order. Keep the subject and its shadow in separate layers. Shadows must respond to height and contact; squash/stretch should be subtle and recover to rest.
- Keep continuous motion purposeful; do not animate every element constantly.

## Camera and framing

- Compose within platform-safe areas and preserve RTL reading direction. No text or key visual may be cropped by the frame, a card, or another layer.
- Vary composition to serve the story, not by swapping words inside a repeated layout.
- Use 0.35–0.45 second transitions. Transition overlays must be clipped to the stage, cleaned up at completion, and absent from all subsequent frames.
- Prefer contrast and spacing over decorative noise, micro-text, or excessive glow.

## Narration and sound

- Visuals should complement rather than duplicate narration word-for-word.
- Keep narration intelligible; place short SFX only on meaningful events and synchronize them to the actual timeline.
- Preserve the complete voiceover. Extend visuals rather than trimming or time-stretching speech.
- Audio-reactive visuals must derive their envelope from the actual rendered narration/mix, not a synthetic sine wave.

## Review gate

Before QA, verify mobile legibility, language policy, safe bounds, typewriter cursor sequencing, motion containment, transition cleanup, and audio synchronization. Report any visual limitation rather than claiming an unverified result.
