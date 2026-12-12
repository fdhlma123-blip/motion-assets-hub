# Motion Assets Hub — Production Rules

## Asset-first, composition-led production
- Never use a fixed video template. Treat every script as a new visual problem: infer its message, audience, pacing, and visual metaphor before selecting assets.
- Read `catalog.json` before writing any scene. Every referenced asset must exist in `catalog.json` and in the repository; never invent paths or substitute placeholders for missing assets.
- Compose each shot from reusable visual layers. Use `motion/backgrounds.js` (`backgrounds`, `composeBackground`) for a background recipe, then combine it with a meaning-matched shape, icon, illustration, or animation from the catalog.
- Use `pickNext` from `motion/selector.js` independently for text motions (`motion/text-motion.js`), transitions (`motion/transitions.js`), and backgrounds (`motion/backgrounds.js`). Pass the previous selection (or selection history) so adjacent shots never repeat the same motion, transition, or background.
- A shot manifest must record the chosen `motion`, `transition`, `background`, and actual asset paths. If a pool has fewer than two choices, report the limitation rather than silently claiming variety.
- Vary visual hierarchy, shape language, iconography, background treatment, camera movement, and timing according to the narration. Reuse is allowed across a project, but not for the same category in adjacent shots.
- Keep Arabic text Unicode and RTL-aware where appropriate; keep captions readable and visually subordinate to the key visual.
- Preserve all existing assets. Ingestion must be additive and must not delete or replace existing files.
- Record upstream source, license status, and attribution in `SOURCES.md`. Do not claim an unverified license; retain upstream license/notice files with each source.
- Validate `catalog.json`, motion modules, scene syntax, scene asset references, and adjacent-shot variety with `.github/workflows/render-video.yml` before considering a project complete.
