// Catalog assets: Tabler outline chart-bar.svg + database.svg + shield-check.svg. Treatment: dot-matrix / scale-settle / iris-zoom.
export const scene = {
  id: "numbers-and-benefits",
  durationMs: 3600,
  title: "كل ما تحتاجه في مكان واحد",
  narration: "آلاف الأصول، مصادر متعددة، واختيارات بصرية متنوعة. كتالوج منظم، ومشاهد قابلة للتحقق، وتصيير سحابي.",
  points: [
    { number: "01", value: "13,770+", label: "أيقونة" },
    { number: "02", value: "1,631+", label: "شكل بصري" },
    { number: "03", value: "18,704+", label: "حركة ورسوم" }
  ],
  elementMotion: {
    "title": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "scale-settle",
        "from": 0.72
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-left",
        "distance": 80
      }
    },
    "subtitle": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "slide-ltr",
        "distance": 72
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "fade"
      }
    },
    "cards": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "rise",
        "distance": 92,
        "staggerMs": 115
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "rotate-out"
      }
    },
    "icons": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "pop",
        "from": 0.48,
        "staggerMs": 145
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-right",
        "distance": 72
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
        "type": "shrink",
        "from": 0.65
      }
    },
    "background": {
      "enter": {
        "durationMs": 900,
        "easing": "smoothOut",
        "type": "scale",
        "from": 1.08
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-left",
        "distance": 36
      }
    }
  },
  motion: { id: "scale-settle", axis: "scale", from: 0.84, to: 1, staggerMs: 50, blurPx: 4 },
  transition: { id: "iris-zoom", type: "scale-mask", origin: "center", durationMs: 550 },
  background: { id: "dot-matrix", type: "pattern-field", palette: ["#0B2024","#123A3F","#67D6B5"] },
  assets: [
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/chart-bar.svg" },
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/database.svg" },
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/shield-check.svg" }
  ],
  composition: { layout: "three-benefit-panels", direction: "rtl", staggerMs: 130 }
};
export default scene;
