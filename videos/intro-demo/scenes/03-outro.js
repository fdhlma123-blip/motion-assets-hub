// Assets from catalog.json: rocket.svg and badge-check.svg. Choices: warm-editorial background, kerning-focus motion, diagonal-slice transition.
export const scene = {
  id: "outro",
  durationMs: 2600,
  narration: "ابدأ من رسالتك، اختر الأصل المناسب، واصنع مشهداً لا يشبه غيره. استكشف المكتبة الآن.",
  title: "اصنع مشهداً له بصمته",
  callToAction: "استكشف الأصول وابدأ مشروعك",
  composition: {
    layout: "editorial-end-card",
    direction: "rtl",
    camera: { move: "settle", durationMs: 1200 },
    layers: [
      { role: "primary-icon", asset: "assets/icons/_sources/lucide-icons/rocket.svg", anchor: "center-top", scale: 0.9 },
      { role: "proof-mark", asset: "assets/icons/_sources/lucide-icons/badge-check.svg", anchor: "left-bottom", scale: 0.42 },
      { role: "cta", text: "ابدأ الآن" }
    ]
  },
  elementMotion: {
    "title": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "scale-settle",
        "from": 0.78
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "shrink",
        "from": 0.82
      }
    },
    "subtitle": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "kerning-focus",
        "from": 0.62
      },
      "exit": {
        "durationMs": 420,
        "easing": "snappyInOut",
        "type": "blur"
      }
    },
    "cards": {
      "enter": {
        "durationMs": 650,
        "easing": "smoothOut",
        "type": "fade"
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-right",
        "distance": 90
      }
    },
    "icons": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "rise",
        "distance": 86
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
        "type": "pop",
        "from": 0.55
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-left",
        "distance": 72
      }
    },
    "background": {
      "enter": {
        "durationMs": 800,
        "easing": "smoothOut",
        "type": "scale",
        "from": 1.07
      },
      "exit": {
        "durationMs": 400,
        "easing": "snappyInOut",
        "type": "shrink",
        "from": 0.96
      }
    }
  },
  motion: { id: "kerning-focus", axis: "tracking", from: 12, to: 0, staggerMs: 25, blurPx: 6 },
  transition: { id: "diagonal-slice", type: "clip", angleDeg: -18, durationMs: 420 },
  background: { id: "warm-editorial", type: "paper-gradient" },
  assets: [
    { type: "icon", path: "assets/icons/_sources/lucide-icons/rocket.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/badge-check.svg" }
  ]
};
export default scene;
