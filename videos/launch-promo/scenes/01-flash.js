// Catalog assets: Tabler outline rocket.svg + shaape shape excluded; selected Tabler-only iconography. Treatment: mono-kinetic / kerning-focus / grain-dissolve.
export const scene = {
  id: "flash-opening",
  durationMs: 1800,
  title: "فكرتك تستحق إطلاقاً أقوى",
  narration: "لا تكتفِ بمشهد عادي. أطلق رسالتك بصرياً.",
  callToAction: "حوّل الفكرة إلى تجربة",
  elementMotion: {
    "title": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "kerning-focus",
        "from": 0.55
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "rotate-out"
      }
    },
    "subtitle": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "preset": "slide-rtl",
        "distance": 110
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "drop",
        "distance": 64
      }
    },
    "cards": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "pop",
        "from": 0.5
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-left",
        "distance": 110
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
        "type": "shrink",
        "from": 0.55
      }
    },
    "shapes": {
      "enter": {
        "durationMs": 520,
        "easing": "smoothOut",
        "type": "rise",
        "distance": 100
      },
      "exit": {
        "durationMs": 380,
        "easing": "snappyInOut",
        "type": "exit-right",
        "distance": 90
      }
    },
    "background": {
      "enter": {
        "durationMs": 650,
        "easing": "smoothOut",
        "type": "scale",
        "from": 1.14
      },
      "exit": {
        "durationMs": 340,
        "easing": "snappyInOut",
        "type": "fade"
      }
    }
  },
  motion: { id: "kerning-focus", axis: "tracking", from: 14, to: 0, staggerMs: 24, blurPx: 5 },
  transition: { id: "grain-dissolve", type: "blend", durationMs: 380 },
  background: { id: "mono-kinetic", type: "minimal-contrast", palette: ["#080B12","#1D2634","#6DE0C2"] },
  assets: [
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/rocket.svg" }
  ],
  composition: { layout: "oversized-type", direction: "rtl", camera: { move: "snap-push", durationMs: 700 } }
};
export default scene;
