# Motion Assets Hub — Production Rules

## Asset-first, composition-led production
- Never use a fixed video template. Treat every script as a new visual problem: infer its message, audience, pacing, and visual metaphor before selecting assets.
- Read `catalog.json` before writing any scene. Every referenced asset must exist in `catalog.json` and in the repository; never invent paths or substitute placeholders for missing assets.
- Compose each shot from reusable visual layers. Use `motion/backgrounds.js` (`backgrounds`, `composeBackground`) for a background recipe, then combine it with a meaning-matched shape, icon, illustration, or animation from the catalog.
- Treat every scene as an independent choreography. Define `elementMotion` in each scene module (and declare the schema in `manifest.json`) with separate `enter` and `exit` configurations for `title`, `subtitle`, `cards`, `icons`, `shapes`, and `background`.
- Do not normalize all neighboring elements to one group entrance. Cards, their icons, free-standing icons, shapes, text, and backgrounds may use different directions, easing curves, durations, delays, scale/rotation/blur treatments, and exit behaviors. Use `motion/element-motion.js` to evaluate each role independently.
- Connect title presets to `motion/text-motion.js`; use `motion/easings.js` for the configured curves; use `motion/transitions.js` for scene transition identities and timing; use `motion/backgrounds.js` and `composeBackground` for the selected background recipe; use `pickShotTreatment` / `pickNext` from `motion/selector.js` to avoid adjacent scene repeats.
- Prevent adjacent shots from repeating the same role-level entrance/exit combination. Validate all six role plans in CI; if a pool lacks variety, report the limitation rather than claiming variety.
- Scene-level `motion`, `transition`, and `background` remain shot identity/fallback metadata. Element choreography belongs in `scene.elementMotion`, not arbitrary one-off overrides on individual points/assets/layers.
- Vary visual hierarchy, shape language, iconography, background treatment, camera movement, and timing according to the narration. Reuse is allowed across a project, but not for the same category in adjacent shots.
- Keep Arabic text Unicode and RTL-aware where appropriate; keep captions readable and visually subordinate to the key visual.
- Preserve all existing assets. Ingestion must be additive and must not delete or replace existing files.
- Record upstream source, license status, and attribution in `SOURCES.md`. Do not claim an unverified license; retain upstream license/notice files with each source.
- Validate `catalog.json`, motion modules, scene syntax, scene asset references, and adjacent-shot variety with `.github/workflows/render-video.yml` before considering a project complete.

## Seeded project identity and structural composition
- Scene modules contain narrative/content only. Never hardcode catalog asset paths, layout IDs, palette IDs, transition IDs, or choreography inside a scene.
- Run `node scripts/plan-projects.mjs` before rendering. It deterministically creates each seeded project's `project-manifest.json` from `catalog.json`, project seed, scene IDs, and identities already used by earlier projects.
- Asset selection must be unique within a project and across all seeded projects. Keep the complete selection in `project-manifest.json`; do not remove or rewrite catalog assets.
- The renderer supports exactly five structural layouts: `split-rtl`, `hero-number`, `side-card`, `comparison-strip`, and `minimal-center`. A project must not repeat a layout in adjacent scenes; project layout sets must differ.
- Palette IDs and transition order are project identity. Reject cross-project palette reuse, asset overlap, identical layout sets, and identical transition sequences.
- Choreography is seeded per project and scene. Every role (title, subtitle, cards, icons, shapes, background) has separate enter/exit settings; card/icon variants must be independently selected. Preserve subtle continuous movement during each shot.
- CI must generate all project manifests in deterministic order, validate global uniqueness, and include the project manifest with render artifacts.
