/**
 * Composable background recipes.
 * A recipe describes independent layers; the renderer decides how to paint them.
 * Keep IDs unique so motion/selector.js can prevent adjacent repetition.
 */
export const backgrounds = [
  {
    id: "aurora-depth",
    type: "gradient-stack",
    palette: ["#071A2B", "#123B55", "#1D6A73"],
    layers: [
      { kind: "radial-glow", anchor: "top-right", opacity: 0.72, scale: 1.2 },
      { kind: "linear-gradient", angle: 138, opacity: 1 },
      { kind: "grain", opacity: 0.045, blend: "soft-light" }
    ],
    motion: { kind: "slow-drift", axis: "xy", durationMs: 12000 }
  },
  {
    id: "graphite-blueprint",
    type: "technical-grid",
    palette: ["#101820", "#1B2B38", "#6CC7D0"],
    layers: [
      { kind: "fine-grid", spacingPx: 36, opacity: 0.16 },
      { kind: "major-grid", spacingPx: 180, opacity: 0.22 },
      { kind: "edge-vignette", opacity: 0.42 }
    ],
    motion: { kind: "parallax", axis: "x", distancePx: 28, durationMs: 9000 }
  },
  {
    id: "warm-editorial",
    type: "paper-gradient",
    palette: ["#F2E8D8", "#D9C5A7", "#7A4F35"],
    layers: [
      { kind: "paper-noise", opacity: 0.08 },
      { kind: "soft-spotlight", anchor: "left-center", opacity: 0.5 },
      { kind: "edge-shade", opacity: 0.12 }
    ],
    motion: { kind: "breathing-scale", from: 1, to: 1.025, durationMs: 10000 }
  },
  {
    id: "violet-orbit",
    type: "orbital-geometry",
    palette: ["#120F24", "#30245C", "#B59BFF"],
    layers: [
      { kind: "orbit-rings", count: 4, center: "right-center", opacity: 0.3 },
      { kind: "radial-glow", anchor: "right-center", opacity: 0.62 },
      { kind: "star-points", count: 24, opacity: 0.34 }
    ],
    motion: { kind: "slow-rotation", degrees: 12, durationMs: 16000 }
  },
  {
    id: "mono-kinetic",
    type: "minimal-contrast",
    palette: ["#090B0F", "#20252D", "#F4F6F8"],
    layers: [
      { kind: "diagonal-bands", angle: -24, spacingPx: 96, opacity: 0.13 },
      { kind: "grain", opacity: 0.035 },
      { kind: "center-falloff", opacity: 0.48 }
    ],
    motion: { kind: "subtle-pan", axis: "y", distancePx: 18, durationMs: 11000 }
  },
  {
    id: "dot-matrix",
    type: "pattern-field",
    palette: ["#0B2024", "#123A3F", "#67D6B5"],
    layers: [
      { kind: "dot-matrix", cellPx: 26, radiusPx: 1.3, opacity: 0.25 },
      { kind: "color-wash", anchor: "bottom-left", opacity: 0.55 }
    ],
    motion: { kind: "pattern-drift", distancePx: 84, durationMs: 14000 }
  }
];

/** Return a safe, independently composable background descriptor. */
export function composeBackground(id, overrides = {}) {
  const recipe = backgrounds.find((item) => item.id === id);
  if (!recipe) throw new Error(`Unknown background recipe: ${id}`);
  return {
    ...recipe,
    palette: [...recipe.palette],
    layers: recipe.layers.map((layer) => ({ ...layer })),
    motion: { ...recipe.motion },
    ...overrides
  };
}
