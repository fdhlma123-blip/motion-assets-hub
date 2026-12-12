// Catalog assets: Tabler outline target.svg + sparkles.svg. Treatment: warm-editorial / rise-mask / shape-wipe.
export const scene = {
  id: "launch-call-to-action",
  durationMs: 2400,
  title: "ابدأ مشروعك القادم",
  narration: "اختر رسالتك، انتقِ أصولك، ودع الحركة تصنع الفرق. انطلق الآن.",
  callToAction: "استكشف المكتبة وابدأ",
  elementMotion: {
    "title": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "slide-rtl",
        "distance": 96
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "shrink",
        "from": 0.8
      }
    },
    "subtitle": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "rise-mask",
        "distance": 50
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-left",
        "distance": 76
      }
    },
    "cards": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "pop",
        "from": 0.58
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "drop",
        "distance": 74
      }
    },
    "icons": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "rotate"
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "fade"
      }
    },
    "shapes": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "scale",
        "from": 0.5
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "rotate-out"
      }
    },
    "background": {
      "enter": {
        "durationMs": 850,
        "easing": "smoothOut",
        "type": "rise",
        "distance": 22
      },
      "exit": {
        "durationMs": 420,
        "easing": "snappyInOut",
        "type": "fade"
      }
    }
  },
  motion: { id: "rise-mask", axis: "y", distance: 42, staggerMs: 45, blurPx: 0 },
  transition: { id: "shape-wipe", type: "mask", direction: "left-to-right", durationMs: 450 },
  background: { id: "warm-editorial", type: "paper-gradient", palette: ["#F2E8D8","#D9C5A7","#7A4F35"] },
  assets: [
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/target.svg" },
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/sparkles.svg" }
  ],
  composition: { layout: "editorial-cta", direction: "rtl", camera: { move: "settle", durationMs: 1100 } }
};
export default scene;
