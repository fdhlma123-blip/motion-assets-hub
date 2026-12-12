// Catalog assets: Tabler outline target.svg + sparkles.svg. Treatment: warm-editorial / rise-mask / shape-wipe.
export const scene = {
  id: "launch-call-to-action",
  durationMs: 2400,
  title: "ابدأ مشروعك القادم",
  narration: "اختر رسالتك، انتقِ أصولك، ودع الحركة تصنع الفرق. انطلق الآن.",
  callToAction: "استكشف المكتبة وابدأ",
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
