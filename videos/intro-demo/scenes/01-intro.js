// Assets from catalog.json: Arrow_1.svg and Astronaut.tsx. Choices: aurora-depth background, rise-mask motion, shape-wipe transition.
export const scene = {
  id: "intro",
  durationMs: 2600,
  narration: "كل مشروع بصري يبدأ بفكرة واضحة، ثم تتحول الفكرة إلى مشهد.",
  title: "من الفكرة إلى المشهد",
  composition: {
    layout: "hero-asymmetric",
    direction: "rtl",
    camera: { move: "slow-push-in", durationMs: 2400 },
    layers: [
      { role: "illustration", asset: "assets/illustrations/_sources/react-kawaii/packages/react-kawaii/src/components/Astronaut.tsx", anchor: "left-center", scale: 0.82 },
      { role: "shape-accent", asset: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg", anchor: "right-bottom", scale: 0.7, rotateDeg: -12 },
      { role: "title", text: "الفكرة أولاً" }
    ]
  },
  elementMotion: {
    "title": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "rise-mask",
        "distance": 68
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-left",
        "distance": 90
      }
    },
    "subtitle": {
      "enter": {
        "durationMs": 700,
        "easing": "smoothOut",
        "type": "fade"
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "drop",
        "distance": 38
      }
    },
    "cards": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "pop",
        "from": 0.62,
        "staggerMs": 90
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
        "type": "rotate"
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-right",
        "distance": 62
      }
    },
    "shapes": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "slide-left",
        "distance": 100
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "shrink",
        "from": 0.72
      }
    },
    "background": {
      "enter": {
        "durationMs": 900,
        "easing": "smoothOut",
        "type": "scale",
        "from": 1.1
      },
      "exit": {
        "durationMs": 500,
        "easing": "snappyInOut",
        "type": "fade"
      }
    }
  },
  motion: { id: "rise-mask", axis: "y", distance: 42, staggerMs: 45 },
  transition: { id: "shape-wipe", type: "mask", direction: "left-to-right", durationMs: 450 },
  background: { id: "aurora-depth", type: "gradient-stack" },
  assets: [
    { type: "illustration", path: "assets/illustrations/_sources/react-kawaii/packages/react-kawaii/src/components/Astronaut.tsx" },
    { type: "shape", path: "assets/shapes/_sources/shaape/shapes/gradient/Arrow_1.svg" }
  ]
};
export default scene;
