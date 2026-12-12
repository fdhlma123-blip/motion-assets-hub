export const scene = {
  id: "practical-fix",
  durationMs: 4500,
  narration: "استبدل الإطار المزدحم بنقطة تركيز واحدة، واجعل الانتقال نظيفاً حتى تصل الفكرة بلا ضجيج.",
  title: "الحل: فكرة واحدة واضحة",
  callToAction: "قلّل العناصر، ووجّه العين إلى الأهم",
  language: "ar",
  points: [
    { label: "إطار مزدحم", icon: "assets/icons/_sources/lucide-icons/icons/layers.svg" },
    { label: "نقطة تركيز واحدة + انتقال نظيف", icon: "assets/icons/_sources/lucide-icons/icons/focus.svg" }
  ],
  composition: { layout: "split-before-after", direction: "rtl", camera: { move: "diagonal-push", durationMs: 4500 } },
  elementMotion: {
    title: { enter: { type: "rotate", durationMs: 780, easing: "punchBack" }, exit: { type: "shrink", from: 0.76, durationMs: 430, easing: "snappyInOut" } },
    subtitle: { enter: { type: "slide-left", distance: 104, durationMs: 720, easing: "smoothOut" }, exit: { type: "drop", distance: 62, durationMs: 430, easing: "snappyInOut" } },
    cards: {
      enter: { type: "pop", from: 0.42, durationMs: 740, easing: "punchBack", variants: [
        { type: "drop", distance: 170, durationMs: 650, easing: "smoothOut" },
        { type: "slide-right", distance: 190, durationMs: 720, easing: "snappyInOut" }
      ] },
      exit: { type: "rotate-out", durationMs: 440, easing: "snappyInOut", variants: [
        { type: "blur-out", durationMs: 420, easing: "smoothOut" },
        { type: "exit-left", distance: 120, durationMs: 430, easing: "snappyInOut" }
      ] }
    },
    icons: {
      enter: { type: "slide-right", distance: 140, durationMs: 780, easing: "smoothOut", variants: [
        { type: "rotate", durationMs: 820, easing: "punchBack" },
        { type: "pop", from: 0.24, durationMs: 600, easing: "punchBack" }
      ] },
      exit: { type: "shrink", from: 0.52, durationMs: 430, easing: "snappyInOut", variants: [
        { type: "exit-right", distance: 110, durationMs: 420, easing: "snappyInOut" },
        { type: "drop", distance: 80, durationMs: 430, easing: "snappyInOut" }
      ] }
    },
    shapes: { enter: { type: "rotate", durationMs: 960, easing: "punchBack" }, exit: { type: "blur-out", durationMs: 460, easing: "smoothOut" } },
    background: { enter: { type: "slide-left", distance: 130, durationMs: 1420, easing: "smoothOut" }, exit: { type: "exit-right", distance: 70, durationMs: 520, easing: "snappyInOut" } }
  },
  motion: { id: "slide-ltr" },
  transition: { id: "diagonal-slice", durationMs: 440 },
  background: { id: "violet-orbit" },
  assets: [
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/layers.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/icons/focus.svg" }
  ]
};
export default scene;
