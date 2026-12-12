export const transitions = [
  { id: "shape-wipe", type: "mask", direction: "left-to-right", durationMs: 450 },
  { id: "iris-zoom", type: "scale-mask", origin: "center", durationMs: 550 },
  { id: "parallax-push", type: "camera", direction: "right", durationMs: 500 },
  { id: "diagonal-slice", type: "clip", angleDeg: -18, durationMs: 420 },
  { id: "grain-dissolve", type: "blend", durationMs: 380 },
];
