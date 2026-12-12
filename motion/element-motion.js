/**
 * Independent, role-scoped element motion.
 * Each role defines its own entrance and exit; no group-wide transform is imposed.
 */
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function cubicBezierY(x,[x1,y1,x2,y2]){
  let lo=0,hi=1,t=x;
  for(let i=0;i<12;i++){t=(lo+hi)/2;const mt=1-t;const bx=3*mt*mt*t*x1+3*mt*t*t*x2+t*t*t;if(bx<x)lo=t;else hi=t;}
  const mt=1-t;return 3*mt*mt*t*y1+3*mt*t*t*y2+t*t*t;
}
function eased(v,name,map){
  const curve=map?.[name]||map?.smoothOut||[.22,1,.36,1];
  return cubicBezierY(clamp(v),curve);
}
function pose(type,p,distance=56,from=.72){
  const q=1-p;
  switch(type){
    case "rise": return {y:distance*q};
    case "drop": return {y:distance*p};
    case "slide-left": return {x:distance*q};
    case "slide-right": return {x:-distance*q};
    case "exit-left": return {x:-distance*p};
    case "exit-right": return {x:distance*p};
    case "scale": return {scale:from+(1-from)*p};
    case "shrink": return {scale:1-(1-from)*p};
    case "pop": return {scale:from+(1.06-from)*p};
    case "rotate": return {rotation:-.12*q,scale:.94+.06*p};
    case "rotate-out": return {rotation:.16*p,scale:1-.08*p};
    case "blur": return {blur:8*q};
    case "blur-out": return {blur:8*p};
    case "fade": return {};
    default: return {};
  }
}
export function getElementMotion({elapsedMs=0,totalMs=2500,index=0,config={},easings={},motionPresets=[]}={}){
  const enter=config.enter||{type:"rise",durationMs:520,easing:"smoothOut"};
  const exit=config.exit||{type:"fade",durationMs:360,easing:"snappyInOut"};
  const preset=motionPresets.find(item=>item.id===enter.preset);
  const presetType=preset?.axis==="y"?"rise":preset?.axis==="x"?(Number(preset.distance)<0?"slide-left":"slide-right"):preset?.axis==="scale"?"scale":preset?.axis==="tracking"?"scale":null;
  const enterDelay=Math.max(0,Number(enter.delayMs||0)+index*Number(enter.staggerMs||0));
  const enterP=eased((elapsedMs-enterDelay)/Math.max(1,Number(enter.durationMs||520)),enter.easing||"smoothOut",easings);
  const exitDuration=Math.max(1,Number(exit.durationMs||360));
  const exitP=eased((elapsedMs-(totalMs-exitDuration-Number(exit.delayMs||0)))/exitDuration,exit.easing||"snappyInOut",easings);
  const a=pose(enter.type||presetType||"rise",enterP,Number(enter.distance??preset?.distance??56),Number(enter.from??preset?.from??.72));
  const b=pose(exit.type||"fade",exitP,Number(exit.distance??48),Number(exit.from??.84));
  return {
    opacity:(enter.type==="fade"?enterP:Math.min(1,enterP*1.25))*(exit.type==="fade"?1-exitP:1),
    x:Number(a.x||0)+Number(b.x||0),
    y:Number(a.y||0)+Number(b.y||0),
    scale:Number(a.scale??1)*Number(b.scale??1),
    rotation:Number(a.rotation||0)+Number(b.rotation||0),
    blur:Math.min(1.25,Math.max(Number(a.blur||0),Number(b.blur||0)))
  };
}
