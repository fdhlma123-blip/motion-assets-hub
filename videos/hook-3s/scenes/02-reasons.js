export const scene = {
  id: "three-reasons",
  durationMs: 4500,
  narration: "عنوان مبهم لا يَعِد بشيء، وسكون بلا إيقاع، ثم تكدّس بصري يشتت العين قبل أن تفهم الرسالة.",
  title: "ثلاثة أخطاء تطرد المشاهد",
  callToAction: "إذا غاب الوضوح والإيقاع، يبدأ التمرير",
  language: "ar",
  points: [
    { label: "عنوان مبهم", icon: "assets/icons/_sources/lucide-icons/icons/text-cursor.svg" },
    { label: "سكون بلا إيقاع", icon: "assets/icons/_sources/lucide-icons/icons/pause.svg" },
    { label: "تكدّس بصري", icon: "assets/icons/_sources/lucide-icons/icons/layers.svg" }
  ],
  composition: { layout: "three-reason-tiles", direction: "rtl", camera: { move: "horizontal-parallax", distancePx: 34, durationMs: 4500 } },
  elementMotion: {
    title: { enter: { type: "slide-right", distance: 120, durationMs: 640, easing: "snappyInOut" }, exit: { type: "shrink", from: 0.82, durationMs: 380, easing: "snappyInOut" } },
    subtitle: { enter: { type: "rise", distance: 54, delayMs: 220, durationMs: 680, easing: "smoothOut" }, exit: { type: "exit-right", distance: 86, durationMs: 390, easing: "snappyInOut" } },
    cards: {
      enter: { type: "scale", from: 0.52, durationMs: 720, staggerMs: 180, easing: "punchBack", variants: [
        { type: "slide-left", distance: 180, durationMs: 660, easing: "smoothOut" },
        { type: "drop", distance: 150, durationMs: 620, easing: "punchBack" },
        { type: "rotate", durationMs: 760, easing: "punchBack" }
      ] },
      exit: { type: "blur-out", durationMs: 420, easing: "smoothOut", variants: [
        { type: "exit-right", distance: 120, durationMs: 400, easing: "snappyInOut" },
        { type: "shrink", from: 0.64, durationMs: 420, easing: "snappyInOut" },
        { type: "rotate-out", durationMs: 440, easing: "snappyInOut" }
      ] }
    },
    icons: {
      enter: { type: "rotate", durationMs: 740, staggerMs: 160, easing: "punchBack", variants: [
        { type: "pop", from: 0.2, durationMs: 560, easing: "punchBack" },
        { type: "slide-right", distance: 110, durationMs: 620, easing: "smoothOut" },
        { type: "rotate", durationMs: 820, easing: "punchBack" }
      ] },
      exit: { type: "drop", distance: 72, durationMs: 420, easing: "snappyInOut", variants: [
        { type: "blur-out", durationMs: 420, easing: "smoothOut" },
        { type: "exit-left", distance: 90, durationMs: 400, easing: "snappyInOut" },
        { type: "shrink", from: 0.48, durationMs: 420, easing: "snappyInOut" }
      ] }
    },
    shapes: { enter: { type: "drop", distance: 130, durationMs: 820, easing: "smoothOut" }, exit: { type: "exit-left", distance: 100, durationMs: 440, easing: "snappyInOut" } },
    background: { enter: { type: "rotate", durationMs: 1380, easing: "smoothOut" }, exit: { type: "shrink", from: 0.95, durationMs: 520, easing: "snappyInOut" } }
  },
  motion: { id: "scale-settle" },
  transition: { id: "iris-zoom", durationMs: 500 },
  background: { id: "graphite-blueprint" },
  assets: [
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/text-cursor.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/pause.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/layers.svg" }
  ]
};
export default scene;
