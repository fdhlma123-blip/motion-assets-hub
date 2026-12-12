export const scene = {
  id: "opening-three-seconds",
  durationMs: 3000,
  narration: "ثلاث ثوانٍ تحسم البقاء. تمرير سريع يتجاوز المحتوى، أو حركة فورية تمنح العين سبباً للتوقف.",
  title: "ثلاث ثوانٍ تحسم البقاء",
  callToAction: "الحركة ذات المعنى توقف التمرير",
  language: "ar",
  points: [
    { label: "تمرير سريع", icon: "assets/icons/_sources/tabler-icons/icons/outline/swipe.svg" },
    { label: "حركة فورية", icon: "assets/icons/_sources/lucide-icons/icons/zap.svg" }
  ],
  composition: { layout: "kinetic-scroll-versus-motion", direction: "rtl", camera: { move: "snap-push-then-settle", durationMs: 3000 } },
  elementMotion: {
    title: { enter: { type: "rise", distance: 92, durationMs: 520, easing: "punchBack" }, exit: { type: "exit-left", distance: 88, durationMs: 360, easing: "snappyInOut" } },
    subtitle: { enter: { type: "fade", delayMs: 180, durationMs: 560, easing: "smoothOut" }, exit: { type: "blur-out", durationMs: 340, easing: "snappyInOut" } },
    cards: {
      enter: { type: "slide-left", distance: 170, durationMs: 620, easing: "snappyInOut", variants: [
        { type: "slide-left", distance: 210, durationMs: 520, easing: "snappyInOut" },
        { type: "pop", from: 0.34, durationMs: 680, easing: "punchBack" }
      ] },
      exit: { type: "drop", distance: 80, durationMs: 360, easing: "snappyInOut" }
    },
    icons: { enter: { type: "rotate", delayMs: 100, durationMs: 650, easing: "punchBack", variants: [
      { type: "slide-right", distance: 100, durationMs: 500, easing: "smoothOut" },
      { type: "pop", from: 0.2, durationMs: 540, easing: "punchBack" }
    ] }, exit: { type: "exit-right", distance: 90, durationMs: 360, easing: "snappyInOut" } },
    shapes: { enter: { type: "slide-right", distance: 140, durationMs: 760, easing: "smoothOut" }, exit: { type: "shrink", from: 0.62, durationMs: 420, easing: "snappyInOut" } },
    background: { enter: { type: "scale", from: 1.15, durationMs: 1250, easing: "smoothOut" }, exit: { type: "fade", durationMs: 480, easing: "snappyInOut" } }
  },
  motion: { id: "rise-mask" },
  transition: { id: "shape-wipe", durationMs: 420 },
  background: { id: "aurora-depth" },
  assets: [
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" },
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/swipe.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/zap.svg" }
  ]
};
export default scene;
