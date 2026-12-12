# Asset sources and license register

This repository keeps upstream source trees under `assets/**/_sources/<source-name>/`.
Ingestion is additive: existing files are not deleted or overwritten. Each upstream
repository's own LICENSE, NOTICE, and attribution files are retained when present.

| Category | Upstream | License status | Attribution / handling |
|---|---|---|---|
| Shapes | [dqev/shaape](https://github.com/dqev/shaape) | **Unverified** — GitHub repository metadata did not declare a license and no root LICENSE was found during this check. | Keep source attribution; inspect nested notices and individual asset terms before redistribution. Do not assume blanket reuse permission. |
| Shapes | [anup-a/svg.shapes](https://github.com/anup-a/svg.shapes) | **Unverified** — GitHub repository metadata did not declare a license and no root LICENSE was found during this check. | Keep source attribution; inspect nested notices and individual asset terms before redistribution. |
| Icons | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | **ISC** — verified from upstream LICENSE. | Preserve copyright and permission notice. Some icons retain upstream Feather attribution notices. |
| Icons | [tabler-icons/tabler-icons](https://github.com/tabler-icons/tabler-icons) | **Unverified / upstream lookup required** — the requested repository endpoint was not available during this check. | Ingestion is best-effort; do not attribute a license until the source and its LICENSE file are confirmed. |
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
