# Motion Assets Hub — Production Rules

## Asset-first, composition-led production
- Never use a fixed video template. Treat every script as a new visual problem: infer its message, audience, pacing, and visual metaphor before selecting assets.
- Read `catalog.json` before writing any scene. Every referenced asset must exist in `catalog.json` and in the repository; never invent paths or substitute placeholders for missing assets.
- For legacy projects, compose reusable layers from `motion/backgrounds.js` and catalog assets. For every new video, prefer a project-specific visual director that creates original scene geometry, procedural environments, and motion choreography rather than selecting a shared background recipe.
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
- The five legacy layouts (`split-rtl`, `hero-number`, `side-card`, `comparison-strip`, `minimal-center`) are compatibility fallbacks only. They are not a design system for new projects and must never be used to make different videos look alike.
- Legacy palette IDs and transition order are planning metadata; do not exhaust the palette pool by requiring global palette uniqueness. Project visual identity is enforced by unique bespoke director identities, original scene compositions, and distinct art direction.
- Choreography is seeded per project and scene. Every role (title, subtitle, cards, icons, shapes, background) has separate enter/exit settings; card/icon variants must be independently selected. Preserve subtle continuous movement during each shot.
- CI must generate all project manifests in deterministic order, validate global uniqueness, and include the project manifest with render artifacts.


## Bespoke visual direction — mandatory for every new video
- Every new video project must declare `visualEngine.mode: "bespoke-project-director"`, a unique `visualEngine.identity`, and a project-local `director.js` file.
- A project director owns the entire frame. It must draw its own background, composition, typography zones, scene-specific graphics, camera-like movement, entrances, exits, and transitions. It must bypass the generic Canvas composition completely; never layer legacy cards, default backgrounds, or generic sceneType illustrations underneath it.
- Each scene must declare a distinct `visual.composition`, a distinct visual grammar, and its own palette/background recipe. The scene compositions must be meaningfully different in geometry and motion, not just color swaps or text changes.
- Do not reuse a previous project's director identity, scene compositions, transition grammar, or visual metaphors. CI must reject duplicate director identities and duplicate compositions within one project.
- Procedural backgrounds must be animated and authored per scene. A background catalog may supply inspiration or assets, but a fixed background recipe must not be applied unchanged across a video.
- A director should use subject-specific vector illustrations, diagrams, interface simulations, and motion paths. Do not replace meaning-bearing graphics with generic cards or icon grids.
- Contact sheets and `visual-qa.json` must record the director identity, each scene's composition, palette, and visual style. Keep `humanQaStatus: "pending-human-qa"` until a human has inspected the rendered frames.
- A render run targets exactly one project and one aspect ratio. A push that changes only engine code must not render old projects. A commit that changes more than one video project must fail fast; render separate projects in separate runs.
- The selected project's manifest, director, scene modules, contact sheet, QA report, and MP4 are the only video outputs required for that run. Never regenerate unrelated previous videos automatically.

- CI compatibility exception: only the existing legacy projects (`intro-demo`, `launch-promo`, `product-story`, `hook-3s`, `retention-lab`, `smart-engine-demo`) may use the old renderer. Every newly created project must declare its own bespoke director. Composition IDs and procedural background style IDs must be unique across bespoke projects, not merely within a single video.


## Human-approved style memory and geometry compatibility
- Treat root `recent_styles.json` as the sole rolling style ledger. Only records explicitly marked `humanQaStatus: "human-approved"` / `approvedBy: "explicit-workflow-approval"` count; retain only the latest three.
- Compare canonical SHA-256 fingerprints for every scene palette, layout/composition, camera style, and transition during planning. Reject a repeated fingerprint from any of the latest three approved projects. Do not treat an unapproved render or a failed QA run as style history.
- `scripts/post-render-qa.py` may update the ledger only when invoked with explicit `--approve-style` after all automated QA gates pass. A normal render/QA run must leave the ledger unchanged.
- The renderer's `getQaGeometry` hook is optional. Older directors without it must continue rendering and pass the legacy-compatible QA path; report geometry evidence as unavailable rather than inventing measurements or failing only because the hook is absent.
- Changes to renderer and QA contracts must preserve legacy manifest/director compatibility. Engine-only commits must not trigger old video renders; validate syntax/contracts without rendering historical projects.
