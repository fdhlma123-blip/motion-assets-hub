export const scene = {
  id: "comparison",
  durationMs: 4500,
  narration: "القالب الثابت يكرر الشكل نفسه مهما اختلفت الفكرة. أما التركيب الديناميكي فيختار الحركة والخلفية والأصل حسب المعنى.",
  title: "اختر المعنى، لا القالب",
  points: [
    { number: "01", label: "قالب ثابت متكرر", icon: "assets/icons/_sources/lucide-icons/copy.svg" },
    { number: "02", label: "تركيب ديناميكي حسب المعنى", icon: "assets/icons/_sources/lucide-icons/layers-3.svg" }
  ],
  composition: { layout: "split-contrast", direction: "rtl", camera: { move: "diagonal-push", durationMs: 4500 } },
  elementMotion: {
    title: { enter: { type: "rotate", durationMs: 760, easing: "punchBack" }, exit: { type: "shrink", from: 0.78, durationMs: 420, easing: "snappyInOut" } },
    subtitle: { enter: { type: "slide-left", distance: 90, durationMs: 720, easing: "smoothOut" }, exit: { type: "drop", distance: 60, durationMs: 430, easing: "snappyInOut" } },
    cards: { enter: { type: "slide-left", distance: 150, durationMs: 720, staggerMs: 230, easing: "smoothOut" }, exit: { type: "exit-right", distance: 110, durationMs: 440, easing: "snappyInOut" } },
    icons: { enter: { type: "rotate", delayMs: 180, durationMs: 850, staggerMs: 240, easing: "punchBack" }, exit: { type: "shrink", from: 0.52, durationMs: 420, easing: "snappyInOut" } },
    shapes: { enter: { type: "pop", from: 0.35, durationMs: 900, easing: "punchBack" }, exit: { type: "blur-out", durationMs: 460, easing: "smoothOut" } },
    background: { enter: { type: "slide-right", distance: 120, durationMs: 1300, easing: "smoothOut" }, exit: { type: "exit-left", distance: 60, durationMs: 520, easing: "snappyInOut" } }
  },
  motion: { id: "slide-ltr" },
  transition: { id: "diagonal-slice", durationMs: 430 },
  background: { id: "violet-orbit" },
  assets: [
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/layers-3.svg" }
  ]
};
export default scene;
