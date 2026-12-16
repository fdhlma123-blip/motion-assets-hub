#!/usr/bin/env python3
"""Independent post-render media and source-contract QA. Never edits media or approves style.

Optional measured geometry is backward-compatible with legacy project directors.
"""
from __future__ import annotations
import argparse, hashlib, json, math, re, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path
try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError as exc:
    raise SystemExit("Pillow is required for contact-sheet composition") from exc
ROOT=Path(__file__).resolve().parents[1]
def run(args):
    return subprocess.run(args,check=True,text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
def probe(path,entries,select=None):
    cmd=["ffprobe","-v","error"]
    if select: cmd += ["-select_streams",select]
    cmd += ["-show_entries",entries,"-of","json",str(path)]
    return json.loads(run(cmd).stdout)
def duration(path):
    return float(run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(path)]).stdout.strip())
def scene_times(root,manifest,seconds):
    p=root/"voiceover-timing.json"
    if p.exists():
        d=json.loads(p.read_text(encoding="utf-8")); out=[]
        for i,x in enumerate(d.get("scenes",[])):
            a=float(x.get("startMs",0))/1000;b=float(x.get("endMs",0))/1000
            if b>a: out.append({"id":x.get("id",x.get("scene",f"scene-{i+1}")),"start":a,"end":b})
        if out:return out
    out=[];cursor=0
    for rel in manifest.get("scenes",[]):
        src=(root/rel).read_text(encoding="utf-8")
        m=re.search(r"\bdurationMs\s*:\s*(\d+(?:\.\d+)?)",src)
        if not m: raise RuntimeError("Missing durationMs in "+rel)
        d=float(m.group(1))/1000;out.append({"id":rel,"start":cursor,"end":cursor+d});cursor+=d
    if not out or abs(cursor-seconds)>max(.5,len(out)*.08):raise RuntimeError("Scene durations do not match final MP4")
    return out
