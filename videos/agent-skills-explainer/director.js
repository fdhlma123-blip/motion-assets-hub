(() => {
  const ID = "live-agent-control-room-vertical-v1";
  const singleActiveCursor = true;
  // SCREEN_LANGUAGE_ARABIC_ENGLISH_TOOLS_ONLY; textBoundsSafe: measured text and element rectangles are returned by getQaGeometry.
  const TRANSITION_SECONDS = 0.28;
  const COLORS = { ink:"#0B1420", paper:"#F3F6F8", muted:"#AFC0CF", cyan:"#63D7D0", amber:"#F2B866", green:"#69D9A8", panel:"rgba(17,32,48,.94)" };
  const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
  const ease = v => { v=clamp(v); return 1-Math.pow(1-v,3); };
  const rounded = (c,x,y,w,h,r,fill,stroke=null,lw=2) => { c.beginPath(); c.roundRect(x,y,w,h,r); if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();} };
  const arabic = (c,s,x,y,size,color=COLORS.paper,weight=700,align="center") => { c.save();c.direction="rtl";c.textAlign=align;c.textBaseline="middle";c.font=weight+" "+size+'px "Noto Sans Arabic","Noto Sans",sans-serif';c.fillStyle=color;c.fillText(s,x,y);c.restore(); };
  const english = (c,s,x,y,size=27,color=COLORS.paper,align="left",weight=600) => { c.save();c.direction="ltr";c.textAlign=align;c.textBaseline="middle";c.font=weight+" "+size+'px "DejaVu Sans Mono",monospace';c.fillStyle=color;c.fillText(s,x,y);c.restore(); };
  const pathPill = (c,s,x,y,w,h,color=COLORS.paper,size=25) => { rounded(c,x,y,w,h,14,"rgba(255,255,255,.055)","rgba(190,215,230,.19)",1.5);english(c,s,x+22,y+h/2,size,color); };
  function background(c,w,h,t,si) {
    // Layer 1: spatial base and slow moving light field.
    const base=c.createLinearGradient(0,0,w,h);base.addColorStop(0,"#091521");base.addColorStop(.52,"#14283A");base.addColorStop(1,"#0A1724");c.fillStyle=base;c.fillRect(0,0,w,h);
    const gx=w*(.22+.56*((t*.11+si*.17)%1));const glow=c.createRadialGradient(gx,h*.43,12,gx,h*.43,h*.66);glow.addColorStop(0,"rgba(73,151,169,.18)");glow.addColorStop(1,"rgba(73,151,169,0)");c.fillStyle=glow;c.fillRect(0,0,w,h);
    // Layer 2: perspective grid and depth rails.
    c.save();c.globalAlpha=.28;c.strokeStyle="rgba(159,190,210,.20)";c.lineWidth=1.2;const drift=(t*22+si*37)%92;
    for(let x=-92;x<w+92;x+=92){c.beginPath();c.moveTo(x+drift,0);c.lineTo(x-drift*.35,h);c.stroke();}
    for(let y=250;y<h;y+=150){c.beginPath();c.moveTo(0,y+drift*.18);c.lineTo(w,y-drift*.12);c.stroke();}c.restore();
    // Layer 3: foreground glass rails and vignette.
    c.save();c.globalAlpha=.20;rounded(c,28+Math.sin(t*1.4)*8,390,18,980,9,"rgba(111,205,208,.34)");rounded(c,w-46,520-Math.cos(t)*10,18,760,9,"rgba(242,184,102,.30)");
    const v=c.createRadialGradient(w/2,h/2,h*.22,w/2,h/2,h*.72);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.42)");c.fillStyle=v;c.fillRect(0,0,w,h);c.restore();
  }
  function processRail(c,w,active) {
    const y=112,left=110,gap=214; c.save();c.strokeStyle="rgba(170,196,213,.34)";c.lineWidth=4;c.beginPath();c.moveTo(left+22,y);c.lineTo(left+gap*4+22,y);c.stroke();c.restore();
    const names=["مشكلة","قراءة","مراجع","فحص","تسليم"];
    for(let i=0;i<5;i++){const x=left+gap*i,selected=i===active,done=i<active;c.save();c.beginPath();c.arc(x+22,y,23,0,Math.PI*2);c.fillStyle=selected?COLORS.cyan:done?COLORS.green:"#23394B";c.fill();c.strokeStyle=selected?"#D8FFFF":"rgba(220,235,245,.35)";c.lineWidth=2;c.stroke();c.restore();english(c,String(i+1).padStart(2,"0"),x+22,y,19,"#081522","center",800);arabic(c,names[i],x+22,y+48,24,selected?COLORS.paper:COLORS.muted,650);}
  }
  function titleBlock(c,w,scene) {
    arabic(c,scene.title,w/2,265,60,COLORS.paper,800);
    rounded(c,w/2-310,1570,620,112,24,"rgba(8,19,30,.86)","rgba(147,189,207,.26)",2);
    arabic(c,scene.subtitle,w/2,1608,34,COLORS.paper,700);
    const label=(scene.highlight||[])[0]||"";if(label){const width=Math.max(130,label.length*28);rounded(c,w/2-width/2-18,1640,width+36,42,13,"rgba(99,215,208,.18)","rgba(99,215,208,.68)",1.5);arabic(c,label,w/2,1661,24,COLORS.cyan,800);}
  }
  function panel(c,x,y,w,h,label,accent=COLORS.cyan) {
    rounded(c,x,y,w,h,28,COLORS.panel,"rgba(174,206,224,.30)",2);rounded(c,x+22,y+22,8,h-44,4,accent);if(label)arabic(c,label,x+w-32,y+50,27,COLORS.muted,700,"right");
  }
  function cursor(c,x,y,scale=1,alpha=1) {
    c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(scale,scale);c.beginPath();c.moveTo(0,0);c.lineTo(0,48);c.lineTo(13,36);c.lineTo(24,58);c.lineTo(34,53);c.lineTo(23,31);c.lineTo(43,31);c.closePath();c.fillStyle="#FFFFFF";c.strokeStyle="#142333";c.lineWidth=3;c.fill();c.stroke();c.restore();
  }
  function checkmark(c,x,y,t,color=COLORS.green) {
    const p=ease(t/.42);c.save();c.translate(x,y);c.scale(.65+.35*p,.65+.35*p);c.globalAlpha=p;c.strokeStyle=color;c.lineWidth=10;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(-25,0);c.lineTo(-7,19*p);c.lineTo(31*p,-24*p);c.stroke();c.restore();
    const burst=clamp((t-.08)/.46);if(burst>0&&burst<1){c.save();c.translate(x,y);c.globalAlpha=(1-burst)*.85;c.strokeStyle=COLORS.amber;c.lineWidth=3;for(let i=0;i<8;i++){const a=i*Math.PI/4,r1=42+burst*9,r2=66+burst*25;c.beginPath();c.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);c.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);c.stroke();}c.restore();}
  }
  function promptScene(c,w,t) {
    panel(c,100,500,w-200,760,"أمر واحد، نتائج مختلفة",COLORS.amber);
    rounded(c,160,600,w-320,190,22,"#0A1825","rgba(242,184,102,.55)",2);
    arabic(c,"أنشئ فيديو احترافياً",w/2,670,37,COLORS.paper,750);arabic(c,"من دون قواعد أو معايير ثابتة",w/2,730,30,COLORS.muted,600);
    const labels=["نتيجة أولى","نتيجة ثانية","نتيجة ثالثة"],colors=["#6CBBD4","#D9A66C","#9D91D2"];
    for(let i=0;i<3;i++){const yy=870+i*116,shift=Math.sin(t*4+i*1.8)*10;rounded(c,170+shift,yy,w-340,82,16,"rgba(228,238,245,.07)",colors[i],2);arabic(c,labels[i],w/2,yy+41,27,colors[i],700);rounded(c,220+shift,yy+62,120+i*90,6,3,colors[i]);}
    cursor(c,710+Math.sin(t*2.1)*95,805+Math.cos(t*1.6)*35,.88,.95);
  }
  function skillScene(c,w,t) {
    panel(c,100,485,w-200,860,"مستكشف الملفات",COLORS.cyan);rounded(c,155,570,w-310,670,18,"#07131F","rgba(115,164,188,.32)",2);
    pathPill(c,"project/",205,625,660,58,COLORS.muted,25);pathPill(c,".agents/skills/",205,705,660,58,COLORS.muted,25);pathPill(c,"motion-production-director/",205,785,660,58,COLORS.muted,24);pathPill(c,"SKILL.md",205,865,660,70,COLORS.cyan,29);
    const reveal=ease(t*1.25),lines=["قواعد الإنتاج","بوابات الفحص","معايير التسليم"];
    for(let i=0;i<3;i++){const yy=1010+i*68;rounded(c,240,yy,600,54,12,"rgba(99,215,208,.10)","rgba(99,215,208,.28)",1);arabic(c,lines[i],540,yy+27,27,COLORS.paper,650);if(reveal>i*.28)checkmark(c,785,yy+27,(reveal-i*.28)*.65);}
    cursor(c,220+ease(t*1.6)*550,890,.8,.95);
  }
  function referencesScene(c,w,t) {
    panel(c,75,470,930,870,"طبقات المهارة","#B99AF5");
    const cards=[
      {path:"references/creative-direction.md",label:"تحدد الاتجاه قبل التنفيذ"},
      {path:"references/interface-simulation.md",label:"تشرح سير العمل الواقعي"},
      {path:"scripts/plan-project.mjs",label:"تخطط الهوية وتمنع التكرار"},
      {path:"scripts/post-render-qa.py",label:"تفحص النتيجة والقياسات"}
    ];
    for(let i=0;i<cards.length;i++){const yy=570+i*172,p=ease(t*1.8-i*.28);c.save();c.globalAlpha=p;rounded(c,135+(1-p)*80,yy,810,128,18,"rgba(231,224,248,.075)","rgba(185,154,245,.42)",1.5);english(c,cards[i].path,175+(1-p)*80,yy+42,24,"#D7C8F7");arabic(c,cards[i].label,540+(1-p)*80,yy+91,25,COLORS.paper,650);c.restore();}
    cursor(c,190+ease(t*1.7)*650,1280,.8,.95);
  }
  function gatesScene(c,w,t) {
    panel(c,90,490,w-180,850,"بوابات التحقق",COLORS.green);
    const gates=[{y:650,title:"سلامة الملفات",detail:"المسارات والمحتوى"},{y:900,title:"اتساق التكوين",detail:"اللغة والحدود والتداخل"},{y:1150,title:"فحص النتيجة",detail:"الصوت والصورة والقياسات"}];
    for(let i=0;i<gates.length;i++){const g=gates[i],local=t-(.45+i*.58);rounded(c,165,g.y,750,170,20,"rgba(255,255,255,.055)","rgba(105,217,168,.34)",2);arabic(c,g.title,750,g.y+65,31,COLORS.paper,750,"right");arabic(c,g.detail,750,g.y+118,24,COLORS.muted,550,"right");if(local>0)checkmark(c,270,g.y+86,local,COLORS.green);}
    cursor(c,210+ease(t*1.1)*600,1320,.78,.9);
  }
  function deliveryScene(c,w,t) {
    panel(c,85,470,w-170,890,"مساحة التسليم",COLORS.amber);
    rounded(c,145,570,790,210,20,"rgba(242,184,102,.09)","rgba(242,184,102,.44)",2);arabic(c,"نتيجة جاهزة للمراجعة",540,640,36,COLORS.paper,800);english(c,"out.mp4",540,720,32,COLORS.amber,"center",700);
    for(const b of [{name:"Codex",x:330},{name:"GitHub",x:750}]){rounded(c,b.x-125,900,250,110,18,"rgba(255,255,255,.07)","rgba(170,200,220,.30)",2);english(c,b.name,b.x,955,31,COLORS.paper,"center",700);}
    const files=["qa-report.json","recent_styles.json"];for(let i=0;i<files.length;i++){rounded(c,175,1110+i*100,730,76,14,"rgba(255,255,255,.05)","rgba(170,200,220,.22)",1.5);english(c,files[i],220,1148+i*100,25,COLORS.muted);checkmark(c,830,1148+i*100,t-.8-i*.45);}
    cursor(c,245+ease(t*1.4)*600,1300,.8,.95);
  }
  function render({ctx,width,height,t,scene,sceneIndex=0}) {
    ctx.save();ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();background(ctx,width,height,t,sceneIndex);processRail(ctx,width,sceneIndex);
    const p=ease(t/TRANSITION_SECONDS);ctx.save();ctx.globalAlpha=p;ctx.translate(0,(1-p)*18);
    if(scene.id==="prompt-problem")promptScene(ctx,width,t);
    else if(scene.id==="skill-read")skillScene(ctx,width,t);
    else if(scene.id==="reference-tools")referencesScene(ctx,width,t);
    else if(scene.id==="quality-gates")gatesScene(ctx,width,t);
    else if(scene.id==="consistent-output")deliveryScene(ctx,width,t);
    else throw new Error("Unknown scene: "+scene.id);
    titleBlock(ctx,width,scene);ctx.restore();ctx.restore();
  }
  function getQaGeometry({width,height,scene}) {
    const rects=[
      {id:"process-rail",kind:"element",x:70,y:72,width:940,height:110},
      {id:"scene-title",kind:"text",x:90,y:215,width:900,height:100},
      {id:"scene-caption",kind:"text",x:205,y:1580,width:670,height:120},
      {id:"main-workspace",kind:"element",x:65,y:440,width:950,height:930},
      {id:"single-cursor",kind:"element",x:140,y:760,width:120,height:100}
    ];
    const stageNames=["stage-1","stage-2","stage-3","stage-4","stage-5"];
    for(let i=0;i<5;i++)rects.push({id:stageNames[i],kind:"text",x:100+i*214,y:135,width:120,height:44});
    const extras={
      "prompt-problem":[
        {id:"panel-heading",kind:"text",x:600,y:525,width:350,height:50},
        {id:"prompt-copy",kind:"text",x:150,y:635,width:780,height:125},
        {id:"result-one",kind:"text",x:170,y:880,width:740,height:65},
        {id:"result-two",kind:"text",x:170,y:996,width:740,height:65},
        {id:"result-three",kind:"text",x:170,y:1112,width:740,height:65}
      ],
      "skill-read":[
        {id:"panel-heading",kind:"text",x:600,y:510,width:350,height:50},
        {id:"file-project",kind:"text",x:200,y:600,width:690,height:55},
        {id:"file-agents",kind:"text",x:200,y:680,width:690,height:55},
        {id:"file-skill-dir",kind:"text",x:200,y:760,width:690,height:55},
        {id:"file-path",kind:"text",x:200,y:850,width:690,height:95},
        {id:"skill-rule-one",kind:"text",x:235,y:990,width:610,height:65},
        {id:"skill-rule-two",kind:"text",x:235,y:1058,width:610,height:65},
        {id:"skill-rule-three",kind:"text",x:235,y:1126,width:610,height:65}
      ],
      "reference-tools":[
        {id:"panel-heading",kind:"text",x:620,y:495,width:350,height:50},
        {id:"reference-one-path",kind:"text",x:145,y:585,width:790,height:48},
        {id:"reference-one-label",kind:"text",x:145,y:635,width:790,height:50},
        {id:"reference-two-path",kind:"text",x:145,y:757,width:790,height:48},
        {id:"reference-two-label",kind:"text",x:145,y:807,width:790,height:50},
        {id:"script-one-path",kind:"text",x:145,y:929,width:790,height:48},
        {id:"script-one-label",kind:"text",x:145,y:979,width:790,height:50},
        {id:"script-two-path",kind:"text",x:145,y:1101,width:790,height:48},
        {id:"script-two-label",kind:"text",x:145,y:1151,width:790,height:50}
      ],
      "quality-gates":[
        {id:"panel-heading",kind:"text",x:610,y:515,width:350,height:50},
        {id:"gate-one-title",kind:"text",x:200,y:680,width:650,height:55},
        {id:"gate-one-detail",kind:"text",x:200,y:735,width:650,height:55},
        {id:"gate-two-title",kind:"text",x:200,y:930,width:650,height:55},
        {id:"gate-two-detail",kind:"text",x:200,y:985,width:650,height:55},
        {id:"gate-three-title",kind:"text",x:200,y:1180,width:650,height:55},
        {id:"gate-three-detail",kind:"text",x:200,y:1235,width:650,height:55}
      ],
      "consistent-output":[
        {id:"panel-heading",kind:"text",x:620,y:495,width:350,height:50},
        {id:"delivery-title",kind:"text",x:150,y:600,width:780,height:75},
        {id:"output-name",kind:"text",x:180,y:685,width:720,height:65},
        {id:"codex-label",kind:"text",x:205,y:910,width:250,height:90},
        {id:"github-label",kind:"text",x:625,y:910,width:250,height:90},
        {id:"qa-report",kind:"text",x:175,y:1118,width:730,height:60},
        {id:"style-ledger",kind:"text",x:175,y:1218,width:730,height:60}
      ]
    };
    return rects.concat(extras[scene.id]||[]);
  }
  window.__projectDirector={id:ID,render,getQaGeometry};
})();