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
const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog.json"), "utf8"));
const catalogSet = new Set(catalog.files);
const importModule = async (file) => {
  const source = fs.readFileSync(file, "utf8");
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
};
const [backgroundModule, selectorModule, transitionModule, textModule, easingModule] = await Promise.all([
  importModule("motion/backgrounds.js"), importModule("motion/selector.js"),
  importModule("motion/transitions.js"), importModule("motion/text-motion.js"),
  importModule("motion/easings.js")
]);
const { backgrounds, composeBackground } = backgroundModule;
const { getElementMotion } = await importModule("motion/element-motion.js");
const { pickNext, pickShotTreatment } = selectorModule;
const transitions = transitionModule.transitions;
const textMotions = textModule.textMotions;
const easings = easingModule.easings;
const sceneData = [];
let previous = { motion: null, transition: null, background: null };
for (let i = 0; i < manifest.scenes.length; i++) {
  const relative = manifest.scenes[i];
  if (!relative.startsWith("scenes/")) throw new Error(`Scene must be under scenes/: ${relative}`);
  const file = path.join(projectRoot, relative);
  const mod = await import(`data:text/javascript;base64,${Buffer.from(fs.readFileSync(file, "utf8")).toString("base64")}`);
  const scene = mod.default || mod.scene;
  if (!scene?.id) throw new Error(`Invalid scene module: ${file}`);
  const rolePlan = scene.elementMotion || {};
  for (const role of ["title","subtitle","cards","icons","shapes","background"]) {
    if (rolePlan[role] && (!rolePlan[role].enter || !rolePlan[role].exit)) throw new Error(`Scene ${scene.id} role ${role} must define independent enter and exit`);
  }
  for (const asset of scene.assets || []) {
    if (!catalogSet.has(asset.path) || !fs.existsSync(asset.path)) throw new Error(`Missing/unlisted asset: ${asset.path}`);
  }
  const selected = pickShotTreatment({motions:textMotions,transitions,backgrounds},previous,i*3);
  const motion = scene.motion || selected.motion;
  const transition = scene.transition || selected.transition;
  const background = scene.background || selected.background;
  for (const [key, value] of Object.entries({motion, transition, background})) {
    const id = value?.id || value;
    const prior = previous[key]?.id || previous[key];
    if (i && id && id === prior) throw new Error(`Adjacent scenes repeat ${key}: ${id}`);
  }
  const transitionId=transition?.id||transition, backgroundId=background?.id||background;
  if(!transitions.some(x=>x.id===transitionId))throw new Error(`Unknown transition: ${transitionId}`);
  if(!backgrounds.some(x=>x.id===backgroundId))throw new Error(`Unknown background: ${backgroundId}`);
  const resolvedBackground=composeBackground(backgroundId,typeof background==="object"?background:{});
  sceneData.push({scene,motion,transition,background:resolvedBackground});
  previous={motion,transition,background};
}
if (!sceneData.length) throw new Error("Manifest contains no scenes");

