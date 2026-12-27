# Asset sources and license register

This repository keeps upstream source trees under `assets/**/_sources/<source-name>/`.
Ingestion is additive: existing files are not deleted or overwritten. Each upstream
repository's own LICENSE, NOTICE, and attribution files are retained when present.

| Category | Upstream | License status | Attribution / handling |
|---|---|---|---|
| Shapes | [dqev/shaape](https://github.com/dqev/shaape) | **Unverified** — GitHub repository metadata did not declare a license and no root LICENSE was found during this check. | Keep source attribution; inspect nested notices and individual asset terms before redistribution. Do not assume blanket reuse permission. |
| Shapes | [anup-a/svg.shapes](https://github.com/anup-a/svg.shapes) | **Unverified** — GitHub repository metadata did not declare a license and no root LICENSE was found during this check. | Keep source attribution; inspect nested notices and individual asset terms before redistribution. |
| Icons | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | **ISC** — verified from upstream LICENSE. | Preserve copyright and permission notice. Some icons retain upstream Feather attribution notices. |
| Icons | [tabler-icons/tabler-icons](https://github.com/tabler/tabler-icons) | **MIT** — verified from the official Tabler Icons repository README and LICENSE. | Preserve copyright and permission notice. |
| Icons | [iconoir-icons/iconoir](https://github.com/iconoir-icons/iconoir) | **MIT** — verified from upstream LICENSE. | Preserve copyright and permission notice. |
| Illustrations | [elizabetdev/react-kawaii](https://github.com/elizabetdev/react-kawaii) | **MIT** — verified from upstream LICENSE.md. | Preserve copyright and permission notice. |
| Animations | [LottieFiles/generative-icons](https://github.com/LottieFiles/generative-icons) | **MIT** — verified from upstream LICENSE. | Preserve copyright and permission notice; review any bundled third-party assets individually. |
| Animations | [basmilius/meteocons](https://github.com/basmilius/meteocons) | **MIT** — verified from upstream LICENSE. | Preserve copyright and permission notice. |

## Ingestion policy
- Every source is cloned with `git clone --depth 1`.
- A failed upstream clone must not block other sources; each source step is best-effort.
- Existing local files are retained and are not overwritten by ingestion.
- The catalog is regenerated from files actually present in the repository. Counts are exact per category, and `files` contains the complete sorted path list (not a truncated sample).
- A missing or unverified license is a review blocker for redistribution, not permission to use the asset without restriction.

 
## Generated sound effects
- Product-story SFX are synthesized at render time by `scripts/generate-sfx.py` using Python's standard-library waveform generation and FFmpeg AAC encoding.
- No third-party recordings, samples, or bundled audio packs are used; the whoosh, pop, and closing chime are original mathematical syntheses.
- Output: stereo PCM WAV at 48 kHz plus an AAC preview/master; the final MP4 audio stream is AAC at 48 kHz.

## Project-specific typography
- Arabic typeface: [IBM Plex](https://github.com/IBM/plex) — SIL Open Font License 1.1; installed in GitHub Actions from the Ubuntu `fonts-ibm-plex` package and loaded by Chromium before frame rendering. Preserve the upstream OFL license and copyright notices when redistributing font files.
