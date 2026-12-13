/** Deterministic semantic scene typing for visual-storytelling compositions. */
export const SCENE_TYPES = ["ui-walkthrough","comparison-slider","modular-reveal","detail-inspection","exploded-layers"];
const RULES = [
  ["ui-walkthrough", /(?:واجهة|تطبيق|موقع|متصفح|تسجيل الدخول|اضغط|انقر|زر|خطوة|افتح|اختر|ارفع|واجهة المستخدم|ui|login|browser|click|tap|upload)/i],
  ["comparison-slider", /(?:قبل|بعد|مقارنة|الفرق|مقابل|أفضل من|نتيجة عامة|نتيجة محددة|before|after|versus|compare)/i],
  ["detail-inspection", /(?:تحقق|افحص|تفصيل|دقة|خطأ|ملاحظة|راجع|تأكد|تكبير|جزء محدد|inspect|zoom|detail|verify)/i],
  ["exploded-layers", /(?:طبقات|تفكيك|مكونات|يتكون من|أجزاء|تركيب|بنية|layers|explode|components)/i],
  ["modular-reveal", /(?:مراحل|خطوات|وحدات|مترابطة|مسار|تدفق|يربط|يتصل|منظومة|workflow|pipeline|modules)/i]
];
export function resolveSceneType(scene={}) {
  if (SCENE_TYPES.includes(scene.sceneType)) return scene.sceneType;
  const text=[scene.title,scene.headline,scene.narration,scene.subtitle,scene.callToAction,...(scene.points||[]).map(x=>x.label)].filter(Boolean).join(" ");
  for (const [type,pattern] of RULES) if(pattern.test(text)) return type;
  return "modular-reveal";
}
export function validateSceneSequence(scenes=[]) {
  const errors=[];
  for(let i=1;i<scenes.length;i++) if(scenes[i].sceneType===scenes[i-1].sceneType) errors.push("Adjacent scenes repeat sceneType: "+scenes[i].id+" / "+scenes[i-1].id);
  return {valid:errors.length===0,errors,sceneTypes:scenes.map(x=>x.sceneType)};
}

/** Resolve a varied sequence; explicit sceneType declarations remain authoritative. */
export function resolveSceneSequence(scenes=[]) {
  let previous=null;
  return scenes.map(scene=>{
    let selected=resolveSceneType(scene);
    if(selected===previous && !SCENE_TYPES.includes(scene.sceneType)){
      const text=[scene.title,scene.headline,scene.narration,scene.subtitle,scene.callToAction,...(scene.points||[]).map(x=>x.label)].filter(Boolean).join(" ");
      const alternatives=RULES.filter(([type,pattern])=>type!==previous && pattern.test(text)).map(([type])=>type);
      selected=alternatives[0] || SCENE_TYPES.find(type=>type!==previous) || selected;
    }
    previous=selected;
    return selected;
  });
}
