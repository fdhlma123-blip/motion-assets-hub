// Catalog assets: Tabler outline rocket.svg + shaape shape excluded; selected Tabler-only iconography. Treatment: mono-kinetic / kerning-focus / grain-dissolve.
export const scene = {
  id: "flash-opening",
  durationMs: 1800,
  title: "فكرتك تستحق إطلاقاً أقوى",
  narration: "لا تكتفِ بمشهد عادي. أطلق رسالتك بصرياً.",
  callToAction: "حوّل الفكرة إلى تجربة",
  motion: { id: "kerning-focus", axis: "tracking", from: 14, to: 0, staggerMs: 24, blurPx: 5 },
  transition: { id: "grain-dissolve", type: "blend", durationMs: 380 },
  background: { id: "mono-kinetic", type: "minimal-contrast", palette: ["#080B12","#1D2634","#6DE0C2"] },
  assets: [
    { type: "icon", path: "assets/icons/_sources/tabler-icons/icons/outline/rocket.svg" }
  ],
  composition: { layout: "oversized-type", direction: "rtl", camera: { move: "snap-push", durationMs: 700 } }
};
export default scene;
