export const scene = {
  id: "opening",
  durationMs: 3500,
  narration: "من فكرة إلى مشهد؛ نبدأ بالمعنى، ثم نبني حوله حركة وشكلاً.",
  title: "من فكرة إلى مشهد",
  callToAction: "كل تفصيلة تخدم الفكرة",
  composition: { layout: "curved-hero", direction: "rtl", camera: { move: "slow-orbit", durationMs: 3500 } },
  elementMotion: {
    title: { enter: { type: "rise", durationMs: 680, easing: "smoothOut", distance: 86 }, exit: { type: "exit-left", durationMs: 430, easing: "snappyInOut", distance: 92 } },
    subtitle: { enter: { type: "fade", durationMs: 820, delayMs: 280, easing: "smoothOut" }, exit: { type: "blur-out", durationMs: 390, easing: "snappyInOut" } },
    cards: { enter: { type: "pop", from: 0.62, durationMs: 720, easing: "punchBack" }, exit: { type: "drop", distance: 74, durationMs: 440, easing: "snappyInOut" } },
    icons: { enter: { type: "rotate", delayMs: 520, durationMs: 760, easing: "punchBack" }, exit: { type: "exit-right", distance: 88, durationMs: 420, easing: "snappyInOut" } },
    shapes: { enter: { type: "slide-left", distance: 150, durationMs: 900, easing: "smoothOut" }, exit: { type: "shrink", from: 0.68, durationMs: 480, easing: "snappyInOut" } },
    background: { enter: { type: "scale", from: 1.12, durationMs: 1400, easing: "smoothOut" }, exit: { type: "fade", durationMs: 600, easing: "snappyInOut" } }
  },
  motion: { id: "rise-mask" },
  transition: { id: "shape-wipe", durationMs: 460 },
  background: { id: "aurora-depth" },
  assets: [
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/sparkles.svg" }
  ]
};
export default scene;
