/**
 * Composable background recipes.
 * A recipe describes independent layers; the renderer decides how to paint them.
 * Keep IDs unique so motion/selector.js can prevent adjacent repetition.
 */
export const backgrounds = [
  {
    id: "aurora-depth",
    type: "gradient-stack",
    palette: ["#071A2B", "#123B55", "#1D6A73"],
    layers: [
      { kind: "radial-glow", anchor: "top-right", opacity: 0.72, scale: 1.2 },
      { kind: "linear-gradient", angle: 138, opacity: 1 },
      { kind: "grain", opacity: 0.045, blend: "soft-light" }
    ],
    motion: { kind: "slow-drift", axis: "xy", durationMs: 12000 }
  },
  {
    id: "graphite-blueprint",
    type: "technical-grid",
    palette: ["#101820", "#1B2B38", "#6CC7D0"],
    layers: [
      { kind: "fine-grid", spacingPx: 36, opacity: 0.16 },
      { kind: "major-grid", spacingPx: 180, opacity: 0.22 },
      { kind: "edge-vignette", opacity: 0.42 }
    ],
    motion: { kind: "parallax", axis: "x", distancePx: 28, durationMs: 9000 }
  },
  {
    id: "warm-editorial",
    type: "paper-gradient",
    palette: ["#F2E8D8", "#D9C5A7", "#7A4F35"],
    layers: [
      { kind: "paper-noise", opacity: 0.08 },
      { kind: "soft-spotlight", anchor: "left-center", opacity: 0.5 },
      { kind: "edge-shade", opacity: 0.12 }
    ],
    motion: { kind: "breathing-scale", from: 1, to: 1.025, durationMs: 10000 }
  },
  {
    id: "violet-orbit",
    type: "orbital-geometry",
    palette: ["#120F24", "#30245C", "#B59BFF"],
    layers: [
      { kind: "orbit-rings", count: 4, center: "right-center", opacity: 0.3 },
      { kind: "radial-glow", anchor: "right-center", opacity: 0.62 },
      { kind: "star-points", count: 24, opacity: 0.34 }
    ],
    motion: { kind: "slow-rotation", degrees: 12, durationMs: 16000 }
  },
  {
    id: "mono-kinetic",
    type: "minimal-contrast",
    palette: ["#090B0F", "#20252D", "#F4F6F8"],
    layers: [
      { kind: "diagonal-bands", angle: -24, spacingPx: 96, opacity: 0.13 },
      { kind: "grain", opacity: 0.035 },
      { kind: "center-falloff", opacity: 0.48 }
    ],
    motion: { kind: "subtle-pan", axis: "y", distancePx: 18, durationMs: 11000 }
  },
  {
    id: "dot-matrix",
    type: "pattern-field",
    palette: ["#0B2024", "#123A3F", "#67D6B5"],
    layers: [
      { kind: "dot-matrix", cellPx: 26, radiusPx: 1.3, opacity: 0.25 },
      { kind: "color-wash", anchor: "bottom-left", opacity: 0.55 }
    ],
    motion: { kind: "pattern-drift", distancePx: 84, durationMs: 14000 }
  }
,
  { id:"cobalt-signal",type:"gradient-stack",palette:["#071A3A","#164E91","#57C7FF"],layers:[{kind:"radial-glow",anchor:"top-left",opacity:.6},{kind:"grain",opacity:.025}],motion:{kind:"slow-drift",axis:"xy",durationMs:11000} },
  { id:"ember-editorial",type:"paper-gradient",palette:["#28120F","#8C321E","#F2A65A"],layers:[{kind:"soft-spotlight",anchor:"right-center",opacity:.5},{kind:"grain",opacity:.04}],motion:{kind:"breathing-scale",from:1,to:1.03,durationMs:9000} },
  { id:"mint-circuit",type:"technical-grid",palette:["#052B2A","#087E73","#8DE0B5"],layers:[{kind:"fine-grid",spacingPx:42,opacity:.14},{kind:"major-grid",spacingPx:168,opacity:.2}],motion:{kind:"parallax",axis:"x",distancePx:22,durationMs:10000} },
  { id:"rose-neon",type:"gradient-stack",palette:["#2A102B","#8A2E66","#FF9DBB"],layers:[{kind:"radial-glow",anchor:"bottom-right",opacity:.55},{kind:"grain",opacity:.03}],motion:{kind:"slow-drift",axis:"xy",durationMs:12000} },
  { id:"sandstone",type:"paper-gradient",palette:["#F6E7C8","#D6A86B","#79452E"],layers:[{kind:"paper-noise",opacity:.07},{kind:"soft-spotlight",anchor:"left-center",opacity:.48}],motion:{kind:"subtle-pan",axis:"y",distancePx:16,durationMs:10000} },
  { id:"deep-ocean",type:"gradient-stack",palette:["#031B2E","#07506A","#16A6A1"],layers:[{kind:"radial-glow",anchor:"center",opacity:.6},{kind:"grain",opacity:.025}],motion:{kind:"slow-drift",axis:"xy",durationMs:13000} },
  { id:"citrus-lab",type:"minimal-contrast",palette:["#19251A","#546B2F","#D7F171"],layers:[{kind:"diagonal-bands",angle:-18,spacingPx:110,opacity:.12},{kind:"center-falloff",opacity:.4}],motion:{kind:"subtle-pan",axis:"x",distancePx:20,durationMs:10500} },
  { id:"plum-velvet",type:"orbital-geometry",palette:["#1C102C","#512D65","#D3A5E8"],layers:[{kind:"orbit-rings",count:5,center:"left-center",opacity:.28},{kind:"radial-glow",anchor:"left-center",opacity:.55}],motion:{kind:"slow-rotation",degrees:10,durationMs:15000} },
  { id:"arctic-glass",type:"gradient-stack",palette:["#D9F0F4","#8CC8D8","#326C88"],layers:[{kind:"soft-spotlight",anchor:"top-right",opacity:.48},{kind:"grain",opacity:.02}],motion:{kind:"breathing-scale",from:1,to:1.02,durationMs:11000} },
  { id:"copper-night",type:"technical-grid",palette:["#211B19","#624536","#D49A67"],layers:[{kind:"fine-grid",spacingPx:38,opacity:.13},{kind:"edge-vignette",opacity:.3}],motion:{kind:"parallax",axis:"x",distancePx:24,durationMs:9500} },
  { id:"electric-lime",type:"pattern-field",palette:["#101C13","#334F27","#B5E853"],layers:[{kind:"dot-matrix",cellPx:30,radiusPx:1.4,opacity:.24},{kind:"color-wash",anchor:"bottom-left",opacity:.5}],motion:{kind:"pattern-drift",distancePx:70,durationMs:12500} },
  { id:"midnight-ink",type:"minimal-contrast",palette:["#101322","#202B46","#7188C8"],layers:[{kind:"diagonal-bands",angle:22,spacingPx:120,opacity:.12},{kind:"grain",opacity:.03}],motion:{kind:"subtle-pan",axis:"y",distancePx:15,durationMs:10000} }

];

/** Return a safe, independently composable background descriptor. */
export function composeBackground(id, overrides = {}) {
  const recipe = backgrounds.find((item) => item.id === id);
  if (!recipe) throw new Error(`Unknown background recipe: ${id}`);
  return {
    ...recipe,
    palette: [...recipe.palette],
    layers: recipe.layers.map((layer) => ({ ...layer })),
    motion: { ...recipe.motion },
    ...overrides
  };
}
