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
const { backgrounds } = backgroundModule;
const { pickNext } = selectorModule;
const transitions = transitionModule.transitions;
const textMotions = textModule.textMotions;
const sceneData = [];
let previous = { motion: null, transition: null, background: null };
for (let i = 0; i < manifest.scenes.length; i++) {
  const relative = manifest.scenes[i];
  if (!relative.startsWith("scenes/")) throw new Error(`Scene must be under scenes/: ${relative}`);
  const file = path.join(projectRoot, relative);
  const mod = await import(`data:text/javascript;base64,${Buffer.from(fs.readFileSync(file, "utf8")).toString("base64")}`);
  const scene = mod.default || mod.scene;
  if (!scene?.id) throw new Error(`Invalid scene module: ${file}`);
  for (const asset of scene.assets || []) {
    if (!catalogSet.has(asset.path) || !fs.existsSync(asset.path)) throw new Error(`Missing/unlisted asset: ${asset.path}`);
  }
  const motion = scene.motion || pickNext(textMotions, previous.motion, i);
  const transition = scene.transition || pickNext(transitions, previous.transition, i + 1);
  const background = scene.background || pickNext(backgrounds, previous.background, i + 2);
  for (const [key, value] of Object.entries({motion, transition, background})) {
    const id = value?.id || value;
    const prior = previous[key]?.id || previous[key];
    if (i && id && id === prior) throw new Error(`Adjacent scenes repeat ${key}: ${id}`);
  }
  sceneData.push({scene, motion, transition, background});
  previous = {motion, transition, background};
}
if (!sceneData.length) throw new Error("Manifest contains no scenes");

