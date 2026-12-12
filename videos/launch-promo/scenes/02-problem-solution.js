// Catalog assets: Tabler outline alert-circle.svg + cloud.svg. Treatment: violet-orbit / slide-rtl / diagonal-slice.
export const scene = {
  id: "problem-solution",
  durationMs: 3200,
  title: "من الفوضى إلى الوضوح",
  narration: "تتشتت الأصول بين مجلدات ومصادر كثيرة. الحل: مكتبة موحدة، واختيار ذكي، وسير عمل قابل لإعادة الاستخدام.",
  points: [
    { number: "01", label: "تشتت الأصول" },
    { number: "02", label: "مكتبة موحدة" }
  ],
  elementMotion: {
    "title": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "slide-rtl",
        "distance": 90
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-left",
        "distance": 100
      }
    },
    "subtitle": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "rise",
        "distance": 56
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "blur-out"
      }
    },
    "cards": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "pop",
        "from": 0.66,
        "staggerMs": 100
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "shrink",
        "from": 0.72
      }
    },
    "icons": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "scale",
        "from": 0.4,
        "staggerMs": 140
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "rotate-out"
      }
    },
    "shapes": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "rotate"
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-right",
        "distance": 84
      }
    },
    "background": {
      "enter": {
        "durationMs": 1000,
        "easing": "smoothOut",
        "type": "rotate"
      },
      "exit": {
        "durationMs": 400,
        "easing": "snappyInOut",
        "type": "fade"
      }
    }
  },
  motion: { id: "slide-rtl", axis: "x", distance: 64, staggerMs: 30, blurPx: 0 },
  transition: { id: "diagonal-slice", type: "clip", angleDeg: -18, durationMs: 420 },
  background: { id: "violet-orbit", type: "orbital-geometry", palette: ["#120F24","#30245C","#B59BFF"] },
  assets: [
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/alert-circle.svg" },
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/cloud.svg" }
  ],
  composition: { layout: "contrast-pair", direction: "rtl", camera: { move: "parallax-push", distancePx: 40 } }
};
export default scene;
