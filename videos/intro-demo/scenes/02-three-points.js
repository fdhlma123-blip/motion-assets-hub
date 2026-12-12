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
