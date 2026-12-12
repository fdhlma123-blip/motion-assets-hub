export const scene = {
  id: "catalog-numbers",
  durationMs: 4500,
  narration: "في الكتالوج أكثر من ألف وستمئة شكل، وثلاثة عشر ألفاً وسبعمئة وسبعون أيقونة، وأكثر من ثمانية عشر ألف حركة.",
  title: "الفكرة لها أدواتها",
  callToAction: "أرقام مباشرة من catalog.json",
  points: [
    { value: "1,631", label: "شكلاً بصرياً", icon: "assets/icons/_sources/lucide-icons/shapes.svg" },
    { value: "13,770", label: "أيقونة", icon: "assets/icons/_sources/lucide-icons/grid-3x3.svg" },
    { value: "18,704", label: "حركة ورسماً", icon: "assets/icons/_sources/lucide-icons/activity.svg" }
  ],
  composition: { layout: "metric-cards", direction: "rtl", camera: { move: "horizontal-parallax", distancePx: 42 } },
  elementMotion: {
    title: { enter: { type: "slide-right", distance: 110, durationMs: 620, easing: "snappyInOut" }, exit: { type: "fade", durationMs: 380, easing: "smoothOut" } },
    subtitle: { enter: { type: "rise", distance: 52, delayMs: 180, durationMs: 650, easing: "smoothOut" }, exit: { type: "exit-right", distance: 74, durationMs: 400, easing: "snappyInOut" } },
    cards: { enter: { type: "scale", from: 0.48, durationMs: 680, staggerMs: 170, easing: "punchBack" }, exit: { type: "rotate-out", durationMs: 460, easing: "snappyInOut" } },
    icons: { enter: { type: "pop", from: 0.28, delayMs: 120, staggerMs: 210, durationMs: 560, easing: "punchBack" }, exit: { type: "blur-out", durationMs: 420, easing: "smoothOut" } },
    shapes: { enter: { type: "drop", distance: 100, durationMs: 760, easing: "smoothOut" }, exit: { type: "exit-left", distance: 96, durationMs: 440, easing: "snappyInOut" } },
    background: { enter: { type: "rotate", durationMs: 1200, easing: "smoothOut" }, exit: { type: "shrink", from: 0.96, durationMs: 520, easing: "snappyInOut" } }
  },
  motion: { id: "scale-settle" },
  transition: { id: "iris-zoom", durationMs: 540 },
  background: { id: "graphite-blueprint" },
  assets: [
    { type: "icon", path: "assets/icons/_sources/lucide-icons/shapes.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/grid-3x3.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/activity.svg" }
  ]
};
export default scene;