def make_sheet(video,root,scenes):
    temp=root/".qa-contact-frames";temp.mkdir(exist_ok=True);items=[]
    for si,s in enumerate(scenes):
        span=s["end"]-s["start"]
        for label,t in zip(("start","middle","end"),(s["start"]+min(.08,span*.08),(s["start"]+s["end"])/2,s["end"]-min(.08,span*.08))):
            p=temp/f"{si:03d}-{label}.png"
            run(["ffmpeg","-y","-hide_banner","-loglevel","error","-ss",f"{t:.4f}","-i",str(video),"-frames:v","1","-vf","scale=640:360:force_original_aspect_ratio=decrease","-update","1",str(p)])
            if not p.exists() or not p.stat().st_size:raise RuntimeError("Frame extraction failed: "+str(p))
            items.append({"scene":s["id"],"point":label,"time":round(t,3),"file":p})
    cols,cw,ch,lh=3,640,360,42;rows=math.ceil(len(items)/cols)
    sheet=Image.new("RGB",(cols*cw,rows*(ch+lh)),"#101722");draw=ImageDraw.Draw(sheet)
    try:font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",18)
    except OSError:font=ImageFont.load_default()
    for i,x in enumerate(items):
        im=Image.open(x["file"]).convert("RGB");im.thumbnail((cw,ch),Image.Resampling.LANCZOS)
        px=(i%cols)*cw+(cw-im.width)//2;py=(i//cols)*(ch+lh)+(ch-im.height)//2
        sheet.paste(im,(px,py));draw.text(((i%cols)*cw+16,(i//cols)*(ch+lh)+ch+8),f'{x["scene"]} | {x["point"]} | {x["time"]:.2f}s',font=font,fill="#fff")
    sheet.save(root/"contact-sheet.png",optimize=True)
    return [{"scene":x["scene"],"point":x["point"],"timestampSeconds":x["time"]} for x in items]
def source_visual_audit(root,manifest,aspect):
    director_path=root/manifest.get("visualEngine",{}).get("director","")
    src=director_path.read_text(encoding="utf-8") if director_path.is_file() else ""
    # Hard gates are source-contract checks; actual visual framing remains a human review item.
    english_badges=re.findall(r'"(?:SOURCE CONTROL|REPOSITORY INTAKE|CAMERA PUSH|MEDIA ENCODING|RENDER ENGINE|WORKSPACE[^"]*)"',src)
    small_fonts=[int(x) for x in re.findall(r'(?<![\w.])(?:font|size)\s*[:=]\s*["\']?(\d{1,2})px',src)]
    type_calls=len(re.findall(r'\btypeLine\s*\(',src))
    one_cursor=bool(re.search(r'function\s+typeLine\s*\(',src)) and "singleActiveCursor" in src
    transition_artifacts=any(x in src for x in ("transitionOverlay","strokeRect(w*.06","transitionPulse"))
    bounds=bool(src) and "textBoundsSafe" in src
    language=bool(src) and "SCREEN_LANGUAGE_ARABIC_ENGLISH_TOOLS_ONLY" in src
    if english_badges:raise RuntimeError("English decorative badges remain in project director: "+", ".join(english_badges))
    if aspect=="9:16" and small_fonts:raise RuntimeError("Director contains explicit text sizes below 24px: "+str(small_fonts))
    if type_calls and not one_cursor:raise RuntimeError("Typewriter must enforce singleActiveCursor sequentially")
    if transition_artifacts:raise RuntimeError("Legacy transition overlay/artifact drawing remains in director")
    if not bounds:raise RuntimeError("Director must declare textBoundsSafe after reserving measured text bounds")
    if not language:raise RuntimeError("Director must declare screen language policy marker")
    return {"textBoundsNoCrop":"source-contract-pass","singleActiveCursor":True,"transitionResidue":"source-contract-pass","screenLanguage":"Arabic explanations; English tools/code only","typewriterCallSites":type_calls,"humanFrameInspectionRequired":True}
def stable_fingerprint(value):
    payload=json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(",",":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()
def project_style_metadata(root,manifest):
    plan_path=root/"project-manifest.json"
    plan=json.loads(plan_path.read_text(encoding="utf-8")) if plan_path.exists() else {}
    if isinstance(plan.get("styleMetadata"),list) and plan["styleMetadata"]:
        metadata=plan["styleMetadata"]
        fingerprints=plan.get("identity",{}).get("styleFingerprints") or {}
        if not fingerprints:
            fingerprints={key:[stable_fingerprint(sorted(set(item.get(field) or [])) if key=="palettes" and isinstance(item.get(field),list) else item.get(field)) for item in metadata] for key,field in (("palettes","palette"),("layouts","layout"),("cameraStyles","cameraStyle"),("transitions","transition"))}
        return metadata,fingerprints
    visual_path=root/"visual-qa.json"
    visual=json.loads(visual_path.read_text(encoding="utf-8")) if visual_path.exists() else {}
    audit=visual.get("layoutAudit",[])
    director=manifest.get("visualEngine",{}).get("identity")
    director_file=root/manifest.get("visualEngine",{}).get("director","")
    director_hash=hashlib.sha256(director_file.read_bytes()).hexdigest() if director_file.is_file() else director
    metadata=[]
    for i,item in enumerate(audit):
        metadata.append({
            "scene":item.get("scene",f"scene-{i+1}"),
            "palette":item.get("palette",[]),
            "layout":item.get("layout","not-declared"),
            "cameraStyle":item.get("cameraStyle",manifest.get("visualEngine",{}).get("cameraStyle",manifest.get("cameraStyle",{"directorSourceSha256":director_hash}))),
            "transition":item.get("transition","not-declared")
        })
    if not metadata:
        metadata=[{"scene":"project","palette":manifest.get("visualEngine",{}).get("palette",[]),"layout":"not-declared","cameraStyle":manifest.get("visualEngine",{}).get("cameraStyle",{"directorSourceSha256":director_hash}),"transition":manifest.get("visualEngine",{}).get("transitionStyle","not-declared")}]
    fingerprints={key:[stable_fingerprint(item.get(field)) for item in metadata] for key,field in (("palettes","palette"),("layouts","layout"),("cameraStyles","cameraStyle"),("transitions","transition"))}
    return metadata,fingerprints
def geometry_qa(root,aspect):
    visual_path=root/"visual-qa.json"
    if not visual_path.exists():
        return {"available":False,"compatibility":"legacy-project-without-geometry-metadata","checkedRectangles":0,"overlaps":[]}
    visual=json.loads(visual_path.read_text(encoding="utf-8"))
    audit=visual.get("geometryAudit") or {}
    samples=audit.get("samples") or []
    if not audit.get("available") or not samples:
        return {"available":False,"compatibility":"legacy-renderer-output-no-geometry-hook","checkedRectangles":0,"overlaps":[]}
    width,height=(1080,1920) if aspect=="9:16" else (1080,1080) if aspect=="1:1" else (1920,1080)
    expected_samples=len(visual.get("layoutAudit",[]))*3
    if expected_samples and len(samples)!=expected_samples:
        raise RuntimeError("Measured geometry hook returned incomplete scene/contact-sheet coverage")
    checked=0;overlaps=[]
    for sample in samples:
        rects=sample.get("rectangles") or []
        texts=[]
        for rect in rects:
            x=float(rect.get("x",0));y=float(rect.get("y",0));w=float(rect.get("width",0));h=float(rect.get("height",0))
            if w<=0 or h<=0: raise RuntimeError("Invalid geometry rectangle: "+str(rect.get("id","unnamed")))
            if x < -0.5 or y < -0.5 or x+w > width+0.5 or y+h > height+0.5:
                raise RuntimeError("Measured geometry extends outside render frame: "+str(rect.get("id","unnamed")))
            checked+=1
            if rect.get("kind")=="text": texts.append((rect,x,y,w,h))
        for i,left in enumerate(texts):
            for right in texts[i+1:]:
                _,x1,y1,w1,h1=left;_,x2,y2,w2,h2=right
                iw=min(x1+w1,x2+w2)-max(x1,x2);ih=min(y1+h1,y2+h2)-max(y1,y2)
                if iw>1 and ih>1:
                    overlaps.append({"scene":sample.get("scene"),"frame":sample.get("globalFrame"),"a":left[0].get("id"),"b":right[0].get("id")})
    if checked==0: raise RuntimeError("Geometry hook returned no measurable rectangles")
    if overlaps: raise RuntimeError("Measured text geometry overlaps: "+json.dumps(overlaps[:8],ensure_ascii=False))
    return {"available":True,"samples":len(samples),"expectedSamples":expected_samples,"checkedRectangles":checked,"overlaps":overlaps}
def audio_qa(video,has_voice,timing):
    streams=probe(video,"stream=codec_type,codec_name,sample_rate,channels,duration").get("streams",[])
    aud=[x for x in streams if x.get("codec_type")=="audio"]
    if has_voice and not aud:raise RuntimeError("Expected voice/audio stream is missing")
    if not aud:return {"present":False}
    log=run(["ffmpeg","-hide_banner","-i",str(video),"-map","0:a:0","-af","loudnorm=I=-14:TP=-1:LRA=7:print_format=json","-f","null","-"]).stderr
    m=re.search(r'\{\s*\n\s*"input_i"[\s\S]*?\}',log)
    result={"present":True}
    if m:
        v=json.loads(m.group(0));lufs=float(v["input_i"]);peak=float(v["input_tp"])
        target_low,target_high=(-16,-12) if has_voice else (-27,-21)
        result.update({"integratedLufs":lufs,"truePeakDbtp":peak,"loudnessWithinTarget":target_low<=lufs<=target_high,
                       "targetLufs":[target_low,target_high],"audioMode":"narration" if has_voice else "sfx-only",
                       "truePeakWithinTarget":peak<=-1})
        if not result["loudnessWithinTarget"]:
            label="Narration" if has_voice else "SFX-only preview"
            raise RuntimeError(label+" loudness outside "+str(target_low)+".."+str(target_high)+" LUFS")
        if not result["truePeakWithinTarget"]:raise RuntimeError("True peak exceeds -1 dBTP")
    vd=duration(video);ad=float(aud[0].get("duration") or vd);result.update({"videoDurationSeconds":round(vd,3),"audioDurationSeconds":round(ad,3),"audioVideoDeltaSeconds":round(vd-ad,3)})
    if has_voice and vd+.08<ad:raise RuntimeError("Video ends before full voiceover")
    if has_voice and ad+.08<vd:
        hold=0
        if timing and timing.get("scenes"):
            last=timing["scenes"][-1];hold=max(0,(float(last.get("endMs",0))-float(last.get("speechEndMs",last.get("endMs",0))))/1000)
        if vd-ad>max(.35,hold+.15):raise RuntimeError("Unexplained video tail beyond audio")
    return result
def main():
    p=argparse.ArgumentParser();p.add_argument("--project",required=True);p.add_argument("--aspect",default="16:9");p.add_argument("--approve-style",action="store_true");a=p.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9._-]+",a.project):raise RuntimeError("Invalid project")
    root=ROOT/"videos"/a.project;video=root/"out.mp4";mp=root/"manifest.json"
    if not video.is_file() or not mp.is_file():raise RuntimeError("Missing final MP4 or manifest")
    manifest=json.loads(mp.read_text(encoding="utf-8"));seconds=duration(video);timingp=root/"voiceover-timing.json";timing=json.loads(timingp.read_text(encoding="utf-8")) if timingp.exists() else None
    scenes=scene_times(root,manifest,seconds)
    if abs(scenes[0]["start"])>.05 or abs(scenes[-1]["end"]-seconds)>max(.5,len(scenes)*.08):raise RuntimeError("Scene timing does not cover final MP4")
    samples=make_sheet(video,root,scenes);visual=source_visual_audit(root,manifest,a.aspect);geometry=geometry_qa(root,a.aspect);audio=audio_qa(video,bool(timing),timing);style_metadata,style_fingerprints=project_style_metadata(root,manifest)
    report={"schema":"motion-assets-hub/post-render-qa-v2","project":a.project,"aspect":a.aspect,"video":str(video.relative_to(ROOT)),"videoDurationSeconds":round(seconds,3),"sceneCount":len(scenes),"sampleCount":len(samples),"samplesPerScene":3,"scenes":[{"id":x["id"],"startSeconds":round(x["start"],3),"endSeconds":round(x["end"],3)} for x in scenes],"visual":visual,"geometry":geometry,"audio":audio,"styleMetadata":style_metadata,"styleFingerprints":style_fingerprints,"humanQaStatus":"pending-human-qa","styleHistoryUpdated":False,"status":"passed","notes":["Source-contract checks passed; inspect final contact sheet and boundary frames manually before approval."]}
    if a.approve_style:
        # Style history is mutated only after every automated QA gate has passed and approval was explicitly requested.
        if report.get("status")!="passed": raise RuntimeError("Cannot approve a style when post-render QA has not passed")
        hist=ROOT/"recent_styles.json"
        data=json.loads(hist.read_text(encoding="utf-8")) if hist.exists() else {"schema":"motion-assets-hub/recent-styles-v2","policy":{"maxApprovedVideos":3,"onlyHumanApproved":True,"dimensions":["palettes","layouts","cameraStyles","transitions"]},"recent":[]}
        recent=data.setdefault("recent",[])
        approved=[x for x in recent if x.get("humanQaStatus")=="human-approved" or x.get("approvedBy")=="explicit-workflow-approval" or x.get("source")=="explicit --approve-style"]
        for dimension,values in style_fingerprints.items():
            prior={v for record in approved for v in record.get("fingerprints",{}).get(dimension,[])}
            if any(value in prior for value in values):
                raise RuntimeError("Refusing approval: recently approved "+dimension+" fingerprint would repeat")
        recent.append({"project":a.project,"approvedAt":datetime.now(timezone.utc).isoformat(),"approvedBy":"explicit-workflow-approval","humanQaStatus":"human-approved","styleMetadata":style_metadata,"fingerprints":style_fingerprints})
        data["schema"]="motion-assets-hub/recent-styles-v2"
        data.setdefault("policy",{}).update({"maxApprovedVideos":3,"onlyHumanApproved":True,"updatedAutomaticallyAfterRender":False,"dimensions":["palettes","layouts","cameraStyles","transitions"]})
        data["recent"]=[x for x in recent if x.get("humanQaStatus")=="human-approved" or x.get("approvedBy")=="explicit-workflow-approval" or x.get("source")=="explicit --approve-style"][-3:]
        hist.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        report["styleHistoryUpdated"]=True;report["humanQaStatus"]="human-approved"
    (root/"qa-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"project":a.project,"status":"passed","scenes":len(scenes),"contactSamples":len(samples),"contactSheet":str(root/"contact-sheet.png"),"qaReport":str(root/"qa-report.json"),"visual":visual,"audio":audio,"styleHistoryUpdated":report["styleHistoryUpdated"],"geometry":geometry,"styleFingerprints":style_fingerprints},ensure_ascii=False,indent=2))
if __name__=="__main__":
    try:raise SystemExit(main())
    except (RuntimeError,subprocess.CalledProcessError,ValueError,KeyError,json.JSONDecodeError) as e:
        print("POST-RENDER QA FAILED: "+str(e),file=sys.stderr);raise SystemExit(1)