const outDir = path.join(projectRoot, ".render-frames");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080d18}
canvas{display:block;width:100%;height:100%}
</style></head><body><canvas id="stage" width="${width}" height="${height}"></canvas></body></html>`);
const loadedAssets = new Map();
for (const {scene} of sceneData) for (const item of scene.assets || []) {
  const ext = path.extname(item.path).toLowerCase();
  if (ext !== ".svg" && !/\.(png|jpe?g|webp)$/i.test(ext)) continue;
  if (!loadedAssets.has(item.path)) {
    const mime = ext === ".svg" ? "image/svg+xml" : ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    const data = fs.readFileSync(item.path).toString("base64");
    loadedAssets.set(item.path, `data:${mime};base64,${data}`);
  }
}
const assetSources = Object.fromEntries(loadedAssets);
const totalFrames = sceneData.reduce((sum, x) => sum + Math.max(1, Math.round((x.scene.durationMs || 2500) / 1000 * fps)), 0);
let frame = 0;
for (let si = 0; si < sceneData.length; si++) {
  const entry = sceneData[si];
  const duration = Math.max(1, Math.round((entry.scene.durationMs || 2500) / 1000 * fps));
  const sceneAssets = (entry.scene.assets || []).map(a => ({...a, src: assetSources[a.path] || null}));
  for (let local = 0; local < duration; local++, frame++) {
    const t = local / Math.max(1, duration - 1);
    await page.evaluate(({entry, assets, t, width, height, frame, totalFrames, sceneIndex}) => {
      const canvas = document.querySelector("#stage");
      const ctx = canvas.getContext("2d");
      const s = entry.scene, bg = entry.background || {}, palette = bg.palette || ["#101827","#172d43","#37b6ad"];
      const motionId = entry.motion?.id || entry.motion || "rise-mask";
      const trId = entry.transition?.id || entry.transition || "soft-fade";
      const ease = (v) => 1 - Math.pow(1-v, 3);
      const p = ease(Math.min(1, Math.max(0, t * 1.55)));
      ctx.clearRect(0,0,width,height);
      const gradient = ctx.createLinearGradient(0,0,width,height);
      gradient.addColorStop(0,palette[0]); gradient.addColorStop(.55,palette[1] || palette[0]); gradient.addColorStop(1,palette[2] || palette[1] || palette[0]);
      ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
      // Procedural background layers adapt to the selected recipe.
      ctx.save();
      const drift=Math.sin((frame/totalFrames)*Math.PI*2)*24;
      if ((bg.id||"").includes("grid") || bg.type==="technical-grid") {
        ctx.strokeStyle="rgba(180,220,240,.12)";ctx.lineWidth=1;
        const gap=Math.max(28,Math.round(width/42));
        for(let x=-gap;x<width+gap;x+=gap){ctx.beginPath();ctx.moveTo(x+drift,0);ctx.lineTo(x+drift,height);ctx.stroke();}
        for(let y=0;y<height;y+=gap){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke();}
      } else if ((bg.id||"").includes("dot") || bg.type==="pattern-field") {
        ctx.fillStyle="rgba(150,245,220,.18)";
        for(let y=30;y<height;y+=34)for(let x=30;x<width;x+=34){ctx.beginPath();ctx.arc(x+drift,y,1.5,0,Math.PI*2);ctx.fill();}
      } else if ((bg.id||"").includes("orbit") || bg.type==="orbital-geometry") {
        ctx.strokeStyle="rgba(205,185,255,.2)";ctx.lineWidth=2;
        for(let n=0;n<5;n++){ctx.beginPath();ctx.ellipse(width*.78,height*.5,width*(.12+n*.055),height*(.13+n*.055),t*.18,0,Math.PI*2);ctx.stroke();}
      } else {
        for(let n=0;n<7;n++){const x=width*(.15+n*.12)+Math.sin(t*5+n)*45;const y=height*(.2+(n%3)*.27)+Math.cos(t*4+n)*25;const r=width*(.025+(n%2)*.012);const g=ctx.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,"rgba(100,210,220,.12)");g.addColorStop(1,"rgba(100,210,220,0)");ctx.fillStyle=g;ctx.fillRect(x-r*4,y-r*4,r*8,r*8);}
      }
      ctx.restore();
      // Soft vignette gives depth without locking the project to one visual theme.
      const vignette=ctx.createRadialGradient(width/2,height/2,Math.min(width,height)*.18,width/2,height/2,Math.max(width,height)*.72);
      vignette.addColorStop(0,"rgba(0,0,0,0)");vignette.addColorStop(1,"rgba(0,0,0,.38)");ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);
      const rtl=s.language==="ar" || s.composition?.direction==="rtl";
      const margin=width*.09;
      const title=s.title || s.headline || s.id;
      const centerY=height*.47;
      const titleSize=Math.max(40,Math.min(width,height)*.072);
      const enter=motionId.includes("scale")?(.82+.18*p):motionId.includes("slide")?p:p;
      ctx.save();ctx.globalAlpha=Math.min(1,p*1.8);ctx.translate(width/2,centerY+(1-p)*55);ctx.scale(enter,enter);
      ctx.textAlign="center";ctx.textBaseline="middle";ctx.direction=rtl?"rtl":"ltr";
      ctx.shadowColor="rgba(0,0,0,.3)";ctx.shadowBlur=24;ctx.fillStyle="#fff";
      ctx.font=`700 ${titleSize}px "Noto Sans Arabic","Noto Sans",sans-serif`;
      wrapText(ctx,title,width*.78,titleSize*1.28,centerY-height*.10);
      ctx.restore();
      // Actual catalog SVGs are loaded and painted as independent visual layers.
      const imageItems=assets.filter(a=>a.src);
      const maxImages=Math.min(4,imageItems.length);
      for(let i=0;i<maxImages;i++){
        const item=imageItems[i],img=window.__assetImages?.[item.path];
        if(!img)continue;
        const size=Math.min(width,height)*(item.type==="shape"?.22:.15);
        const x=width*(i%2===0?.22:.78)+(rtl?-1:1)*Math.sin(t*4+i)*12;
        const y=height*(i<2?.72:.83);
        ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,(t-.08)*2.6));ctx.translate(x,y+(1-p)*35);ctx.rotate(Math.sin(t*3+i)*.04);
        ctx.shadowColor="rgba(0,0,0,.25)";ctx.shadowBlur=24;
        ctx.drawImage(img,x-size/2,y-size/2,size,size);ctx.restore();
      }
      const points=s.points||[];
      if(points.length){
        const cardW=Math.min(width*.25,(width-margin*2)/points.length), gap=width*.025;
        const total=points.length*cardW+(points.length-1)*gap;
        points.forEach((point,i)=>{
          const x=(width-total)/2+i*(cardW+gap),y=height*.67;
          const reveal=Math.min(1,Math.max(0,(t*1.7-i*.12)));
          ctx.save();ctx.globalAlpha=reveal;ctx.fillStyle="rgba(255,255,255,.10)";ctx.strokeStyle="rgba(255,255,255,.24)";ctx.lineWidth=2;
          roundRect(ctx,x,y,cardW,height*.17,22);ctx.fill();ctx.stroke();
          ctx.fillStyle="#8ce5d1";ctx.font=`700 ${Math.min(44,titleSize*.72)}px sans-serif`;ctx.textAlign="center";ctx.fillText(point.number||String(i+1).padStart(2,"0"),x+cardW/2,y+height*.055);
          ctx.fillStyle="#fff";ctx.font=`600 ${Math.min(27,titleSize*.38)}px "Noto Sans Arabic","Noto Sans",sans-serif`;ctx.direction=rtl?"rtl":"ltr";ctx.fillText(point.label||"",x+cardW/2,y+height*.12,{maxWidth:cardW-24});ctx.restore();
        });
      }
      const subtitle=s.callToAction || s.subtitle || s.narration;
      if(subtitle){
        ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,(t-.24)*2.2));ctx.textAlign="center";ctx.direction=rtl?"rtl":"ltr";ctx.fillStyle="rgba(255,255,255,.82)";
        ctx.font=`500 ${Math.max(20,Math.min(width,height)*.026)}px "Noto Sans Arabic","Noto Sans",sans-serif`;
        wrapText(ctx,subtitle,width*.72,Math.max(30,Math.min(width,height)*.038),height*.88);ctx.restore();
      }
      // Distinct per-scene transition signature is reflected as an animated edge accent.
      ctx.save();ctx.globalAlpha=.25*(1-t);ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(3,width*.003);
      if(trId.includes("diagonal")){ctx.beginPath();ctx.moveTo(width*p,0);ctx.lineTo(width*p-width*.12,height);ctx.stroke();}
      else if(trId.includes("iris")){ctx.beginPath();ctx.arc(width/2,height/2,Math.max(width,height)*(.08+p*.72),0,Math.PI*2);ctx.stroke();}
      else {ctx.fillStyle="#fff";ctx.fillRect(0,0,width*(.02*(1-t)),height);}
      ctx.restore();
      function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
      function wrapText(c,text,maxWidth,lineHeight,startY){
        const words=String(text).split(/\s+/);let line="",lines=[];
        for(const word of words){const test=line?line+" "+word:word;if(c.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}
        if(line)lines.push(line);const top=startY-(lines.length-1)*lineHeight/2;
        lines.forEach((ln,i)=>c.fillText(ln,width/2,top+i*lineHeight,{maxWidth}));
      }
    }, {entry,assets:sceneAssets,t,width,height,frame,totalFrames,sceneIndex:si});
    // Asset image cache is initialized once per page and reused across all frames.
    if (local === 0) await page.evaluate(async (sources) => {
      window.__assetImages ||= {};
      await Promise.all(Object.entries(sources).map(([key,src]) => new Promise(resolve => {
        const img=new Image();img.onload=()=>{window.__assetImages[key]=img;resolve();};img.onerror=resolve;img.src=src;
      })));
    }, assetSources);
    const png = await page.screenshot({ type: "png" });
    fs.writeFileSync(path.join(outDir, `frame-${String(frame).padStart(6,"0")}.png`), png);
  }
  console.log(`Rendered scene ${si+1}/${sceneData.length}: ${entry.scene.id} (${duration} frames)`);
}
await browser.close();
const output = path.join(projectRoot, "out.mp4");
const { spawnSync } = await import("node:child_process");
const ff = spawnSync("ffmpeg", ["-y","-framerate",String(fps),"-i",path.join(outDir,"frame-%06d.png"),"-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart","-r",String(fps),output], {stdio:"inherit"});
if (ff.status !== 0) throw new Error("FFmpeg encoding failed");
const stat=fs.statSync(output);
if(stat.size<10000)throw new Error("Output MP4 is unexpectedly small");
console.log(JSON.stringify({project,aspect,width,height,fps,frames:totalFrames,output,sizeBytes:stat.size},null,2));
