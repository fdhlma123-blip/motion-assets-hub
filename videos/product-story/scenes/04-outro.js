export const scene = {
  id: "outro",
  durationMs: 3500,
  narration: "ركّب مشهدك التالي، ودع كل عنصر يتحرك بالطريقة التي تخدم قصتك.",
  title: "ركّب مشهدك التالي",
  callToAction: "ابدأ من الفكرة، ودع الحركة تشرحها",
  composition: { layout: "minimal-kinetic-endcard", direction: "rtl", camera: { move: "slow-push-in", durationMs: 3500 } },
  elementMotion: {
    title: { enter: { type: "scale", from: 0.58, durationMs: 880, easing: "punchBack" }, exit: { type: "blur-out", durationMs: 480, easing: "snappyInOut" } },
    subtitle: { enter: { type: "rise", distance: 68, delayMs: 260, durationMs: 820, easing: "smoothOut" }, exit: { type: "exit-left", distance: 92, durationMs: 460, easing: "snappyInOut" } },
    cards: { enter: { type: "fade", durationMs: 720, easing: "smoothOut" }, exit: { type: "rotate-out", durationMs: 470, easing: "snappyInOut" } },
    icons: { enter: { type: "slide-right", distance: 130, durationMs: 920, easing: "smoothOut" }, exit: { type: "drop", distance: 90, durationMs: 460, easing: "snappyInOut" } },
    shapes: { enter: { type: "rotate", durationMs: 1050, easing: "punchBack" }, exit: { type: "exit-right", distance: 100, durationMs: 480, easing: "snappyInOut" } },
    background: { enter: { type: "scale", from: 1.16, durationMs: 1500, easing: "smoothOut" }, exit: { type: "fade", durationMs: 580, easing: "snappyInOut" } }
  },
  motion: { id: "kerning-focus" },
  transition: { id: "grain-dissolve", durationMs: 390 },
  background: { id: "mono-kinetic" },
  assets: [
    { type: "icon", path: "assets/icons/_sources/lucide-icons/rocket.svg" },
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" }
  ]
};
export default scene;
