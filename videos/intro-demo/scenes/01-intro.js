// Assets from catalog.json: Arrow_1.svg and Astronaut.tsx. Choices: aurora-depth background, rise-mask motion, shape-wipe transition.
export const scene = {
  id: "intro",
  durationMs: 2600,
  narration: "كل مشروع بصري يبدأ بفكرة واضحة، ثم تتحول الفكرة إلى مشهد.",
  title: "من الفكرة إلى المشهد",
  composition: {
    layout: "hero-asymmetric",
    direction: "rtl",
    camera: { move: "slow-push-in", durationMs: 2400 },
    layers: [
      { role: "illustration", asset: "assets/illustrations/_sources/react-kawaii/packages/react-kawaii/src/components/Astronaut.tsx", anchor: "left-center", scale: 0.82 },
      { role: "shape-accent", asset: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg", anchor: "right-bottom", scale: 0.7, rotateDeg: -12 },
      { role: "title", text: "الفكرة أولاً", motion: "rise-mask" }
    ]
  },
  motion: { id: "rise-mask", axis: "y", distance: 42, staggerMs: 45 },
  transition: { id: "shape-wipe", type: "mask", direction: "left-to-right", durationMs: 450 },
  background: { id: "aurora-depth", type: "gradient-stack" },
  assets: [
    { type: "illustration", path: "assets/illustrations/_sources/react-kawaii/packages/react-kawaii/src/components/Astronaut.tsx" },
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" }
  ]
};
export default scene;
