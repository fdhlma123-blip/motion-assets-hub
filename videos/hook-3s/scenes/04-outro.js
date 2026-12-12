export const scene = {
  id: "meaning-before-decoration",
  durationMs: 3000,
  narration: "ابدأ بالمعنى لا بالزخرفة. امنح المشاهد فكرة واحدة تستحق أن يبقى من أجلها.",
  title: "ابدأ بالمعنى لا بالزخرفة",
  callToAction: "وضوح الفكرة يسبق أي مؤثر بصري",
  language: "ar",
  composition: { layout: "minimal-kinetic-endcard", direction: "rtl", camera: { move: "slow-push-in", durationMs: 3000 } },
  elementMotion: {
    title: { enter: { type: "scale", from: 0.58, durationMs: 760, easing: "punchBack" }, exit: { type: "blur-out", durationMs: 430, easing: "snappyInOut" } },
    subtitle: { enter: { type: "fade", delayMs: 240, durationMs: 760, easing: "smoothOut" }, exit: { type: "exit-left", distance: 96, durationMs: 430, easing: "snappyInOut" } },
    cards: { enter: { type: "fade", durationMs: 720, easing: "smoothOut" }, exit: { type: "rotate-out", durationMs: 460, easing: "snappyInOut" } },
    icons: { enter: { type: "rise", distance: 76, durationMs: 880, easing: "smoothOut" }, exit: { type: "drop", distance: 88, durationMs: 440, easing: "snappyInOut" } },
    shapes: { enter: { type: "pop", from: 0.3, durationMs: 980, easing: "punchBack" }, exit: { type: "exit-right", distance: 110, durationMs: 460, easing: "snappyInOut" } },
    background: { enter: { type: "slide-right", distance: 96, durationMs: 1320, easing: "smoothOut" }, exit: { type: "fade", durationMs: 540, easing: "snappyInOut" } }
  },
  motion: { id: "kerning-focus" },
  transition: { id: "grain-dissolve", durationMs: 380 },
  background: { id: "mono-kinetic" },
  assets: [
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/target.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/sparkles.svg" },
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" }
  ]
};
export default scene;