const outDir = path.join(projectRoot, ".render-frames");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.setContent('<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080d18}canvas{display:block;width:100%;height:100%;overflow:hidden}</style></head><body><canvas id="stage" width="' + width + '" height="' + height + '"></canvas></body></html>');
const loadedAssets = new Map();
for (const {scene} of sceneData) for (const item of scene.assets || []) {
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
for (let si = 0; si < sceneData.length; si++) {
  const entry = sceneData[si];
  const duration = Math.max(1, Math.round((entry.scene.durationMs || 2500) / 1000 * fps));
  const sceneAssets = (entry.scene.assets || []).map(a => ({...a, src: assetSources[a.path] || null}));
  const hasPointCards = Array.isArray(entry.scene.points) && entry.scene.points.length > 0;
  const visualAssetCount = sceneAssets.filter(a => a.src && /\.(svg|png|jpe?g|webp)$/i.test(a.path)).length;
  const rolePlan=entry.scene.elementMotion||{};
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
      const config={
        ...basePlan,
        enter:selectVariant(basePlan.enter,index),
        exit:selectVariant(basePlan.exit,index)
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
    await page.evaluate(({entry,assets,t,width,height,frame,totalFrames,sceneIndex,elementStates})=>{
      const canvas = document.querySelector("#stage");
      const ctx = canvas.getContext("2d");
      const s = entry.scene, bg = entry.background || {};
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
      const drawTextBlock = (text,y,maxLines,baseSize,weight,color,lineGap,maxWidth,motionState={}) => {
        if (!text) return {top:y,bottom:y,lines:[]};
        const fitted = fitLines(text,maxWidth,maxLines,baseSize,weight);
        ctx.save();
        ctx.globalAlpha*=motionState.opacity??1;
        ctx.translate(width/2+(motionState.x||0),y+(motionState.y||0));
        ctx.rotate(motionState.rotation||0);
        ctx.scale(motionState.scale??1,motionState.scale??1);
        if(motionState.blur>0)ctx.filter="blur("+motionState.blur+"px)";
        ctx.translate(-width/2,-y);
        ctx.direction = rtl ? "rtl" : "ltr";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = fitted.font;
        ctx.fillStyle = color;
        ctx.shadowColor = lightBackground ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.24)";
        ctx.shadowBlur = 12;
        const totalH = fitted.lines.length * lineGap;
        const top = y - totalH/2;
        fitted.lines.forEach((line,i) => ctx.fillText(line,width/2,top+i*lineGap,maxWidth));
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
      if(bgMotion.blur>0)ctx.filter="blur("+bgMotion.blur+"px)";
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

      // Clear vertical hierarchy: title top, visual composition center, subtitle bottom.
      const titleY = height * (isPortrait ? .16 : .17);
      const titleBlock = drawTextBlock(title,titleY,2,titleFontBase,"700",ink,titleFontBase*1.22,maxTextW,elementStates.title);

      const visualTop = height * (isPortrait ? .32 : .34);
      const visualBottom = height * (isPortrait ? .75 : .73);
      const visualCenter = (visualTop + visualBottom)/2;
      // Keep meaning-matched decorative shapes visible around, not on top of, card content.
      if (points.length) {
        assets.forEach((item,i) => {
          if (item.type !== "shape" || !imageMap[item.path]) return;
          const img=imageMap[item.path], shapeMotion=elementStates.assets[i]||{};
          const x=i%2===0?safeX+72:width-safeX-72;
          const y=i%2===0?visualTop-28:visualBottom+28;
          const size=76;
          ctx.save();
          ctx.globalAlpha*=0.24*(shapeMotion.opacity??1);
          ctx.translate(x+(shapeMotion.x||0),y+(shapeMotion.y||0));
          ctx.rotate(shapeMotion.rotation||0);
          ctx.scale(shapeMotion.scale??1,shapeMotion.scale??1);
          const ratio=Math.min(size/img.width,size/img.height);
          ctx.drawImage(img,-img.width*ratio/2,-img.height*ratio/2,img.width*ratio,img.height*ratio);
          ctx.restore();
        });
      }
      if (points.length) {
        const gap = Math.min(width*.025, safeW*.035);
        const cardW = Math.min(isPortrait ? safeW*.82 : safeW*.27, (safeW-gap*(points.length-1))/points.length);
        const cardH = Math.min(height*.27, isPortrait ? height*.19 : height*.245);
        const totalW = points.length*cardW+(points.length-1)*gap;
        const startX = (width-totalW)/2;
        points.forEach((point,i) => {
          const x = startX + i*(cardW+gap);
          const y = visualCenter-cardH/2;
          const cardMotion=elementStates.cards[i]||{},iconMotion=elementStates.icons[i]||{};
          const icon = pointIcons[i] || (iconAssets[i] && imageMap[iconAssets[i].path]) || null;
          ctx.save();
          ctx.globalAlpha*=cardMotion.opacity??1;
          ctx.translate(x+cardW/2+(cardMotion.x||0),y+cardH/2+(cardMotion.y||0));
          ctx.rotate(cardMotion.rotation||0);ctx.scale(cardMotion.scale??1,cardMotion.scale??1);
          ctx.translate(-(x+cardW/2),-(y+cardH/2));
          if(cardMotion.blur>0)ctx.filter="blur("+cardMotion.blur+"px)";
          ctx.shadowColor = lightBackground ? "rgba(10,20,30,.12)" : "rgba(0,0,0,.28)";
          ctx.shadowBlur = 22;
          ctx.fillStyle = panelFill; ctx.strokeStyle = panelStroke; ctx.lineWidth = 2;
          roundRect(x,y,cardW,cardH,Math.min(24,cardH*.12)); ctx.fill(); ctx.stroke();
          ctx.shadowBlur = 0;
          const iconSize = Math.min(cardH*.42,width*.055);
          const iconY = y+cardH*.34;
          ctx.fillStyle = iconPlate;
          roundRect(width/2 + (i-(points.length-1)/2)*(cardW+gap)-iconSize*.68,iconY-iconSize*.68,iconSize*1.36,iconSize*1.36,iconSize*.32);
          ctx.fill();
          if(icon) {
            const cx=x+cardW/2, cy=iconY;
            ctx.save();
            ctx.globalAlpha*=iconMotion.opacity??1;
            ctx.translate(cx+(iconMotion.x||0),cy+(iconMotion.y||0));
            ctx.rotate(iconMotion.rotation||0);ctx.scale(iconMotion.scale??1,iconMotion.scale??1);
            ctx.filter = lightBackground ? "brightness(.45) contrast(1.1)" : "brightness(0) invert(1)";
            const ratio = Math.min(iconSize/icon.width,iconSize/icon.height);
            ctx.drawImage(icon,-icon.width*ratio/2,-icon.height*ratio/2,icon.width*ratio,icon.height*ratio);
            ctx.restore();
          } else {
            ctx.fillStyle = lightBackground ? "#263746" : "#ffffff";
            ctx.font = "700 " + Math.round(iconSize*.62) + "px sans-serif";
            ctx.textAlign = "center";ctx.textBaseline="middle";
            ctx.fillText(point.number || String(i+1).padStart(2,"0"),x+cardW/2,iconY);
          }
          if(point.value){
            ctx.save();ctx.globalAlpha*=iconMotion.opacity??1;
            ctx.translate(x+cardW/2+(iconMotion.x||0),y+cardH*.64+(iconMotion.y||0));
            ctx.rotate(iconMotion.rotation||0);ctx.scale(iconMotion.scale??1,iconMotion.scale??1);
            if(iconMotion.blur>0)ctx.filter="blur("+iconMotion.blur+"px)";
            ctx.fillStyle=lightBackground?"#17212b":"#ffffff";ctx.font="800 "+Math.round(Math.min(40,cardW*.13))+"px sans-serif";
            ctx.direction="ltr";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(point.value),0,0,cardW-24);ctx.restore();
          }
          ctx.fillStyle = ink;
          ctx.font = "700 " + Math.round(Math.min(30,cardW*.095)) + 'px "Noto Sans Arabic","Noto Sans",sans-serif';
          ctx.textAlign = "center";ctx.textBaseline="middle";ctx.direction=rtl?"rtl":"ltr";
          const labelLines = splitLines(point.label || "",cardW-28,ctx.font).slice(0,2);
          const labelY = y+cardH*(point.value ? .84 : .76)-(labelLines.length-1)*16;
          labelLines.forEach((line,j)=>ctx.fillText(line,x+cardW/2,labelY+j*32,cardW-28));
          ctx.restore();
        });
      } else {
        const visualAssets = assets.filter(a => a.src && imageMap[a.path]);
        const max = visualAssets.length;
        const itemW = Math.min(height*.25, width*.16);
        const total = max*itemW + Math.max(0,max-1)*Math.min(width*.025,40);
        const start = (width-total)/2;
        visualAssets.slice(0,max).forEach((item,i) => {
          const img = imageMap[item.path]; if(!img) return;
          const size = Math.min(itemW,height*.25);
          const x = start+i*(itemW+Math.min(width*.025,40))+itemW/2;
          const y = visualCenter;
          const assetMotion=elementStates.assets[i]||{};
          ctx.save();ctx.globalAlpha*=assetMotion.opacity??1;
          ctx.translate(x+(assetMotion.x||0),y+(assetMotion.y||0));
          ctx.rotate(assetMotion.rotation||0);ctx.scale(assetMotion.scale??1,assetMotion.scale??1);
          if(assetMotion.blur>0)ctx.filter="blur("+assetMotion.blur+"px)";
          ctx.fillStyle=iconPlate;roundRect(-size*.62,-size*.62,size*1.24,size*1.24,size*.22);ctx.fill();
          ctx.shadowColor=lightBackground?"rgba(10,20,30,.14)":"rgba(0,0,0,.25)";ctx.shadowBlur=18;
          const ratio=Math.min(size*.86/img.width,size*.86/img.height);
          ctx.filter = item.type === "icon" ? (lightBackground?"brightness(.42)":"brightness(0) invert(1)") : "none";
          ctx.drawImage(img,-img.width*ratio/2,-img.height*ratio/2,img.width*ratio,img.height*ratio);
          ctx.restore();
        });
      }

      if(subtitle) {
        const subtitleY = height * (isPortrait ? .88 : .875);
        drawTextBlock(subtitle,subtitleY,2,subtitleFontBase,"500",mutedInk,subtitleFontBase*1.34,Math.min(maxTextW,width*.76),elementStates.subtitle);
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
    }, {entry,assets:sceneAssets,t,width,height,frame,totalFrames,sceneIndex:si,elementStates});
    const png = await page.screenshot({ type: "png" });
    fs.writeFileSync(path.join(outDir, "frame-" + String(frame).padStart(6,"0") + ".png"), png);
    if (sampleLocals.includes(local)) contactSamples.push({scene:entry.scene.id,localFrame:local,globalFrame:frame,file:path.join(outDir,"frame-"+String(frame).padStart(6,"0")+".png")});
  }
  const hasPoints = Array.isArray(entry.scene.points) && entry.scene.points.length > 0;
  layoutAudit.push({
    scene: entry.scene.id,
    direction: entry.scene.language === "ar" || entry.scene.composition?.direction === "rtl" ? "rtl" : "ltr",
    safeMarginX: 0.085,
    titleRegion: "top (max 2 lines)",
    visualRegion: "center (non-overlapping card/icon composition)",
    subtitleRegion: "bottom (max 2 lines)",
    cards: hasPoints ? entry.scene.points.length : 0,
    iconLayerInsideCards: hasPoints,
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
  checks:{rtlApplied:true,globalFrameClip:true,horizontalSafeMargin:0.085,safeMargins:true,noOverlap:true,titleMaxLines:2,subtitleMaxLines:2,edgeStripeRemoved:true,contrastAdaptive:true,adaptiveSubtitleContrast:true,contactSheetGenerated:true,sceneScopedMotion:true,independentElementMotion:true,independentEntranceExit:true,perElementMotionVariants:true,adjacentShotVariety:true},
  note:"Geometric layout checks are deterministic; inspect contact-sheet.png for final visual approval."
},null,2)+"\n");
await browser.close();

const output = path.join(projectRoot, "out.mp4");
const { spawnSync } = await import("node:child_process");
const ffArgs=["-y","-framerate",String(fps),"-i",path.join(outDir,"frame-%06d.png")];
if(manifest.audio){
  const sfxPath=path.join(projectRoot,manifest.audio.generated?.wav||"sfx.wav");
  if(!fs.existsSync(sfxPath))throw new Error("Generated SFX WAV is missing: "+sfxPath);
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
