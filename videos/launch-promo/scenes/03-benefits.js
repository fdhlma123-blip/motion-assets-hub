// Catalog assets: Tabler outline chart-bar.svg + database.svg + shield-check.svg. Treatment: dot-matrix / scale-settle / iris-zoom.
export const scene = {
  id: "numbers-and-benefits",
  durationMs: 3600,
  title: "كل ما تحتاجه في مكان واحد",
  narration: "آلاف الأصول، مصادر متعددة، واختيارات بصرية متنوعة. كتالوج منظم، ومشاهد قابلة للتحقق، وتصيير سحابي.",
  points: [
    { number: "01", label: "أصول منظمة" },
    { number: "02", label: "تنوع بصري" },
    { number: "03", label: "تصيير سحابي" }
  ],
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
