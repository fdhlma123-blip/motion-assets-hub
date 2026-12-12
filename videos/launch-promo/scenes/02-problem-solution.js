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
