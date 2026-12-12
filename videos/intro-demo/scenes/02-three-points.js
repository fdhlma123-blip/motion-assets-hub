// Assets from catalog.json: activity.svg, layers.svg, and zap.svg. Choices: graphite-blueprint background, scale-settle motion, iris-zoom transition.
export const scene = {
  id: "three-points",
  durationMs: 3600,
  narration: "ثلاث ركائز تصنع الفرق: أصول حقيقية، وتنوع بصري، وحركة تخدم المعنى.",
  title: "ثلاث ركائز",
  points: [
    { number: "01", label: "أصول حقيقية", icon: "assets/icons/_sources/lucide-icons/activity.svg" },
    { number: "02", label: "تنوع بصري", icon: "assets/icons/_sources/lucide-icons/layers.svg" },
    { number: "03", label: "حركة هادفة", icon: "assets/icons/_sources/lucide-icons/zap.svg" }
  ],
  composition: {
    layout: "three-card-orbit",
    direction: "rtl",
    camera: { move: "horizontal-parallax", distancePx: 34 },
    staggerMs: 120,
    iconTreatment: "stroke-draw"
  },
  elementMotion: {
    "title": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "slide-ltr",
        "distance": 84
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "fade"
      }
    },
    "subtitle": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "rise",
        "distance": 44,
        "delayMs": 100
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-right",
        "distance": 70
      }
    },
    "cards": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "scale",
        "from": 0.68,
        "staggerMs": 120
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "drop",
        "distance": 68
      }
    },
    "icons": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "pop",
        "from": 0.45,
        "staggerMs": 150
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
        "type": "exit-left",
        "distance": 80
      }
    },
    "background": {
      "enter": {
        "durationMs": 1100,
        "easing": "smoothOut",
        "type": "rotate"
      },
      "exit": {
        "durationMs": 460,
        "easing": "snappyInOut",
        "type": "fade"
      }
    }
  },
  motion: { id: "scale-settle", axis: "scale", from: 0.84, to: 1, staggerMs: 50, blurPx: 4 },
  transition: { id: "iris-zoom", type: "scale-mask", origin: "center", durationMs: 550 },
  background: { id: "graphite-blueprint", type: "technical-grid" },
  assets: [
    { type: "icon", path: "assets/icons/_sources/lucide-icons/activity.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/layers.svg" },
    { type: "icon", path: "assets/icons/_sources/lucide-icons/zap.svg" }
  ]
};
export default scene;
