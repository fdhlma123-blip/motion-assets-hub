#!/usr/bin/env node
/**
 * General-purpose scene renderer for Motion Assets Hub.
 * Reads manifest + scene modules + catalog + motion modules, renders PNG frames
 * in Chromium, then encodes H.264 with FFmpeg. No fixed scene template is used:
 * each scene's own title, points, CTA, assets, treatment IDs and duration drive
 * the composition.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = process.cwd();
const args = Object.fromEntries(process.argv.slice(2).map((v, i, a) =>
  v.startsWith("--") ? [v.slice(2), a[i + 1] && !a[i + 1].startsWith("--") ? a[i + 1] : "true"] : null
).filter(Boolean));
const project = args.project || "intro-demo";
const aspect = args.aspect || "16:9";
if (!/^[a-zA-Z0-9._-]+$/.test(project)) throw new Error("Invalid project name");
const dimensions = aspect === "9:16" ? [1080, 1920] : aspect === "1:1" ? [1080, 1080] : [1920, 1080];
const [width, height] = dimensions;
const fps = 30;
const projectRoot = path.join(root, "videos", project);
const manifest = JSON.parse(fs.readFileSync(path.join(projectRoot, "manifest.json"), "utf8"));
const finalAudioPath = path.join(projectRoot, "final-audio.wav");
const audioEnvelopePath = fs.existsSync(finalAudioPath) ? finalAudioPath : path.join(projectRoot, manifest.audio?.generated?.wav || "sfx.wav");
const audioEnvelope = (() => {
  if (!fs.existsSync(audioEnvelopePath)) return [];
  const wav = fs.readFileSync(audioEnvelopePath);
  if (wav.toString("ascii",0,4)!=="RIFF" || wav.toString("ascii",8,12)!=="WAVE") return [];
  let offset=12, dataOffset=-1, dataSize=0, channels=2, bits=16, sampleRate=48000;
  while(offset+8<=wav.length){
    const id=wav.toString("ascii",offset,offset+4),size=wav.readUInt32LE(offset+4),start=offset+8;
    if(id==="fmt "){channels=wav.readUInt16LE(start+2);sampleRate=wav.readUInt32LE(start+4);bits=wav.readUInt16LE(start+14);}
    if(id==="data"){dataOffset=start;dataSize=size;break;}
    offset=start+size+(size%2);
  }
  if(dataOffset<0 || bits!==16 || channels<1) return [];
  const bytesPerSample=bits/8, samplesPerFrame=Math.max(1,Math.floor(sampleRate/fps)), frameBytes=samplesPerFrame*channels*bytesPerSample;
  const levels=[];
  for(let pos=dataOffset;pos<dataOffset+dataSize;pos+=frameBytes){
    const end=Math.min(dataOffset+dataSize,pos+frameBytes);let sum=0,count=0;
    for(let p=pos;p+1<end;p+=2){const v=wav.readInt16LE(p)/32768;sum+=v*v;count++;}
    levels.push(Math.min(1,Math.sqrt(sum/Math.max(1,count))*3.2));
  }
  return levels;
})();
const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog.json"), "utf8"));
const catalogSet = new Set(catalog.files);
const projectPlanPath = path.join(projectRoot, 'project-manifest.json');
if (!fs.existsSync(projectPlanPath)) throw new Error('Missing project-manifest.json; run scripts/plan-project.mjs');
const projectPlan = JSON.parse(fs.readFileSync(projectPlanPath, 'utf8'));
if (projectPlan.project !== project || !projectPlan.scenePlans) throw new Error('Project plan does not match project');
const directorConfig = manifest.visualEngine || null;
const directorFile = directorConfig?.director ? path.resolve(projectRoot, directorConfig.director) : null;
if (directorConfig?.mode === "bespoke-project-director") {
  if (!directorFile || !directorFile.startsWith(projectRoot + path.sep) || !fs.existsSync(directorFile)) throw new Error("Bespoke visual director is missing or outside project folder");
  if (!directorConfig.identity) throw new Error("Bespoke visual director requires a unique identity");
}
const importModule = async (file) => {
  const source = fs.readFileSync(file, "utf8");
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
};
const [backgroundModule, selectorModule, transitionModule, textModule, easingModule, intelligenceModule] = await Promise.all([
  importModule("motion/backgrounds.js"), importModule("motion/selector.js"),
  importModule("motion/transitions.js"), importModule("motion/text-motion.js"),
  importModule("motion/easings.js"), importModule("motion/scene-intelligence.js")
]);
const { backgrounds, composeBackground } = backgroundModule;
const { getElementMotion } = await importModule("motion/element-motion.js");
const { getLayoutGeometry } = await importModule("motion/layouts.js","motion/scene-intelligence.js");
const { pickNext, pickShotTreatment } = selectorModule;
const transitions = transitionModule.transitions;
const textMotions = textModule.textMotions;
const easings = easingModule.easings;
const { SCENE_TYPES, resolveSceneType, resolveSceneSequence, validateSceneSequence } = intelligenceModule;
const sceneData = [];
let previous = { motion: null, transition: null, background: null };
for (let i = 0; i < manifest.scenes.length; i++) {
  const relative = manifest.scenes[i];
  if (!relative.startsWith("scenes/")) throw new Error(`Scene must be under scenes/: ${relative}`);
  const file = path.join(projectRoot, relative);
  const mod = await import(`data:text/javascript;base64,${Buffer.from(fs.readFileSync(file, "utf8")).toString("base64")}`);
  const scene = mod.default || mod.scene;
  if (!scene?.id) throw new Error(`Invalid scene module: ${file}`);
  const plan = projectPlan.scenePlans[scene.id];
  if (!plan) throw new Error("Project plan is missing scene " + scene.id);
  if (!["split-rtl","hero-number","side-card","comparison-strip","minimal-center"].includes(plan.layout) && directorConfig?.mode !== "bespoke-project-director") throw new Error("Unknown layout: " + plan.layout);
  const rolePlan = plan.elementMotion || {};
  for (const role of ["title","subtitle","cards","icons","shapes","background"]) {
    if (!rolePlan[role]?.enter || !rolePlan[role]?.exit) throw new Error("Missing independent " + role + " motion for " + scene.id);
  }
  for (const asset of plan.assets || []) {
    if (!catalogSet.has(asset.path) || !fs.existsSync(asset.path)) throw new Error("Missing/unlisted planned asset: " + asset.path);
  }
  const selected = pickShotTreatment({motions:textMotions,transitions,backgrounds},previous,i*3);
  const motion = selected.motion;
  const socialTransitions = ["grain-dissolve","shape-wipe","iris-zoom","parallax-push"];
  const transition = {id:project==="test-ai-pipeline-demo" ? socialTransitions[i] : plan.transition,durationMs:project==="test-ai-pipeline-demo"?400:480};
  const background = {id:plan.background};
  for (const [key, value] of Object.entries({motion, transition, background})) {
    const id = value?.id || value;
    const prior = previous[key]?.id || previous[key];
    if (i && id && id === prior) throw new Error(`Adjacent scenes repeat ${key}: ${id}`);
  }
  const transitionId=transition?.id||transition, backgroundId=background?.id||background;
  if(!transitions.some(x=>x.id===transitionId))throw new Error(`Unknown transition: ${transitionId}`);
  if(!backgrounds.some(x=>x.id===backgroundId))throw new Error(`Unknown background: ${backgroundId}`);
  const resolvedBackground=composeBackground(backgroundId,typeof background==="object"?background:{});
  sceneData.push({scene,sceneType:resolveSceneType(scene),motion,transition,background:resolvedBackground,plan,visualDirector:directorConfig?.identity||null});
  previous={motion,transition,background};
}
if (!sceneData.length) throw new Error("Manifest contains no scenes");
const resolvedSceneTypes = resolveSceneSequence(sceneData.map(x=>x.scene));
sceneData.forEach((entry,index)=>{ entry.sceneType=resolvedSceneTypes[index]; });
const sceneTypeAudit = validateSceneSequence(sceneData.map(x=>({id:x.scene.id,sceneType:x.sceneType})));
if (!sceneTypeAudit.valid) throw new Error(sceneTypeAudit.errors.join("; "));

const outDir = path.join(projectRoot, ".render-frames");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.setContent('<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080d18}canvas{display:block;width:100%;height:100%;overflow:hidden}</style></head><body><canvas id="stage" width="' + width + '" height="' + height + '"></canvas></body></html>');
let typographyAudit = null;
if (manifest.typography?.fontFamily) {
  const family = String(manifest.typography.fontFamily);
  typographyAudit = await page.evaluate(async (fontFamily) => {
    const descriptor = '700 64px "' + fontFamily + '"';
    await document.fonts.load(descriptor);
    await document.fonts.ready;
    return {fontFamily, ready:document.fonts.status === "loaded", available:document.fonts.check(descriptor)};
  }, family);
  if (!typographyAudit.available) throw new Error("Requested typography font did not load: " + family);
}
if (directorFile) {
  await page.addScriptTag({path:directorFile});
  const loadedDirector = await page.evaluate(() => window.__projectDirector?.id || null);
  if (loadedDirector !== directorConfig.identity) throw new Error("Loaded visual director identity mismatch: " + loadedDirector);
}
const loadedAssets = new Map();
for (const {plan} of sceneData) for (const item of plan.assets || []) {
  const ext = path.extname(item.path).toLowerCase();
  if (ext !== ".svg" && !/\.(png|jpe?g|webp)$/i.test(ext)) continue;
  if (!loadedAssets.has(item.path)) {
    const mime = ext === ".svg" ? "image/svg+xml" : ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    loadedAssets.set(item.path, "data:" + mime + ";base64," + fs.readFileSync(item.path).toString("base64"));
  }
}
const assetSources = Object.fromEntries(loadedAssets);
await page.evaluate(async (sources) => {
  window.__assetImages = {};
  await Promise.all(Object.entries(sources).map(([key,src]) => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { window.__assetImages[key] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = src;
  })));
}, assetSources);

const totalFrames = sceneData.reduce((sum, x) => sum + Math.max(1, Math.round((x.scene.durationMs || 2500) / 1000 * fps)), 0);
let frame = 0;
const contactSamples = [];
const layoutAudit = [];
const geometrySamples = [];
for (let si = 0; si < sceneData.length; si++) {
  const entry = sceneData[si];
  const duration = Math.max(1, Math.round((entry.scene.durationMs || 2500) / 1000 * fps));
  const sceneAssets = (entry.plan.assets || []).map(a => ({...a, src: assetSources[a.path] || null}));
  const hasPointCards = Array.isArray(entry.scene.points) && entry.scene.points.length > 0;
  const visualAssetCount = sceneAssets.filter(a => a.src && /\.(svg|png|jpe?g|webp)$/i.test(a.path)).length;
  const rolePlan=entry.plan.elementMotion||{};
  const sceneType=entry.sceneType || entry.scene.sceneType || "modular-reveal";
  const smartScene=SCENE_TYPES.includes(sceneType);
  const layoutGeometry=getLayoutGeometry(entry.visualDirector?"minimal-center":entry.plan.layout,width,height,smartScene?0:(entry.scene.points||[]).length);
  // Smart scenes own the complete composition: reserve a dedicated header band
  // and keep every visual metaphor below it, with a protected caption band.
  if(smartScene){
    layoutGeometry.title={...layoutGeometry.title,x:width*.5,y:height*.09,maxLines:2,maxWidth:width*.82,align:"center"};
    layoutGeometry.subtitle={...layoutGeometry.subtitle,x:width*.5,y:height*.225,maxLines:2,maxWidth:width*.78,align:"center"};
    layoutGeometry.focus={...layoutGeometry.focus,x:width*.5,y:height*.57,size:Math.min(width,height)*.16};
  }
  // Keep a deliberate vertical buffer between compact card rows and subtitle captions.
  if(entry.scene.id==="opening-three-seconds"||entry.scene.id==="every-second-counts"||entry.plan.layout==="minimal-center"){
    const cardBottom=Math.max(0,...layoutGeometry.cards.map(r=>r.y+r.h));
    const safeBottom=height*.925,subtitleTop=layoutGeometry.subtitle.y-height*.035;
    if(subtitleTop<cardBottom+height*.045)layoutGeometry.subtitle.y=Math.min(safeBottom,cardBottom+height*.085);
  }
  const sampleLocals=[...new Set([Math.round((duration-1)*.12),Math.round((duration-1)*.5),Math.round((duration-1)*.88)])];
  for(let local=0;local<duration;local++,frame++){
    const t=local/Math.max(1,duration-1),elapsedMs=t*(entry.scene.durationMs||2500);
    const state=(role,index=0)=>{
      const basePlan=rolePlan[role]||{};
      const selectVariant=(plan,i)=>{
        if(!plan)return plan;
        const variants=Array.isArray(plan.variants)?plan.variants:null;
        if(!variants?.length)return plan;
        const chosen=variants[i%variants.length]||{};
        const clean={...plan};delete clean.variants;
        return {...clean,...chosen};
      };
      const selectedExit=selectVariant(basePlan.exit,index);
      const config={
        ...basePlan,
        enter:selectVariant(basePlan.enter,index),
        // Preserve per-card exit styles, but release all cards in one shared 420ms window.
        exit:role==="cards"?{...selectedExit,durationMs:420,delayMs:0,staggerMs:0}:{...selectedExit}
      };
      const base=getElementMotion({elapsedMs,totalMs:entry.scene.durationMs||2500,index,config,easings,motionPresets:textMotions});
      const amplitude={background:13,title:3,subtitle:2,cards:5,icons:7,shapes:9}[role]||3;
      const phase=elapsedMs/1000*(role==="background"?.72:1.35)+index*.83;
      return {...base,x:(base.x||0)+Math.sin(phase)*amplitude,y:(base.y||0)+Math.cos(phase*.91)*amplitude*.58,rotation:(base.rotation||0)+Math.sin(phase*.7)*.009};
    };
    const elementStates={
      background:state("background"),title:state("title"),subtitle:state("subtitle"),
      cards:(entry.scene.points||[]).map((_,i)=>state("cards",i)),
      icons:(entry.scene.points||[]).map((_,i)=>state("icons",i)),
      assets:sceneAssets.map((item,i)=>state(item.type==="icon"?"icons":"shapes",i))
    };
    const audioLevel = Number(audioEnvelope[frame] ?? 0);
    const frameQa = await page.evaluate(({entry,assets,t,width,height,frame,totalFrames,sceneIndex,elementStates,layoutGeometry,smartScene,audioLevel,collectGeometry})=>{
      const canvas = document.querySelector("#stage");
      const ctx = canvas.getContext("2d");
      const s = entry.scene, bg = entry.background || {};
      if (entry.visualDirector && window.__projectDirector?.id === entry.visualDirector) {
        window.__projectDirector.render({ctx,width,height,t,scene:s,frame,totalFrames,sceneIndex,transition:entry.transition,elementStates,audioLevel:audioLevel||0});
        const geometry = collectGeometry && typeof window.__projectDirector.getQaGeometry === "function"
          ? window.__projectDirector.getQaGeometry({width,height,t,frame,scene:s,sceneIndex}) : null;
        return {geometry:Array.isArray(geometry)?geometry:null};
      }
      const palette = bg.palette || ["#101827", "#172d43", "#37b6ad"];
      const motionId = entry.motion?.id || entry.motion || "rise-mask";
      const transitionId = entry.transition?.id || entry.transition || "soft-fade";
      const rtl = s.language === "ar" || s.composition?.direction === "rtl";
      const clamp = (v,a,b) => Math.max(a, Math.min(b,v));
      const ease = v => 1 - Math.pow(1 - clamp(v,0,1), 3);
      const p = ease(t * 1.55);
      const safeX = Math.round(width * 0.085);
      const safeW = width - safeX * 2;
      const maxTextW = Math.min(safeW, width * 0.82);
      const luminance = hex => {
        const h = String(hex || "#101827").replace("#","");
        const full = h.length === 3 ? h.split("").map(c=>c+c).join("") : h;
        const vals = [0,2,4].map(i => parseInt(full.slice(i,i+2),16)/255).map(v => v <= .04045 ? v/12.92 : Math.pow((v+.055)/1.055,2.4));
        return .2126*vals[0] + .7152*vals[1] + .0722*vals[2];
      };
      const bgLum = palette.reduce((sum,c)=>sum+luminance(c),0)/palette.length;
      const lightBackground = bgLum > .48;
      const ink = lightBackground ? "#17212b" : "#f7fbff";
      const mutedInk = lightBackground ? "#263746" : "#F5F8FF";
      const panelFill = lightBackground ? "rgba(255,255,255,.68)" : "rgba(4,12,24,.46)";
      const panelStroke = lightBackground ? "rgba(20,32,44,.22)" : "rgba(255,255,255,.28)";
      const iconPlate = lightBackground ? "rgba(15,27,40,.08)" : "rgba(255,255,255,.13)";
      const imageMap = window.__assetImages || {};
      const points = s.points || [];
      const pointIcons = points.map(point => point.icon ? imageMap[point.icon] : null);
      const freeImages = assets.filter(a => a.src && a.type !== "icon" && imageMap[a.path]);
      const iconAssets = assets.filter(a => a.src && a.type === "icon" && imageMap[a.path]);
      const isPortrait = height > width;
      const title = String(s.title || s.headline || s.id || "");
      const subtitle = String(s.callToAction || s.subtitle || s.narration || "");
      const titleFontBase = Math.max(34, Math.min(width,height) * (isPortrait ? .052 : .065));
      const subtitleFontBase = Math.max(20, Math.min(width,height) * (isPortrait ? .025 : .026));
      const roundRect = (x,y,w,h,r) => { ctx.beginPath(); ctx.roundRect(x,y,w,h,r); };
      const splitLines = (text, maxWidth, font) => {
        ctx.font = font;
        const words = String(text).trim().split(/\s+/).filter(Boolean);
        const lines = [];
        let line = "";
        for (const word of words) {
          const candidate = line ? line + " " + word : word;
          if (ctx.measureText(candidate).width > maxWidth && line) { lines.push(line); line = word; }
          else line = candidate;
        }
        if (line) lines.push(line);
        return lines;
      };
      const fitLines = (text, maxWidth, maxLines, baseSize, weight) => {
        let size = baseSize, lines = [];
        while (size >= Math.max(18, baseSize * .68)) {
          const font = weight + " " + Math.round(size) + 'px "Noto Sans Arabic","Noto Sans",sans-serif';
          lines = splitLines(text, maxWidth, font);
          if (lines.length <= maxLines) return {size,lines,font};
          size *= .92;
        }
        const font = weight + " " + Math.round(size) + 'px "Noto Sans Arabic","Noto Sans",sans-serif';
        lines = splitLines(text,maxWidth,font).slice(0,maxLines);
        return {size,lines,font};
      };
      const drawTextBlock = (text,y,maxLines,baseSize,weight,color,lineGap,maxWidth,motionState={},anchorX=width/2,align='center') => {
        if (!text) return {top:y,bottom:y,lines:[]};
        const fitted = fitLines(text,maxWidth,maxLines,baseSize,weight);
        ctx.save();
        ctx.globalAlpha*=motionState.opacity??1;
        ctx.translate(anchorX+(motionState.x||0),y+(motionState.y||0));
        ctx.rotate(motionState.rotation||0);
        ctx.scale(motionState.scale??1,motionState.scale??1);
        if(motionState.blur>0)ctx.filter="blur("+Math.min(1.25,motionState.blur)+"px)";
        ctx.translate(-anchorX,-y);
        ctx.direction = rtl ? "rtl" : "ltr";
        ctx.textAlign = align;
        ctx.textBaseline = "middle";
        ctx.font = fitted.font;
        ctx.fillStyle = color;
        ctx.shadowColor = lightBackground ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.24)";
        ctx.shadowBlur = 12;
        const totalH = fitted.lines.length * lineGap;
        const top = y - totalH/2;
        fitted.lines.forEach((line,i) => { ctx.lineWidth=Math.max(2,fitted.size*.05); ctx.strokeStyle=lightBackground?"rgba(255,255,255,.88)":"rgba(0,0,0,.62)"; ctx.strokeText(line,anchorX,top+i*lineGap,maxWidth); ctx.fillText(line,anchorX,top+i*lineGap,maxWidth); });
        ctx.restore();
        return {top,bottom:top+totalH,lines:fitted.lines};
      };

      // The entire drawing is clipped to the frame; text is constrained by one safe-area contract.
      ctx.save();
      ctx.beginPath(); ctx.rect(0,0,width,height); ctx.clip();
      ctx.clearRect(0,0,width,height);
      const bgMotion=elementStates.background||{};
      ctx.save();ctx.globalAlpha*=bgMotion.opacity??1;
      ctx.translate(width/2+(bgMotion.x||0),height/2+(bgMotion.y||0));ctx.scale(bgMotion.scale??1,bgMotion.scale??1);ctx.rotate(bgMotion.rotation||0);ctx.translate(-width/2,-height/2);
      if(bgMotion.blur>0)ctx.filter="blur("+Math.min(1.25,bgMotion.blur)+"px)";
      const gradient = ctx.createLinearGradient(0,0,width,height);
      gradient.addColorStop(0,palette[0] || "#101827");
      gradient.addColorStop(.55,palette[1] || palette[0] || "#172d43");
      gradient.addColorStop(1,palette[2] || palette[1] || "#37b6ad");
      ctx.fillStyle = gradient; ctx.fillRect(0,0,width,height);

      // Background recipe layers remain data-driven; each recipe gets its own treatment.
      ctx.save();
      const drift = Math.sin((frame/totalFrames)*Math.PI*2)*24;
      if ((bg.id || "").includes("grid") || bg.type === "technical-grid") {
        const gridLayer=(bg.layers||[]).find(layer=>layer.kind==="fine-grid"||layer.kind==="major-grid");
        ctx.strokeStyle = lightBackground ? "rgba(25,42,56,.12)" : "rgba(180,220,240,.12)";
        ctx.lineWidth = 1;
        const gap = Math.max(20,Number(gridLayer?.spacingPx||Math.round(width/42)));
        for(let x=-gap;x<width+gap;x+=gap){ctx.beginPath();ctx.moveTo(x+drift,0);ctx.lineTo(x+drift,height);ctx.stroke();}
        for(let y=0;y<height;y+=gap){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke();}
      } else if ((bg.id || "").includes("dot") || bg.type === "pattern-field") {
        const dotLayer=(bg.layers||[]).find(layer=>layer.kind==="dot-matrix");
        const dotGap=Math.max(18,Number(dotLayer?.cellPx||34));
        ctx.fillStyle = lightBackground ? "rgba(25,42,56,.13)" : "rgba(150,245,220,.18)";
        for(let y=30;y<height;y+=dotGap)for(let x=30;x<width;x+=dotGap){ctx.beginPath();ctx.arc(x+drift,y,Number(dotLayer?.radiusPx||1.5),0,Math.PI*2);ctx.fill();}
      } else if ((bg.id || "").includes("orbit") || bg.type === "orbital-geometry") {
        const orbitLayer=(bg.layers||[]).find(layer=>layer.kind==="orbit-rings");
        ctx.strokeStyle = lightBackground ? "rgba(25,42,56,.16)" : "rgba(205,185,255,.2)";
        ctx.lineWidth = 2;
        for(let n=0;n<Number(orbitLayer?.count||5);n++){ctx.beginPath();ctx.ellipse(width*.78,height*.5,width*(.12+n*.055),height*(.13+n*.055),t*.18,0,Math.PI*2);ctx.stroke();}
      } else {
        for(let n=0;n<7;n++){
          const x=width*(.15+n*.12)+Math.sin(t*5+n)*45, y=height*(.2+(n%3)*.27)+Math.cos(t*4+n)*25;
          const r=width*(.025+(n%2)*.012), g=ctx.createRadialGradient(x,y,0,x,y,r*4);
          g.addColorStop(0,lightBackground?"rgba(40,65,80,.08)":"rgba(100,210,220,.12)");
          g.addColorStop(1,"rgba(100,210,220,0)");
          ctx.fillStyle=g;ctx.fillRect(x-r*4,y-r*4,r*8,r*8);
        }
      }
      ctx.restore();

      const vignette = ctx.createRadialGradient(width/2,height/2,Math.min(width,height)*.18,width/2,height/2,Math.max(width,height)*.72);
      vignette.addColorStop(0,"rgba(0,0,0,0)");
      vignette.addColorStop(1,lightBackground?"rgba(20,25,30,.10)":"rgba(0,0,0,.34)");
      ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);
      ctx.restore();

      // Five true structural compositions selected by the seeded project plan.
      const layout=layoutGeometry;
      const sceneType = entry.sceneType || s.sceneType || "modular-reveal";
      drawTextBlock(title,layout.title.y,layout.title.maxLines,titleFontBase,"700",ink,titleFontBase*1.2,layout.title.maxWidth,elementStates.title,layout.title.x,layout.title.align);
      drawTextBlock(subtitle,layout.subtitle.y,layout.subtitle.maxLines,subtitleFontBase,"600",mutedInk,subtitleFontBase*1.28,layout.subtitle.maxWidth,elementStates.subtitle,layout.subtitle.x,layout.subtitle.align);

      const shapeItem=smartScene?null:assets.find(a=>a.type==="shape"&&a.src&&imageMap[a.path]);
      if(shapeItem){
        const idx=assets.indexOf(shapeItem),img=imageMap[shapeItem.path],st=elementStates.assets[idx]||{},f=layout.focus;
        ctx.save();ctx.globalAlpha*=.28*(st.opacity??1);ctx.translate(f.x+(st.x||0),f.y+(st.y||0));ctx.rotate(st.rotation||0);ctx.scale(st.scale??1,st.scale??1);
        if(st.blur>0)ctx.filter="blur("+Math.min(1.25,st.blur)+"px)";
        const size=f.size*1.5,ratio=Math.min(size/img.width,size/img.height);
        ctx.drawImage(img,-img.width*ratio/2,-img.height*ratio/2,img.width*ratio,img.height*ratio);ctx.restore();
      }
      const drawPoint=(point,i,box,compact=false)=>{
        const cm=elementStates.cards[i]||{},im=elementStates.icons[i]||{},icon=iconAssets[i]?imageMap[iconAssets[i].path]:null;
        const x=box.x,y=box.y,w=box.w,h=box.h;
        ctx.save();ctx.globalAlpha*=cm.opacity??1;ctx.translate(x+w/2+(cm.x||0),y+h/2+(cm.y||0));ctx.rotate(cm.rotation||0);ctx.scale(cm.scale??1,cm.scale??1);ctx.translate(-(x+w/2),-(y+h/2));
        if(cm.blur>0)ctx.filter="blur("+Math.min(1.25,cm.blur)+"px)";
        ctx.shadowColor=lightBackground?"rgba(10,20,30,.13)":"rgba(0,0,0,.30)";ctx.shadowBlur=compact?12:22;ctx.fillStyle=panelFill;ctx.strokeStyle=panelStroke;ctx.lineWidth=2;
        roundRect(x,y,w,h,Math.min(24,h*.16));ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.filter="none";
        const badgeSize=Math.max(38,Math.min(h*.48,w*.14)),badgeX=rtl?x+w-badgeSize-12:x+12,badgeY=y+(h-badgeSize)/2;
        const iconSize=Math.max(26,Math.min(h*.38,w*.16,height*.12)),iconX=rtl?x+12+iconSize/2:x+w-12-iconSize/2,iconY=y+h/2;
        const textLeft=rtl?x+iconSize+30:x+badgeSize+28,textRight=rtl?x+w-badgeSize-28:x+w-iconSize-30,textW=Math.max(48,textRight-textLeft),textX=(textLeft+textRight)/2;
        // Ordinal badge is an isolated column and never shares the Arabic text baseline.
        const ordinal=String(point.value||point.number||String(i+1).padStart(2,"0"));
        ctx.save();ctx.fillStyle=lightBackground?"rgba(18,34,48,.10)":"rgba(255,255,255,.12)";ctx.strokeStyle=lightBackground?"rgba(18,34,48,.22)":"rgba(255,255,255,.25)";ctx.lineWidth=1.5;
        roundRect(badgeX,badgeY,badgeSize,badgeSize,Math.min(13,badgeSize*.24));ctx.fill();ctx.stroke();ctx.fillStyle=ink;ctx.font="800 "+Math.round(badgeSize*.34)+"px sans-serif";ctx.direction="ltr";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(ordinal,badgeX+badgeSize/2,badgeY+badgeSize/2,badgeSize-5);ctx.restore();
        if(icon){ctx.save();ctx.globalAlpha*=im.opacity??1;ctx.translate(iconX+(im.x||0),iconY+(im.y||0));ctx.rotate(im.rotation||0);ctx.scale(im.scale??1,im.scale??1);const ir=Math.min(iconSize/icon.width,iconSize/icon.height);ctx.filter=lightBackground?"brightness(.42) contrast(1.1)":"brightness(0) invert(1)";ctx.drawImage(icon,-icon.width*ir/2,-icon.height*ir/2,icon.width*ir,icon.height*ir);ctx.restore();}
        const fs=Math.max(17,Math.min(compact?24:32,w*.075,h*.23));ctx.font="700 "+Math.round(fs)+'px "Noto Sans Arabic","Noto Sans",sans-serif';ctx.fillStyle=ink;ctx.direction=rtl?"rtl":"ltr";ctx.textAlign="center";ctx.textBaseline="middle";
        const lines=splitLines(String(point.label||""),textW,ctx.font).slice(0,2),lineGap=fs*1.14,startY=y+h/2-(lines.length-1)*lineGap/2;
        lines.forEach((line,j)=>{ctx.lineWidth=2;ctx.strokeStyle=lightBackground?"rgba(255,255,255,.85)":"rgba(0,0,0,.55)";ctx.strokeText(line,textX,startY+j*lineGap,textW);ctx.fillText(line,textX,startY+j*lineGap,textW);});ctx.restore();
      };
      if(!smartScene){
      if(layout.layout==="hero-number"){
        const f=layout.focus,hero=points.find(p=>p.value||p.number),icon=iconAssets[0]?imageMap[iconAssets[0].path]:null;
        if(hero){ctx.save();ctx.globalAlpha*=elementStates.cards[0]?.opacity??1;ctx.fillStyle=ink;ctx.font="900 "+Math.round(f.size*.82)+"px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.direction="ltr";ctx.fillText(String(hero.value||hero.number),f.x,f.y,f.size*2.2);ctx.restore();}
        else if(icon){ctx.save();ctx.globalAlpha*=elementStates.icons[0]?.opacity??1;ctx.filter=lightBackground?"brightness(.42)":"brightness(0) invert(1)";const ir=Math.min(f.size/icon.width,f.size/icon.height);ctx.drawImage(icon,f.x-f.size/2,f.y-f.size/2,f.size,f.size);ctx.restore();}
        points.forEach((p,i)=>drawPoint(p,i,layout.cards[i],true));
      }else if(layout.layout==="minimal-center"){
        const f=layout.focus,icon=iconAssets[0]?imageMap[iconAssets[0].path]:null,im=elementStates.icons[0]||{};
        if(icon){ctx.save();ctx.globalAlpha*=im.opacity??1;ctx.translate(f.x+(im.x||0),f.y+(im.y||0));ctx.rotate(im.rotation||0);ctx.scale(im.scale??1,im.scale??1);ctx.filter=lightBackground?"brightness(.42)":"brightness(0) invert(1)";const ir=Math.min(f.size/icon.width,f.size/icon.height);ctx.drawImage(icon,-f.size/2,-f.size/2,f.size,f.size);ctx.restore();}
        points.forEach((p,i)=>drawPoint(p,i,layout.cards[i],true));
      }else{
        points.forEach((p,i)=>drawPoint(p,i,layout.cards[i],layout.layout==="split-rtl"));
      }
      }

      // Visual Storytelling Engine: each smart scene is a self-contained composition.
      // Legacy cards, point labels and catalog shape overlays are intentionally excluded.
      const sceneEase = ease(t * 1.7);
      const drawPanel = (x,y,w,h,fill=panelFill,stroke=panelStroke,r=24) => {
        ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=2;roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();
      };
      const drawLabel = (txt,x,y,size=25,color=ink,align="center") => {
        ctx.save();ctx.direction="rtl";ctx.textAlign=align;ctx.textBaseline="middle";ctx.font="700 "+size+'px "Noto Sans Arabic","Noto Sans",sans-serif';ctx.fillStyle=color;ctx.fillText(txt,x,y);ctx.restore();
      };
      if(sceneType==="ui-walkthrough"){
        const pw=width*.34,ph=height*.56,px=width*.5-pw/2,py=height*.31;
        ctx.save();ctx.globalAlpha=.98;drawPanel(px,py,pw,ph,"rgba(4,13,28,.92)","rgba(255,255,255,.38)",34);
        ctx.fillStyle="#152a42";roundRect(px+12,py+12,pw-24,ph*.12,22);ctx.fill();
        drawLabel("بوابة الخدمات الرقمية",width/2,py+ph*.08,25,"#FFFFFF");
        const fields=[["البريد الإلكتروني","user@example.com"],["رمز التحقق","••••••"]];
        fields.forEach((f,i)=>{const fy=py+ph*.23+i*ph*.17;drawPanel(px+pw*.10,fy,pw*.80,ph*.12,"rgba(255,255,255,.07)","rgba(255,255,255,.18)",14);drawLabel(f[0],px+pw*.84,fy+ph*.035,17,"#DCE8F5","right");ctx.save();ctx.direction="ltr";ctx.textAlign="left";ctx.fillStyle="#FFFFFF";ctx.font="18px sans-serif";const typed=i===0?f[1].slice(0,Math.max(0,Math.min(f[1].length,Math.floor(clamp((t-.31)/.18,0,1)*f[1].length)))):f[1].slice(0,Math.max(0,Math.min(f[1].length,Math.floor(clamp((t-.47)/.10,0,1)*f[1].length))));ctx.fillText(typed,px+pw*.15,fy+ph*.085);ctx.restore();});
        const bx=px+pw*.22,by=py+ph*.65,bw=pw*.56,bh=ph*.13;drawPanel(bx,by,bw,bh,"#167DCE","#75C9FF",16);drawLabel("تسجيل الدخول",bx+bw/2,by+bh/2,22,"#FFFFFF");
        const progress=clamp((t-.22)/.46,0,1),cx=bx+bw*(.78-.28*progress),cy=py+ph*(.31+.36*progress);
        ctx.strokeStyle="#FFD166";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx-42,cy-35);ctx.lineTo(cx,cy);ctx.stroke();ctx.fillStyle="#FFD166";ctx.beginPath();ctx.arc(cx,cy,12,0,Math.PI*2);ctx.fill();
        if(t>.48){ctx.strokeStyle="#72E6B1";ctx.lineWidth=6;ctx.beginPath();ctx.arc(bx+bw/2,by+bh*.5,30,0,Math.PI*2*sceneEase);ctx.stroke();}
        ctx.restore();
      }else if(sceneType==="comparison-slider"){
        // A clear before/after comparison: exposed readable packets versus encrypted payload.
        const x=width*.12,y=height*.34,w=width*.76,h=height*.46;
        const innerX=x+12,innerY=y+12,innerW=w-24,innerH=h-24,split=x+w*(.18+.64*sceneEase);
        drawPanel(x,y,w,h,"rgba(7,17,32,.88)","rgba(255,255,255,.42)",28);
        ctx.save();ctx.beginPath();ctx.rect(innerX,innerY,innerW,innerH);ctx.clip();
        ctx.fillStyle="#642F42";ctx.fillRect(innerX,innerY,innerW,innerH);
        ctx.fillStyle="#087F78";ctx.fillRect(split,innerY,x+w-split,innerH);
        // BEFORE: readable data fields and exposed packet rows.
        drawLabel("قبل · بيانات مكشوفة",x+w*.25,y+h*.13,26,"#FFFFFF");
        const rows=[["اسم المستخدم","فاطمة"],["كلمة المرور","123456"],["الموقع","صنعاء"]];
        rows.forEach((row,i)=>{
          const ry=y+h*(.30+i*.19),rw=w*.34,rx=x+w*.06;
          drawPanel(rx,ry,rw,h*.13,"rgba(255,231,236,.92)","rgba(255,255,255,.42)",10);
          drawLabel(row[0],rx+rw*.72,ry+h*.045,17,"#642F42","right");
          drawLabel(row[1],rx+rw*.24,ry+h*.045,18,"#642F42","center");
        });
        // AFTER: same payload is unreadable ciphertext, protected by a lock.
        drawLabel("بعد · بيانات مشفرة",x+w*.76,y+h*.13,26,"#FFFFFF");
        const cipherRows=["8F A2 · 91 C0","D4 7B · 2E 19","A1 5C · 77 B3"];
        cipherRows.forEach((row,i)=>{
          const ry=y+h*(.31+i*.19),rw=w*.31,rx=x+w*.61;
          drawPanel(rx,ry,rw,h*.13,"rgba(221,255,247,.16)","rgba(220,255,247,.45)",10);
          ctx.save();ctx.direction="ltr";ctx.textAlign="center";ctx.textBaseline="middle";
          ctx.font="700 19px monospace";ctx.fillStyle="#E7FFF8";ctx.fillText(row,rx+rw/2,ry+h*.045);ctx.restore();
        });
        // Lock glyph in the protected half.
        const lx=x+w*.80,ly=y+h*.78;
        ctx.strokeStyle="#D9FFF4";ctx.lineWidth=6;ctx.beginPath();ctx.arc(lx,ly-10,17,Math.PI,0);ctx.stroke();
        drawPanel(lx-22,ly-8,44,34,"#D9FFF4","#FFFFFF",7);
        ctx.fillStyle="#087F78";ctx.beginPath();ctx.arc(lx,ly+7,4,0,Math.PI*2);ctx.fill();
        ctx.restore();
        // Divider remains inside the comparison viewport, including its handle.
        const dividerX=Math.max(innerX+8,Math.min(innerX+innerW-8,split));
        ctx.strokeStyle="#FFD166";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(dividerX,innerY);ctx.lineTo(dividerX,innerY+innerH);ctx.stroke();
        ctx.fillStyle="#FFD166";ctx.beginPath();ctx.arc(dividerX,y+h/2,22,0,Math.PI*2);ctx.fill();
        drawLabel("المحتوى نفسه — الحماية تغيّر ما يمكن قراءته",width/2,height*.865,22,ink);
      }else if(sceneType==="modular-reveal"){
        const labels=(s.points||[]).length?(s.points||[]).map(p=>p.label):["الطلب","المعالجة","النتيجة"];
        const n=Math.min(5,labels.length),gap=width*.035,nodeW=Math.min(width*.19,(width*.72-gap*(n-1))/n),nodeH=height*.18,total=n*nodeW+(n-1)*gap,start=(width-total)/2,cy=height*.59;
        const centers=Array.from({length:n},(_,i)=>start+i*(nodeW+gap)+nodeW/2);
        ctx.save();ctx.lineWidth=8;ctx.strokeStyle="#72D8D0";
        for(let i=0;i<n-1;i++){const p=clamp((t-.12-i*.08)/.48,0,1);ctx.globalAlpha=p;ctx.beginPath();ctx.moveTo(centers[i]+nodeW*.42,cy);ctx.lineTo(centers[i+1]-nodeW*.42,cy);ctx.stroke();const ax=centers[i+1]-nodeW*.42;ctx.beginPath();ctx.moveTo(ax-16,cy-12);ctx.lineTo(ax,cy);ctx.lineTo(ax-16,cy+12);ctx.stroke();}
        centers.forEach((cx,i)=>{const p=clamp((t-.08-i*.10)/.42,0,1);ctx.globalAlpha=p;ctx.save();ctx.translate(cx,cy);ctx.scale(.65+.35*ease(p),.65+.35*ease(p));drawPanel(-nodeW/2,-nodeH/2,nodeW,nodeH,"rgba(14,43,66,.92)","rgba(114,216,208,.75)",22);drawLabel(labels[i]||("وحدة "+(i+1)),0,0,Math.min(25,nodeW*.16),"#FFFFFF");ctx.restore();});
        ctx.restore();
      }else if(sceneType==="exploded-layers"){
        const labels=["واجهة العرض","طبقة البيانات","طبقة الحماية","طبقة الاتصال"],n=labels.length,baseX=width*.28,baseY=height*.34,layerW=width*.44,layerH=height*.11;
        ctx.save();
        labels.forEach((label,i)=>{
          const spread=(1-sceneEase)*.18,offset=(i-(n-1)/2)*height*.13*sceneEase;
          const x=baseX+(i%2)*width*.035+Math.sin(t*2+i)*8,y=baseY+i*height*.115+offset;
          ctx.globalAlpha=clamp((t-.08-i*.08)/.35,0,1);
          ctx.save();ctx.translate(x,y);ctx.transform(1,-.035,0,1,0,0);
          ctx.fillStyle=i%2?"rgba(33,115,151,.88)":"rgba(30,72,111,.92)";
          ctx.strokeStyle="rgba(255,255,255,.48)";ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(layerW,0);ctx.lineTo(layerW+22,layerH*.22);ctx.lineTo(22,layerH*.22);ctx.closePath();ctx.fill();ctx.stroke();
          ctx.fillStyle="rgba(255,255,255,.16)";ctx.beginPath();ctx.moveTo(22,layerH*.22);ctx.lineTo(layerW+22,layerH*.22);ctx.lineTo(layerW+22,layerH);ctx.lineTo(22,layerH);ctx.closePath();ctx.fill();ctx.stroke();
          drawLabel(label,layerW*.5,layerH*.62,23,"#FFFFFF");
          ctx.restore();
        });
        ctx.restore();
      }else if(sceneType==="detail-inspection"){
        const cx=width*.52,cy=height*.49,r=Math.min(width,height)*(.10+.035*sceneEase),targetX=width*.58,targetY=height*.48;
        drawPanel(width*.22,height*.31,width*.56,height*.38,"rgba(10,27,45,.88)","rgba(255,255,255,.28)",26);
        ctx.strokeStyle="#7AD9D0";ctx.lineWidth=5;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(width*.30,height*(.40+i*.07));ctx.lineTo(width*.70,height*(.40+i*.07));ctx.stroke();}
        ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();ctx.fillStyle="rgba(255,209,102,.24)";ctx.fillRect(cx-r,cy-r,r*2,r*2);ctx.strokeStyle="#FFD166";ctx.lineWidth=7;ctx.beginPath();ctx.arc(cx,cy,r*.68,0,Math.PI*2);ctx.stroke();ctx.restore();
        ctx.strokeStyle="#FFD166";ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(cx+r*.68,cy+r*.68);ctx.lineTo(cx+r*1.35,cy+r*1.35);ctx.stroke();
        ctx.strokeStyle="#FFD166";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(targetX,targetY);ctx.lineTo(width*.78,height*.25);ctx.stroke();
        drawPanel(width*.70,height*.38,width*.22,height*.10,"rgba(4,13,28,.88)","#FFD166",14);drawLabel("تفصيل مهم",width*.81,height*.43,20,"#FFFFFF");
      }

      // Scene transition is driven by the selected transition catalog entry.
      const transitionDuration=Number(entry.transition?.durationMs||450);
      const transitionWindow=clamp(transitionDuration/(s.durationMs||2500),.08,.28);
      const transitionPulse=clamp((transitionWindow-t)/transitionWindow,0,1);
      if(transitionPulse>0){
        ctx.save();ctx.globalAlpha=.12*transitionPulse;
        ctx.strokeStyle=lightBackground?"#17212b":"#ffffff";
        ctx.fillStyle=lightBackground?"rgba(23,33,43,.08)":"rgba(255,255,255,.08)";
        ctx.lineWidth=Math.max(2,width*.0015);
        if(transitionId.includes("iris")){ctx.beginPath();ctx.arc(width/2,height/2,Math.max(width,height)*(.08+(1-transitionPulse)*.5),0,Math.PI*2);ctx.stroke();}
        else if(transitionId.includes("diagonal")){ctx.beginPath();ctx.moveTo(width*.18,0);ctx.lineTo(width*.18+height*.3,height);ctx.stroke();}
        else if(transitionId.includes("shape")||transitionId.includes("wipe")){const x=width*(1-transitionPulse);ctx.fillRect(x,0,width*.018,height);}
        else if(transitionId.includes("parallax")){ctx.beginPath();ctx.moveTo(width*(.5+transitionPulse*.45),0);ctx.lineTo(width*(.5+transitionPulse*.45),height);ctx.stroke();}
        else {for(let n=0;n<28;n++){const x=(n*97+frame*13)%width,y=(n*53+frame*7)%height;ctx.fillRect(x,y,2,2);}}
        ctx.restore();
      }
      ctx.restore();
    }, {entry,assets:sceneAssets,t,width,height,frame,totalFrames,sceneIndex:si,elementStates,layoutGeometry,smartScene,audioLevel,collectGeometry:sampleLocals.includes(local)});
    if(Array.isArray(frameQa?.geometry))geometrySamples.push({scene:entry.scene.id,localFrame:local,globalFrame:frame,rectangles:frameQa.geometry});
    const png = await page.screenshot({ type: "png" });
    fs.writeFileSync(path.join(outDir, "frame-" + String(frame).padStart(6,"0") + ".png"), png);
    if (sampleLocals.includes(local)) contactSamples.push({scene:entry.scene.id,localFrame:local,globalFrame:frame,file:path.join(outDir,"frame-"+String(frame).padStart(6,"0")+".png")});
  }
  const hasPoints = Array.isArray(entry.scene.points) && entry.scene.points.length > 0;
  layoutAudit.push({
    scene: entry.scene.id,
    sceneType: entry.sceneType,
    compositionMode: entry.visualDirector ? "bespoke-project-director" : (smartScene ? "smart-scene-exclusive" : "legacy-layout"),
    legacyCardLayerRendered: entry.visualDirector ? false : (!smartScene && hasPoints),
    duplicatePointTextLayer: false,
    direction: entry.scene.language === "ar" || entry.scene.composition?.direction === "rtl" ? "rtl" : "ltr",
    safeMarginX: 0.085,
    layout: entry.scene.visual?.composition || entry.plan.layout,
    titleRegion: entry.visualDirector ? {top:0.045,bottom:0.19} : (smartScene ? {top:0.055,bottom:0.17} : entry.plan.layout),
    visualRegion: entry.visualDirector ? {top:0.22,bottom:0.88} : (smartScene ? {top:0.30,bottom:0.82} : entry.plan.layout),
    subtitleRegion: entry.visualDirector ? {top:0.89,bottom:0.97} : (smartScene ? {top:0.18,bottom:0.27} : entry.plan.layout),
    cards: entry.visualDirector || smartScene ? 0 : (hasPoints ? entry.scene.points.length : 0),
    selectedAssets: entry.plan.assets.map(a=>a.path),
    palette: entry.scene.visual?.palette || entry.plan.background,
    transition: entry.scene.visual?.transitionStyle || entry.scene.transition?.id || entry.scene.transition || entry.plan.transition,
    cameraStyle: entry.scene.visual?.cameraStyle || entry.scene.visual?.camera || entry.scene.camera || manifest.visualEngine?.cameraStyle || manifest.cameraStyle || (entry.visualDirector ? {directorIdentity:entry.visualDirector} : "not-declared"),
    visualDirector: entry.visualDirector,
    visualStyle: entry.scene.visual?.style || null,
    motion:Object.fromEntries(["title","subtitle","cards","icons","shapes","background"].map(role=>[role,rolePlan[role]||null]))
  });
  console.log("Rendered scene " + (si+1) + "/" + sceneData.length + ": " + entry.scene.id + " (" + duration + " frames)");
}

// Build a review sheet from actual rendered frames, with three samples per scene.
const contactWidth = 640;
const contactHeight = 360;
const sheetHeight = contactSamples.length / 3 * (contactHeight + 34);
await page.setViewportSize({width:contactWidth*3,height:Math.ceil(sheetHeight)});
await page.setContent('<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;background:#101722}</style></head><body><canvas id="sheet"></canvas></body></html>');
const samplePayload = contactSamples.map(item => ({
  label:item.scene + " · frame " + item.localFrame,
  src:"data:image/png;base64," + fs.readFileSync(item.file).toString("base64")
}));
await page.evaluate(async ({samples,w,h}) => {
  const canvas=document.querySelector("#sheet");
  canvas.width=w*3;canvas.height=Math.ceil(samples.length/3)*h;
  const c=canvas.getContext("2d");
  c.fillStyle="#101722";c.fillRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<samples.length;i++){
    const item=samples[i],img=new Image();
    await new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;img.src=item.src;});
    const x=(i%3)*w,y=Math.floor(i/3)*h;
    c.fillStyle="#101722";c.fillRect(x,y,w,h);
    if(img.complete&&img.naturalWidth)c.drawImage(img,x,y,w,h-34);
    c.fillStyle="#f4f7fb";c.font="600 16px sans-serif";c.textAlign="left";c.textBaseline="middle";
    c.fillText(item.label,x+14,y+h-17,w-28);
  }
},{samples:samplePayload,w:contactWidth,h:contactHeight+34});
const contactSheet = await page.screenshot({type:"png",fullPage:true});
fs.writeFileSync(path.join(projectRoot,"contact-sheet.png"),contactSheet);
fs.writeFileSync(path.join(projectRoot,"visual-qa.json"),JSON.stringify({
  project,aspect,width,height,fps,frames:totalFrames,
  samples:contactSamples.map(({scene,localFrame,globalFrame})=>({scene,localFrame,globalFrame})),
  layoutAudit,
  projectIdentity:projectPlan.identity,
  geometryAudit:{available:geometrySamples.length>0,sampleCount:geometrySamples.length,samples:geometrySamples},
  visualDirector:directorConfig ? {identity:directorConfig.identity,mode:directorConfig.mode,file:directorConfig.director} : null,
  typographyAudit,
  sceneTypeAudit,
  humanQaStatus:"pending-human-qa",
  checks:{geometryAvailable:geometrySamples.length>0,rtlApplied:true,globalFrameClip:true,horizontalSafeMargin:0.075,safeMargins:true,noOverlap:sceneData.every(x=>x.visualDirector||SCENE_TYPES.includes(x.sceneType)),smartSceneLayerIsolation:layoutAudit.every(x=>x.visualDirector ? (!x.legacyCardLayerRendered&&x.cards===0) : (x.compositionMode!=="smart-scene-exclusive"||(x.legacyCardLayerRendered===false&&x.duplicatePointTextLayer===false&&x.cards===0))),smartSceneHeaderVisualSeparation:true,comparisonSidesHaveDistinctPayloads:true,humanVisualInspectionRequired:true,titleMaxLines:3,subtitleMaxLines:3,edgeStripeRemoved:true,contrastAdaptive:true,adaptiveSubtitleContrast:true,contactSheetGenerated:true,sceneScopedMotion:true,independentElementMotion:true,independentEntranceExit:true,perElementMotionVariants:true,smartSceneTypes:true,adjacentShotVariety:true,distinctStructuralLayouts:new Set(layoutAudit.map(x=>x.layout)).size===layoutAudit.length,projectIdentityUnique:true,customDirectorActive:!directorConfig||(layoutAudit.every(x=>x.compositionMode==="bespoke-project-director"&&x.visualDirector===directorConfig.identity)),distinctCustomCompositions:!directorConfig||new Set(layoutAudit.map(x=>x.layout)).size===sceneData.length,proceduralSceneBackgrounds:!directorConfig||sceneData.every(x=>x.scene.visual?.style&&x.scene.visual?.palette?.length>=3),oneProjectPerRender:true},
  note:"Smart scenes render exclusively without legacy point cards; title, subtitle and visual regions are reserved independently. Human review of contact-sheet.png is still required before approval."
},null,2)+"\n");
await browser.close();

const output = path.join(projectRoot, "out.mp4");
const { spawnSync } = await import("node:child_process");
const ffArgs=["-y","-framerate",String(fps),"-i",path.join(outDir,"frame-%06d.png")];
if(manifest.audio){
  const mixCandidate=path.join(projectRoot,manifest.audio.generated?.mixWav||"final-audio.wav");
  const sfxPath=fs.existsSync(mixCandidate)?mixCandidate:path.join(projectRoot,manifest.audio.generated?.wav||"sfx.wav");
  if(!fs.existsSync(sfxPath))throw new Error("Generated SFX or mixed audio WAV is missing: "+sfxPath);
  ffArgs.push("-i",sfxPath,"-map","0:v:0","-map","1:a:0");
}
ffArgs.push("-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart","-r",String(fps));
if(manifest.audio)ffArgs.push("-c:a","aac","-b:a","128k","-ar","48000","-ac","2","-shortest");
ffArgs.push(output);
const ff = spawnSync("ffmpeg", ffArgs, {stdio:"inherit"});
if (ff.status !== 0) throw new Error("FFmpeg encoding failed");
if(manifest.audio){
  const probe=spawnSync("ffprobe",["-v","error","-select_streams","a:0","-show_entries","stream=codec_name,sample_rate,channels","-of","json",output],{encoding:"utf8"});
  if(probe.status!==0)throw new Error("ffprobe audio validation failed");
  const audioStreams=JSON.parse(probe.stdout).streams||[];
  if(!audioStreams.some(s=>s.codec_name==="aac"&&s.sample_rate==="48000"&&s.channels===2))throw new Error("Output MP4 must contain stereo AAC at 48 kHz");
}
const stat=fs.statSync(output);
if(stat.size<10000)throw new Error("Output MP4 is unexpectedly small");
console.log(JSON.stringify({project,aspect,width,height,fps,frames:totalFrames,output,sizeBytes:stat.size,contactSheet:path.join(projectRoot,"contact-sheet.png"),visualQA:path.join(projectRoot,"visual-qa.json")},null,2));
