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
      { role: "cta", text: "ابدأ الآن", motion: "kerning-focus" }
    ]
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
