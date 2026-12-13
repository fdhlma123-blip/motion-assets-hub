(() => {
  const ID = "agent-neural-forge-v2";
  const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
  const ease = v => { v=clamp(v); return v*v*(3-2*v); };
  const mix = (a,b,t) => a+(b-a)*t;
  const rr = (c,x,y,w,h,r,fill,stroke) => {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
  };
  const txt = (c,s,x,y,size,color,align="center",max=1500,weight=700) => {
    c.save(); c.direction="rtl"; c.textAlign=align; c.textBaseline="middle";
    c.font=weight+" "+size+'px "Noto Sans Arabic","Noto Sans",sans-serif';
    c.fillStyle=color; c.shadowColor="rgba(0,0,0,.18)"; c.shadowBlur=5;
    c.fillText(String(s||""),x,y,max); c.restore();
  };
  const glow = (c,x,y,r,color,alpha=1) => {
    c.save(); c.globalAlpha=alpha;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,"rgba(0,0,0,0)");
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  };
  const line = (c,points,color,width=3,alpha=1) => {
    c.save();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";
    c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
    c.stroke();c.restore();
  };
  const cubic = (a,b,c,d,t) => {
    const u=1-t;
    return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]];
  };
  function backdrop(c,w,h,t,scene){
    const v=scene.visual||{},p=v.palette||["#071321","#102D43","#5CE0D2","#F5C56B"];
    c.clearRect(0,0,w,h);c.fillStyle=p[0];c.fillRect(0,0,w,h);
    const grad=c.createRadialGradient(w*(v.glowX||.5),h*(v.glowY||.52),10,w*.5,h*.5,w*.72);
    grad.addColorStop(0,p[1]);grad.addColorStop(1,p[0]);c.fillStyle=grad;c.fillRect(0,0,w,h);
    const style=v.style||"orbit";
    c.save();
    if(style==="orbit"){
      c.strokeStyle="rgba(125,225,222,.12)";c.lineWidth=2;
      for(let i=0;i<8;i++){c.beginPath();c.ellipse(w*.52,h*.54,w*(.08+i*.055),h*(.09+i*.045),t*.05+i*.12,0,Math.PI*2);c.stroke();}
      for(let i=0;i<100;i++){const a=i*2.399,tau=(i%13)/13;const r=w*(.08+tau*.42);const x=w*.52+Math.cos(a+t*.15)*r,y=h*.54+Math.sin(a+t*.15)*r*.55;c.fillStyle="rgba(118,231,219,"+(.14+(i%4)*.035)+")";c.fillRect(x,y,3,3);}
    }else if(style==="paper"){
      c.strokeStyle="rgba(95,57,30,.13)";c.lineWidth=2;
      for(let i=-8;i<24;i++){const x=i*115+(t*30%115);c.beginPath();c.moveTo(x,0);c.lineTo(x+h*.45,h);c.stroke();}
      for(let i=0;i<55;i++){const x=(i*193)%w,y=(i*311)%h;c.fillStyle="rgba(91,58,33,.12)";c.fillRect(x,y,2,2);}
    }else if(style==="circuit"){
      c.strokeStyle="rgba(126,233,222,.15)";c.lineWidth=2;
      for(let i=0;i<13;i++){const y=190+i*64;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
      for(let i=0;i<18;i++){const x=i*115;c.beginPath();c.moveTo(x,160);c.lineTo(x,h-140);c.stroke();}
      for(let i=0;i<42;i++){const x=(i*211)%w,y=180+(i*97)%(h-360);c.fillStyle="rgba(133,235,220,.34)";c.beginPath();c.arc(x,y,3+(i%3),0,Math.PI*2);c.fill();}
    }else{
      for(let i=0;i<28;i++){const y=190+i*29+(t*25%29);c.fillStyle="rgba(255,255,255,"+(.018+(i%3)*.008)+")";c.fillRect(0,y,w,1);}
      c.strokeStyle="rgba(255,167,111,.16)";c.lineWidth=2;
      for(let i=0;i<12;i++){const x=i*180;c.beginPath();c.moveTo(x,160);c.lineTo(x,h-140);c.stroke();}
    }
    c.restore();
    const edge=c.createLinearGradient(0,0,0,h);edge.addColorStop(0,"rgba(0,0,0,.16)");edge.addColorStop(.25,"rgba(0,0,0,0)");edge.addColorStop(.78,"rgba(0,0,0,0)");edge.addColorStop(1,"rgba(0,0,0,.24)");c.fillStyle=edge;c.fillRect(0,0,w,h);
  }
  function header(c,w,scene){
    const p=scene.visual.palette,ink=scene.visual.ink||"#F5FAFF";
    txt(c,scene.visual.eyebrow||"مختبر الوكلاء الذكية",w*.5,66,20,p[2],"center",w*.8,800);
    txt(c,scene.title,w*.5,137,48,ink,"center",w*.86,800);
    line(c,[[w*.38,190],[w*.62,190]],p[2],3,.8);
    txt(c,scene.callToAction,w*.5,1010,25,scene.visual.subInk||ink,"center",w*.84,600);
  }
  function drawSignal(c,w,h,t,scene){
    const p=scene.visual.palette,cy=h*.55,cx=w*.54,r=158;
    glow(c,cx,cy,420,p[2],.23);
    const labels=[["الطلب",.13,.38],["السياق",.13,.55],["الهدف",.13,.72]];
    labels.forEach((a,i)=>{
      const x=w*a[1],y=h*a[2],q=ease(clamp((t-.06-i*.08)/.38));
      c.save();c.globalAlpha=q;rr(c,x-105,y-34,210,68,18,"rgba(9,26,42,.88)","rgba(118,231,219,.55)");
      txt(c,a[0],x,y,25,"#EAFBFF");c.restore();
      const start=[x+112,y],end=[cx-r*.82,cy+(i-1)*75],ctrl1=[w*.34,y],ctrl2=[w*.38,cy+(i-1)*110];
      c.save();c.strokeStyle="rgba(101,230,220,.46)";c.lineWidth=3;c.beginPath();c.moveTo(...start);c.bezierCurveTo(...ctrl1,...ctrl2,...end);c.stroke();
      const pos=cubic(start,ctrl1,ctrl2,end,(t*1.5+i*.29)%1);glow(c,pos[0],pos[1],34,p[2],.75);c.fillStyle="#E5FFFB";c.beginPath();c.arc(pos[0],pos[1],7,0,Math.PI*2);c.fill();c.restore();
    });
    c.save();c.translate(cx,cy);c.rotate(Math.sin(t*2)*.04);
    for(let i=0;i<3;i++){c.strokeStyle=p[2];c.globalAlpha=.28+i*.12;c.lineWidth=3;c.beginPath();c.ellipse(0,0,r*(1+i*.23),r*(.72+i*.18),i*.45,0,Math.PI*2);c.stroke();}
    c.globalAlpha=1;const core=c.createRadialGradient(-35,-40,12,0,0,r);core.addColorStop(0,"#E8FFFF");core.addColorStop(.22,p[2]);core.addColorStop(1,"#12384C");
    c.fillStyle=core;c.beginPath();c.arc(0,0,r*.66,0,Math.PI*2);c.fill();c.strokeStyle="#C7FFF5";c.lineWidth=4;c.stroke();
    // A neural lattice, not a stock brain icon.
    const nodes=[];for(let i=0;i<19;i++){const a=i*2.399,rrr=r*(.12+(i%5)*.095);nodes.push([Math.cos(a)*rrr,Math.sin(a)*rrr*.8]);}
    c.strokeStyle="rgba(6,35,52,.7)";c.lineWidth=3;
    nodes.forEach((n,i)=>{for(let j=i+1;j<nodes.length;j++){const m=nodes[j];if(Math.hypot(n[0]-m[0],n[1]-m[1])<r*.38){c.beginPath();c.moveTo(...n);c.lineTo(...m);c.stroke();}}});
    nodes.forEach((n,i)=>{c.fillStyle=i%3?"#F2FFFC":"#FFD38B";c.beginPath();c.arc(n[0],n[1],5+(i%3),0,Math.PI*2);c.fill();});
    c.restore();
    const outX=w*.86,outY=cy;const pulse=.7+.3*Math.sin(t*7);
    rr(c,outX-100,outY-48,200,96,25,"rgba(8,38,48,.9)","rgba(255,211,139,.8)");
    txt(c,"خطة عمل",outX,outY,27,"#FFF3D7");
    line(c,[[cx+r*1.15,cy],[outX-110,outY]],p[3],4,pulse);
    for(let i=0;i<3;i++){const a=(t*1.2+i/3)%1,x=mix(cx+r*1.1,outX-115,a);glow(c,x,cy,22,p[3],.8);}
  }
  function drawDecision(c,w,h,t,scene){
    const p=scene.visual.palette,rootX=w*.83,rootY=h*.55;
    glow(c,w*.52,h*.55,460,p[2],.16);
    // Decision root is a rotating diamond; branches are drawn independently.
    c.save();c.translate(rootX,rootY);c.rotate(Math.PI/4+Math.sin(t*1.4)*.08);
    rr(c,-62,-62,124,124,20,p[1],p[2]);c.restore();
    txt(c,"الأمر",rootX,rootY,26,"#FFF8E9");
    const branches=[{y:.31,label:"تنفيذ مباشر",sub:"مخاطرة أعلى",color:"#D96A58",active:false},{y:.55,label:"تحليل الخيارات",sub:"مسار مختار",color:p[2],active:true},{y:.79,label:"طلب توضيح",sub:"معلومات ناقصة",color:"#B78B53",active:false}];
    branches.forEach((b,i)=>{
      const x=w*.22,y=h*b.y,progress=ease(clamp((t-.12-i*.06)/.58));
      const end=[x+210,y],start=[rootX-72,rootY],cp1=[w*.69,rootY+(y-rootY)*.18],cp2=[w*.43,y];
      c.save();c.globalAlpha=b.active?1:.46;c.strokeStyle=b.color;c.lineWidth=b.active?8:4;c.lineCap="round";
      c.beginPath();c.moveTo(...start);c.bezierCurveTo(...cp1,...cp2,...end);c.stroke();
      const point=cubic(start,cp1,cp2,end,(t*1.15+i*.22)%1);
      glow(c,point[0],point[1],b.active?48:24,b.color,.72);
      rr(c,x-8,y-53,400,106,22,b.active?"rgba(13,63,57,.94)":"rgba(49,39,33,.88)",b.color);
      txt(c,b.label,x+190,y-12,27,"#FFF9EC");txt(c,b.sub,x+190,y+25,18,b.color);
      c.restore();
      if(b.active){c.save();c.strokeStyle="#E8FFD8";c.lineWidth=5;c.beginPath();c.arc(x+355,y,18,0,Math.PI*2*progress);c.stroke();c.restore();}
    });
    // Tiny decision criteria orbit around the chosen branch.
    ["الهدف","الوقت","الأمان"].forEach((s,i)=>{const x=w*(.32+i*.13),y=h*.88+Math.sin(t*2+i)*8;rr(c,x-68,y-24,136,48,14,"rgba(255,248,231,.9)","rgba(122,83,48,.35)");txt(c,s,x,y,18,"#65462D");});
  }
  function drawToolIcon(c,type,x,y,color){
    c.save();c.translate(x,y);c.strokeStyle=color;c.fillStyle="rgba(255,255,255,.06)";c.lineWidth=5;
    if(type==="browser"){rr(c,-38,-29,76,58,8,null,color);line(c,[[-38,-10],[38,-10]],color,4);[-23,-10,3].forEach(dx=>{c.beginPath();c.arc(dx,-19,3,0,Math.PI*2);c.fillStyle=color;c.fill();});}
    else if(type==="terminal"){rr(c,-40,-30,80,60,8,null,color);txt(c,">_",0,1,34,color,"center",70,800);}
    else if(type==="files"){c.beginPath();c.moveTo(-40,-20);c.lineTo(-8,-20);c.lineTo(2,-9);c.lineTo(40,-9);c.lineTo(35,28);c.lineTo(-37,28);c.closePath();c.stroke();}
    else{txt(c,"{ API }",0,0,27,color,"center",100,800);}
    c.restore();
  }
  function drawTools(c,w,h,t,scene){
    const p=scene.visual.palette,cx=w*.5,cy=h*.56;
    glow(c,cx,cy,330,p[2],.22);
    const tools=[{x:.22,y:.37,name:"المتصفح",type:"browser",col:p[2]},{x:.78,y:.37,name:"الطرفية",type:"terminal",col:p[3]},{x:.22,y:.76,name:"الملفات",type:"files",col:"#A9A2FF"},{x:.78,y:.76,name:"واجهات API",type:"api",col:"#FFB3A0"}];
    tools.forEach((a,i)=>{
      const x=w*a.x,y=h*a.y,delay=i*.12,q=ease(clamp((t-delay-.06)/.38));
      const start=[cx,cy],end=[x,y],bend=[mix(cx,x,.52),mix(cy,y,.5)+(i%2?80:-80)];
      c.save();c.globalAlpha=.25+.75*q;c.strokeStyle=a.col;c.lineWidth=5;c.setLineDash([12,10]);c.lineDashOffset=-t*95-i*22;
      c.beginPath();c.moveTo(...start);c.quadraticCurveTo(...bend,...end);c.stroke();c.setLineDash([]);
      const pos=[mix(cx,x,(t*1.4+i*.24)%1),mix(cy,y,(t*1.4+i*.24)%1)];
      glow(c,pos[0],pos[1],38,a.col,.7);c.fillStyle="#FFFFFF";c.beginPath();c.arc(pos[0],pos[1],6,0,Math.PI*2);c.fill();
      c.translate(x,y+(1-q)*70);c.rotate((1-q)*(.18-i*.1));rr(c,-140,-72,280,144,24,"rgba(8,25,43,.94)",a.col);
      drawToolIcon(c,a.type,0,-10,a.col);txt(c,a.name,0,48,22,"#F4FAFF");
      c.restore();
    });
    c.save();c.translate(cx,cy);const r=130+Math.sin(t*3)*8;
    c.strokeStyle=p[2];c.lineWidth=8;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
    c.fillStyle="#101C34";c.beginPath();c.arc(0,0,r*.83,0,Math.PI*2);c.fill();
    for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.22;c.fillStyle=i%2?p[3]:p[2];c.beginPath();c.arc(Math.cos(a)*r*.65,Math.sin(a)*r*.65,7,0,Math.PI*2);c.fill();}
    txt(c,"AGENT",0,-8,36,"#FFFFFF","center",220,900);txt(c,"تنسيق الأدوات",0,36,18,p[2]);c.restore();
  }
  function drawVerify(c,w,h,t,scene){
    const p=scene.visual.palette,progress=ease(clamp((t-.08)/.78));
    glow(c,w*.75,h*.55,400,p[2],.16);
    const x=w*.12,y=h*.31,tw=w*.43,th=h*.47;
    rr(c,x,y,tw,th,24,"rgba(5,15,27,.94)","rgba(105,224,210,.55)");
    rr(c,x+18,y+18,tw-36,48,12,"rgba(31,50,63,.95)",null);
    txt(c,"TEST RUN  /  AGENT",x+tw*.5,y+42,18,p[2],"center",tw*.8,800);
    const rows=["فهم الطلب","اختيار الأداة","تنفيذ الإجراء","فحص النتيجة"];
    rows.forEach((label,i)=>{
      const yy=y+115+i*78,done=progress>i/4,active=progress>i/4&&progress<(i+1)/4;
      c.save();c.globalAlpha=.45+.55*clamp(progress*4-i);
      txt(c,label,x+tw*.15,yy,21,"#F2F7FA","left",tw*.6,600);
      rr(c,x+tw*.78,yy-17,30,30,15,done?"#4ED4A7":"rgba(255,255,255,.08)",done?"#4ED4A7":"rgba(255,255,255,.22)");
      if(done){line(c,[[x+tw*.78+7,yy],[x+tw*.78+13,yy+7],[x+tw*.78+24,yy-8]],"#062A28",4);}
      c.restore();
      if(active){c.fillStyle=p[2];c.fillRect(x+tw*.1,yy+27,tw*.72*clamp((progress-i/4)*4),4);}
    });
    const cx=w*.73,cy=h*.56,r=190;
    c.save();c.lineWidth=28;c.strokeStyle="rgba(255,255,255,.10)";c.beginPath();c.arc(cx,cy,r,-Math.PI*.78,Math.PI*.78);c.stroke();
    c.strokeStyle=p[2];c.lineCap="round";c.beginPath();c.arc(cx,cy,r,-Math.PI*.78,-Math.PI*.78+Math.PI*1.56*progress);c.stroke();
    c.lineCap="butt";c.strokeStyle=p[3];c.lineWidth=3;c.beginPath();c.arc(cx,cy,r+27,-Math.PI*.78,-Math.PI*.78+Math.PI*1.56*progress);c.stroke();
    txt(c,Math.round(progress*100)+"%",cx,cy-12,68,"#FFFFFF","center",250,900);
    txt(c,"موثوقية النتيجة",cx,cy+54,20,p[2]);c.restore();
    if(progress>.82){
      const q=ease((progress-.82)/.18);c.save();c.globalAlpha=q;c.translate(cx,cy+r+65);
      c.strokeStyle="#8DFFD5";c.lineWidth=8;c.beginPath();c.arc(0,0,28,0,Math.PI*2);c.stroke();
      line(c,[[-13,0],[-3,10],[17,-13]],"#8DFFD5",8);c.restore();
    }
    const scanX=mix(x,x+tw,(t*1.3)%1);c.fillStyle="rgba(115,238,218,.18)";c.fillRect(scanX,y+60,3,th-80);
  }
  function renderPortrait(c,w,h,t,scene){
    const p=scene.visual.palette,col=p[2],cx=w*.5,comp=scene.visual.composition;
    backdrop(c,w,h,t,scene);
    txt(c,scene.visual.eyebrow||"رحلة الوكيل الذكي",cx,h*.055,23,col,"center",w*.86,800);
    txt(c,scene.title,cx,h*.125,43,scene.visual.ink||"#fff","center",w*.86,800);
    line(c,[[w*.34,h*.19],[w*.66,h*.19]],col,4);
    if(comp==="signal-neural"){
      ["الهدف","السياق","القيود"].forEach((v,i)=>{const y=h*(.26+i*.075);rr(c,w*.32,y-25,w*.36,50,16,"rgba(7,35,48,.94)",col);txt(c,v,cx,y,22,"#E9FFFB");line(c,[[cx,y+26],[cx,h*.49-95]],col,3);});
      const cy=h*.53,r=w*.19;glow(c,cx,cy,r*2.2,col,.22);c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fillStyle="#123F4A";c.fill();c.strokeStyle=col;c.lineWidth=5;c.stroke();
      for(let i=0;i<19;i++){const a=i*2.399,rrr=r*(.12+(i%5)*.15),x=cx+Math.cos(a)*rrr,y=cy+Math.sin(a)*rrr;c.fillStyle=i%3?"#D8FFF6":p[3];c.beginPath();c.arc(x,y,5+(i%3),0,Math.PI*2);c.fill();}
      txt(c,"مهمة قابلة للتنفيذ",cx,h*.70,25,scene.visual.subInk||col);
    }else if(comp==="decision-tree"){
      rr(c,w*.39,h*.235,w*.22,72,18,p[1],col);txt(c,"الأمر",cx,h*.27,25,scene.visual.ink);
      const rows=[["تنفيذ مباشر","مخاطرة أعلى"],["تحليل الخيارات","المسار المختار"],["طلب توضيح","معلومات ناقصة"]];
      rows.forEach((a,i)=>{const y=h*(.40+i*.13),active=i===1;line(c,[[cx,h*.31],[cx,y-42]],active?col:"#A98762",active?6:3);rr(c,w*.17,y-39,w*.66,78,18,active?"rgba(35,81,67,.96)":"rgba(58,42,30,.92)",active?col:"#92704F");txt(c,a[0],cx,y-8,23,"#FFF7E8");txt(c,a[1],cx,y+20,17,active?col:"#D4B18A");});
    }else if(comp==="tool-orchestra"){
      const cy=h*.43,r=w*.15;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fillStyle="#102A3C";c.fill();c.strokeStyle=col;c.lineWidth=7;c.stroke();txt(c,"AGENT",cx,cy-8,28,"#fff");txt(c,"تنسيق الأدوات",cx,cy+24,17,col);
      const items=[["المتصفح",w*.27,h*.66],["الطرفية",w*.73,h*.66],["الملفات",w*.27,h*.78],["واجهات API",w*.73,h*.78]];
      items.forEach((a,i)=>{line(c,[[cx,cy+r*.75],[a[1],a[2]-30]],col,3);rr(c,a[1]-w*.19,a[2]-31,w*.38,62,15,"rgba(6,27,43,.96)",i%2?p[3]:col);txt(c,a[0],a[1],a[2],21,"#F0FFFD");});
    }else{
      const x=w*.12,y=h*.27,pw=w*.76,ph=h*.35;rr(c,x,y,pw,ph,20,"rgba(5,15,27,.94)","rgba(105,224,210,.6)");
      ["فهم الطلب","اختيار الأداة","تنفيذ الإجراء","فحص النتيجة"].forEach((v,i)=>{const yy=y+ph*(.17+i*.21),done=t>(i+1)/4;txt(c,v,x+pw*.48,yy,21,"#F2F7FA");c.beginPath();c.arc(x+pw*.86,yy,12,0,Math.PI*2);c.fillStyle=done?col:"#40515C";c.fill();if(done)txt(c,"✓",x+pw*.86,yy,16,"#062A28");});
      const cy=h*.73,r=w*.12;c.beginPath();c.arc(cx,cy,r,-Math.PI*.5,-Math.PI*.5+Math.PI*2*ease(t));c.strokeStyle=col;c.lineWidth=16;c.stroke();txt(c,Math.round(ease(t)*100)+"%",cx,cy,36,"#fff");
    }
    txt(c,scene.callToAction,cx,h*.845,24,scene.visual.subInk||col,"center",w*.86,700);
    const words=String(scene.narration||"").split(/\\s+/),lines=[];let row="";c.font='22px "Noto Sans Arabic",sans-serif';
    for(const word of words){const next=row?row+" "+word:word;if(c.measureText(next).width>w*.78&&row){lines.push(row);row=word;}else row=next;}if(row)lines.push(row);
    const shown=lines.slice(0,3),lh=31,cy=h*.925;rr(c,w*.07,cy-shown.length*lh/2-15,w*.86,shown.length*lh+30,16,"rgba(2,9,17,.88)","rgba(255,255,255,.14)");
    shown.forEach((v,i)=>txt(c,v,cx,cy-(shown.length-1)*lh/2+i*lh,21,"#F7FAFC","center",w*.80,600));
  }
  function render({ctx,width,height,t,scene,frame,sceneIndex}){
    if(height>width){renderPortrait(ctx,width,height,t,scene);return;}
    const v=scene.visual||{};backdrop(ctx,width,height,t,scene);header(ctx,width,scene);
    if(v.composition==="signal-neural")drawSignal(ctx,width,height,t,scene);
    else if(v.composition==="decision-tree")drawDecision(ctx,width,height,t,scene);
    else if(v.composition==="tool-orchestra")drawTools(ctx,width,height,t,scene);
    else if(v.composition==="verification-console")drawVerify(ctx,width,height,t,scene);
    const words=String(scene.narration||"").split(/\\s+/),lines=[];let row="";ctx.font='22px "Noto Sans Arabic",sans-serif';
    for(const word of words){const next=row?row+" "+word:word;if(ctx.measureText(next).width>width*.76&&row){lines.push(row);row=word;}else row=next;}if(row)lines.push(row);
    const shown=lines.slice(0,2),lh=30,cy=height*.925;rr(ctx,width*.09,cy-shown.length*lh/2-14,width*.82,shown.length*lh+28,16,"rgba(2,9,17,.86)","rgba(255,255,255,.14)");
    shown.forEach((v,i)=>txt(ctx,v,width*.5,cy-(shown.length-1)*lh/2+i*lh,20,"#F7FAFC","center",width*.78,600));
    const q=clamp(t/.18),alpha=1-ease(q);
    if(alpha>.001){ctx.save();ctx.globalAlpha=alpha*.28;ctx.strokeStyle=v.palette[2];ctx.lineWidth=8;ctx.beginPath();ctx.arc(width*.5,height*.55,80+q*560,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  window.__projectDirector={id:ID,render};
})();