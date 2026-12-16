#!/usr/bin/env node
// Style planning contract: only the latest three human-approved fingerprints are reserved.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const root=process.cwd(), project=process.argv[process.argv.indexOf("--project")+1];
if(!project||!/^[a-zA-Z0-9._-]+$/.test(project))throw new Error("Pass --project <name>");
const dir=path.join(root,"videos",project), manifest=JSON.parse(fs.readFileSync(path.join(dir,"manifest.json"),"utf8"));
const seed=Number.isFinite(Number(manifest.seed))?Number(manifest.seed):hash(String(manifest.project||project));
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed0){let a=seed0>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(list,seed0){const a=[...list],r=rng(seed0);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
async function module(file){const s=fs.readFileSync(file,"utf8");return import("data:text/javascript;base64,"+Buffer.from(s).toString("base64"));}
const catalog=JSON.parse(fs.readFileSync("catalog.json","utf8"));
const {backgrounds}=await module("motion/backgrounds.js");
const {transitions}=await module("motion/transitions.js");
const layouts=["split-rtl","hero-number","side-card","comparison-strip","minimal-center"];
const roles=["title","subtitle","cards","icons","shapes","background"];
const entrances=["rise","drop","slide-left","slide-right","scale","pop","rotate","blur","fade"];
const exits=["exit-left","exit-right","drop","shrink","rotate-out","blur-out","fade"];
const easings=["smoothOut","snappyInOut","gentleFloat","punchBack"];
const sceneModules=[];
for(const rel of manifest.scenes){const mod=await module(path.join(dir,rel));sceneModules.push(mod.default||mod.scene);}
const styleLedgerPath=path.join(root,"recent_styles.json");
const styleLedger=fs.existsSync(styleLedgerPath)?JSON.parse(fs.readFileSync(styleLedgerPath,"utf8")):{schema:"motion-assets-hub/recent-styles-v2",policy:{maxApprovedVideos:3,onlyHumanApproved:true},recent:[]};
const approvedStyles=(styleLedger.recent||[]).filter(x=>x.humanQaStatus==="human-approved"||x.approvedBy==="explicit-workflow-approval"||x.source==="explicit --approve-style");
const stable=value=>JSON.stringify(value,(key,val)=>val&&typeof val==="object"&&!Array.isArray(val)?Object.fromEntries(Object.keys(val).sort().map(k=>[k,val[k]])):val);
const fingerprint=value=>crypto.createHash("sha256").update(stable(value)).digest("hex");
const recentFingerprints=Object.fromEntries(["palettes","layouts","cameraStyles","transitions"].map(k=>[k,new Set(approvedStyles.flatMap(x=>x.fingerprints?.[k]||[]))]));
const previous={assets:new Set(),layouts:[],palettes:new Set(),transitionOrders:[]};
for(const other of fs.readdirSync("videos",{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).filter(x=>x!==project)){
 const base=path.join("videos",other), pm=path.join(base,"project-manifest.json");
 if(fs.existsSync(pm)){
  const p=JSON.parse(fs.readFileSync(pm,"utf8"));for(const a of p.identity?.assets||[])previous.assets.add(a);
  if(p.identity?.layouts)previous.layouts.push([...p.identity.layouts].sort().join("|"));
  for(const pId of p.identity?.paletteIds||[])previous.palettes.add(pId);
  if(p.identity?.transitionOrder)previous.transitionOrders.push(p.identity.transitionOrder.join("|"));
 }else{
  const mf=path.join(base,"manifest.json");if(!fs.existsSync(mf))continue;
  const m=JSON.parse(fs.readFileSync(mf,"utf8")),order=[];
  for(const rel of m.scenes||[]){try{const mod=await module(path.join(base,rel)),s=mod.default||mod.scene;
   for(const a of s.assets||[])previous.assets.add(a.path);
   for(const p of s.points||[])if(p.icon)previous.assets.add(p.icon);
   if(s.background)previous.palettes.add(s.background.id||s.background);
   if(s.composition?.layout)previous.layouts.push(s.composition.layout);
   if(s.transition)order.push(s.transition.id||s.transition);
  }catch{}}
  if(order.length)previous.transitionOrders.push(order.join("|"));
 }
}
const count=sceneModules.length;if(count>layouts.length)throw new Error("Five layouts support at most five scenes per project");
let layoutOrder,layoutSet;
for(let attempt=0;attempt<1000;attempt++){const candidate=shuffle(layouts,seed+attempt*7919).slice(0,count);const signature=[...candidate].sort().join("|");if(!previous.layouts.includes(signature)&&candidate.every((v,i)=>i===0||v!==candidate[i-1])){layoutOrder=candidate;layoutSet=signature;break;}}
if(!layoutOrder)throw new Error("No unused layout set available; add structural layouts.");
const palettePool=backgrounds; // Palette reuse is allowed across projects; each project director owns its actual visual language.
if(palettePool.length<count)throw new Error("Not enough globally unused background palettes.");
const paletteOrder=shuffle(palettePool,seed^0xA53C9E1).slice(0,count).map(x=>x.id);
let transitionOrder;
for(let attempt=0;attempt<5000;attempt++){const candidate=shuffle(transitions,seed+attempt*104729).slice(0,count).map(x=>x.id);if(candidate.every((v,i)=>i===0||v!==candidate[i-1])&&!previous.transitionOrders.includes(candidate.join("|"))){transitionOrder=candidate;break;}}
if(!transitionOrder)throw new Error("Could not find a unique transition order.");
const iconPool=catalog.files.filter(x=>x.startsWith("assets/icons/")&&x.toLowerCase().endsWith(".svg")&&!previous.assets.has(x)).sort();
const shapePool=catalog.files.filter(x=>x.startsWith("assets/shapes/")&&x.toLowerCase().endsWith(".svg")&&!previous.assets.has(x)).sort();
const iconKeywordGroups={
  "عنوان":["text","type","heading","font","message","quote"],"مبهم":["question","help","eye","search"],
  "سكون":["pause","clock","timer","stop"],"إيقاع":["activity","wave","audio","music","pulse"],
  "تكدّس":["layers","stack","layout","grid","filter"],"فضول":["eye","search","question","sparkles"],
  "قيمة":["star","award","target","check","gift"],"بقاء":["play","eye","clock","timer","heart"],
  "تمرير":["cursor","mouse","arrow","swipe"],"تركيز":["target","focus","eye","crosshair"],
  "انتقال":["arrow","route","transfer","move"],"سرعة":["bolt","flash","timer","speed"]
};
function relevantIconPool(pool,scene){
 const text=[scene.title,scene.narration,scene.callToAction,...(scene.points||[]).map(p=>p.label)].filter(Boolean).join(" ").toLowerCase(),terms=new Set();
 for(const [ar,keys] of Object.entries(iconKeywordGroups))if(text.includes(ar))for(const k of keys)terms.add(k);
 const scored=pool.map(file=>{const hay=file.toLowerCase().split("/").slice(-3).join(" ");let score=0;for(const term of terms)if(hay.includes(term))score++;return {file,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.file.localeCompare(b.file));
 return scored.length?scored.map(x=>x.file):pool.filter(file=>/(eye|target|clock|timer|play|layers|layout|text|bolt|sparkles|focus|arrow)/i.test(file));
}
const used=new Set(),scenePlans={};
function choose(pool,s){const candidates=pool.filter(x=>!previous.assets.has(x)&&!used.has(x));if(!candidates.length)throw new Error("Asset pool exhausted");const idx=Math.floor(rng(s)()*candidates.length);const v=candidates[idx];used.add(v);return v;}
function motionPair(s){const r=rng(s);return {enter:{type:entrances[Math.floor(r()*entrances.length)],durationMs:460+Math.floor(r()*360),delayMs:Math.floor(r()*180),easing:easings[Math.floor(r()*easings.length)],distance:48+Math.floor(r()*100),from:.34+r()*.42},exit:{type:exits[Math.floor(r()*exits.length)],durationMs:320+Math.floor(r()*180),easing:easings[Math.floor(r()*easings.length)],distance:40+Math.floor(r()*90),from:.45+r()*.3}};}
let lastRoleSignatures={};
for(let i=0;i<count;i++){
 const scene=sceneModules[i],s=hash(project+"|"+seed+"|"+scene.id+"|"+i);
 const iconCount=Math.max(1,(scene.points||[]).length);
 const contextualIcons=relevantIconPool(iconPool,scene);
 const assetIcons=Array.from({length:iconCount},(_,j)=>choose(contextualIcons.length?contextualIcons:iconPool,s+11+j*97));
 const assetShape=choose(shapePool,s+29);
 const elementMotion={};
 for(const role of roles){
  const n=(role==="cards"||role==="icons")?Math.max(1,(scene.points||[]).length):1;
  const variants=[];let signature="";
  for(let j=0;j<n;j++){let pair,tries=0;do{pair=motionPair(s+hash(role+"|"+j+"|"+tries));signature=JSON.stringify(pair);tries++;}while((variants.some(v=>JSON.stringify(v)===signature)||lastRoleSignatures[role]===signature)&&tries<200);
   variants.push(pair);
  }
  const base=variants[0];elementMotion[role]={enter:{...base.enter,...(n>1?{variants:variants.map(v=>v.enter)}:{})},exit:{...base.exit,...(n>1?{variants:variants.map(v=>v.exit)}:{})}};
  lastRoleSignatures[role]=JSON.stringify(base);
 }
 scenePlans[scene.id]={layout:layoutOrder[i],background:paletteOrder[i],transition:transitionOrder[i],assets:[...assetIcons.map(path=>({type:"icon",path})),{type:"shape",path:assetShape}],elementMotion};
}
const directorPath=manifest.visualEngine?.director?path.join(dir,manifest.visualEngine.director):null;
const directorSource=directorPath&&fs.existsSync(directorPath)?fs.readFileSync(directorPath,"utf8"):"";
const directorSourceSha256=directorSource?crypto.createHash("sha256").update(directorSource).digest("hex"):null;
const directorPalette=[...new Set(directorSource.match(/#[0-9a-fA-F]{6}\\b/g)||[])].map(x=>x.toLowerCase()).sort();
const styleMetadata=sceneModules.map((scene,index)=>{
 const plan=scenePlans[scene.id],palette=scene.visual?.palette||manifest.visualEngine?.palette||(directorPalette.length?directorPalette:backgrounds.find(x=>x.id===plan.background)?.palette||[]);
 const camera=scene.visual?.cameraStyle||scene.visual?.camera||scene.camera||manifest.visualEngine?.cameraStyle||manifest.cameraStyle||(directorSourceSha256?{directorSourceSha256}:"not-declared");
 const transition=scene.visual?.transitionStyle||scene.transition?.id||scene.transition||manifest.visualEngine?.transitionStyle||(directorSourceSha256?{directorTransitionSourceSha256:directorSourceSha256}:plan.transition);
 return {scene:scene.id,palette:Array.isArray(palette)?palette.map(x=>String(x).toLowerCase()):palette,layout:scene.visual?.composition||scene.composition?.layout||plan.layout,cameraStyle:camera,transition};
});
const styleFingerprints={
 palettes:styleMetadata.map(x=>fingerprint(Array.isArray(x.palette)?[...new Set(x.palette)].sort():x.palette)),
 layouts:styleMetadata.map(x=>fingerprint(x.layout)),
 cameraStyles:styleMetadata.map(x=>fingerprint(x.cameraStyle)),
 transitions:styleMetadata.map(x=>fingerprint(x.transition))
};
for(const dimension of Object.keys(styleFingerprints)){
 const collisions=styleFingerprints[dimension].filter(x=>recentFingerprints[dimension].has(x));
 if(collisions.length)throw new Error("Recently human-approved style repeated in "+dimension+"; choose a different palette/layout/camera/transition before rendering.");
}
const identity={layouts:layoutOrder,paletteIds:paletteOrder,assets:[...used],transitionOrder,layoutSet,assetSeed:seed,styleFingerprints};
const output={schema:"motion-project-plan/v2",project,seed,identity,styleMetadata,scenePlans,iconSelection:{strategy:"catalog-path-keyword-filter",keywordGroups:Object.keys(iconKeywordGroups),fallback:"semantic-general-icons"}};
fs.writeFileSync(path.join(dir,"project-manifest.json"),JSON.stringify(output,null,2)+"\n");
console.log(JSON.stringify({project,seed,identity,scenes:Object.keys(scenePlans)},null,2));
