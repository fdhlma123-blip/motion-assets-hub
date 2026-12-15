---
name: scene-craft
description: Flexible broadcast-grade art direction, motion choreography, camera language, pacing, and sound design for bespoke motion-graphics scenes.
---

# Scene Craft

Apply only the rules relevant to the selected concept. These are quality principles, not a fixed template. Preserve the current Node.js + Playwright renderer and use the existing `motion/` modules and scene data contracts.

## Motion choreography

- Build entrances from multiple coordinated properties when appropriate: position, scale, rotation, opacity, blur, mask/reveal, and depth/parallax. Avoid a flat group-wide fade as the default.
- Use easing curves with clear intent (anticipation, acceleration, settle, overshoot, deceleration). Prefer the repository's `motion/easings.js` and `motion/element-motion.js` functions instead of ad-hoc timing math.
- Stagger related elements by semantic hierarchy. The lead subject enters first; supporting labels, connectors, and details follow in readable sequence. Avoid simultaneous entrances unless a deliberate impact beat calls for it.
- Give exits a clear purpose. Supporting elements may release faster than entrances to clean the frame, while preserving legibility and avoiding abrupt content loss.
- Keep subtle continuous motion alive where useful, but do not animate every property constantly.

## Camera and framing

- Choose camera language to serve the subject: locked editorial frame, push-in, pull-back, lateral track, orbit, overhead map, macro/detail, split focus, or controlled parallax.
- Vary shot scale and composition across a video. A new shot should change information hierarchy or spatial relationship, not merely swap text in the same card.
- Use deliberate holds after important reveals. Let the viewer understand complex diagrams before introducing the next layer.
- Respect platform-safe areas, RTL reading direction, title/subtitle separation, and mobile legibility. Avoid clipping, accidental overlap, and excessive micro-text.
- Do not force a camera move on every shot. Stillness can provide contrast and emphasis.

## Narration-to-visual relationship

- Strictly never mirror the spoken voiceover word-for-word as the main on-screen content.
- Use complementary information: a key term, metric, diagram, UI state, comparison, process map, code fragment, evidence marker, or visual metaphor.
- Accessibility subtitles, when required, are a separate track/layer and should be concise, accurately timed, visually subordinate, and not used as a substitute for art direction.
- Every visual element must add information, clarify a relationship, direct attention, or create a purposeful emotional beat.

## Visual flexibility

- Select style according to the topic and selected concept. Dark, light, neon, editorial, brutalist, paper-like, technical, cinematic, playful, or restrained treatments are all valid when justified.
- Do not prescribe a default palette, typeface, background, card shape, icon family, or transition set.
- Use contrast and hierarchy rather than decorative effects to create polish. Glow, grain, blur, gradients, and texture are optional tools, not mandatory signatures.
- Keep color semantics consistent within a project while allowing each project to establish its own identity.

## Sound design

- Voiceover is the primary intelligibility layer. Never let music or SFX mask consonants, important words, or pauses.
- Place SFX on meaningful visual events (arrival, connection, reveal, confirmation, transition), not on every animation tick.
- Use short, controlled transients and complementary frequency ranges. Reduce or duck music/SFX under speech; avoid clipping and cumulative loudness spikes.
- Keep background music subtle and continuous only when it supports the concept. Do not invent copyrighted music or use unlicensed tracks.
- Synchronize audio events to the actual scene timeline. Preserve the full voiceover duration; extend visuals rather than trimming speech.
- Finish with a deliberate audio tail/fade, not an accidental cut or unexplained silent gap.

## Review checklist

Before handing a scene to QA, verify narrative clarity, purposeful composition, hierarchy, readable timing, independent element choreography, safe margins, contrast, narration complementarity, and clean audio layering. Report any compromises rather than hiding them.
