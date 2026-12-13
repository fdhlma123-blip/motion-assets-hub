(() => {
  const ID = "agent-neural-forge-v3";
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
    txt(c,scene.callToAction,w*.5,885,25,scene.visual.subInk||ink,"center",w*.84,600);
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
    const p=scene.visual.palette,portrait=h>w,cx=w*.5,rootY=h*(portrait?.265:.55),active=1,pulse=.72+.28*Math.sin(t*10);
    const branches=[{y:portrait?.405:.29,label:"تنفيذ مباشر",sub:"مخاطرة أعلى",color:"#D96A58"},{y:portrait?.555:.51,label:"تحليل الخيارات",sub:"المسار المختار",color:p[2]},{y:portrait?.705:.72,label:"طلب توضيح",sub:"معلومات ناقصة",color:"#B78B53"}];
    glow(c,cx,rootY,portrait?180:460,p[2],.14);
    if(portrait){
      rr(c,w*.36,rootY-34,w*.28,68,18,p[1],p[2]);txt(c,"الأمر",cx,rootY,25,"#FFF8E9");
      branches.forEach(b=>{const top=h*b.y-48;c.save();c.globalAlpha=b===branches[active]?1:.28;c.strokeStyle=b.color;c.lineWidth=b===branches[active]?6:3;c.beginPath();c.moveTo(cx,rootY+35);c.bezierCurveTo(cx,rootY+65,cx,top-28,cx,top-3);c.stroke();c.restore();});
      branches.forEach((b,i)=>{const y=h*b.y,top=y-48,isActive=i===active;rr(c,w*.13,top,w*.74,96,20,isActive?"rgba(24,78,65,.98)":"rgba(54,40,29,.90)",b.color);if(isActive){glow(c,cx,y,105,b.color,.24*pulse);c.save();c.strokeStyle="#FFF1B8";c.lineWidth=4;c.globalAlpha=.6+.4*pulse;c.strokeRect(w*.13+3,top+3,w*.74-6,90);c.restore();}txt(c,b.label,cx,y-8,25,"#FFF8E9");txt(c,b.sub,cx,y+24,19,isActive?"#D9FFE9":"#B9A68D");});
    }else{
      const rootX=w*.83;rr(c,rootX-58,rootY-58,116,116,20,p[1],p[2]);txt(c,"الأمر",rootX,rootY,25,"#FFF8E9");
      branches.forEach(b=>{const x=w*.22,y=h*b.y,right=x+392;c.save();c.globalAlpha=b===branches[active]?1:.25;c.strokeStyle=b.color;c.lineWidth=b===branches[active]?8:4;c.lineCap="round";c.beginPath();c.moveTo(rootX-58,rootY);c.bezierCurveTo(rootX-150,rootY+(y-rootY)*.18,right+90,y,right,y);c.stroke();c.restore();});
      branches.forEach((b,i)=>{const x=w*.22,y=h*b.y,left=x-8,top=y-53,isActive=i===active;rr(c,left,top,400,106,22,isActive?"rgba(13,63,57,.97)":"rgba(49,39,33,.78)",b.color);if(isActive){glow(c,x+190,y,170,b.color,.20*pulse);c.save();c.strokeStyle="#FFF1B8";c.lineWidth=4;c.globalAlpha=.55+.45*pulse;c.strokeRect(left+3,top+3,394,100);c.restore();}txt(c,b.label,x+190,y-12,27,"#FFF9EC");txt(c,b.sub,x+190,y+25,18,isActive?"#D9FFE9":"#B9A68D");});
    }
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
    const p=scene.visual.palette,portrait=h>w,cx=w*.5,cy=h*(portrait?.39:.56),active=Math.min(3,Math.floor(clamp(t)*4)),pulse=.7+.3*Math.sin(t*13);
    const nodes=portrait?[{x:.5,y:.51,name:"المتصفح",type:"browser",col:p[2]},{x:.5,y:.62,name:"الطرفية",type:"terminal",col:p[3]},{x:.5,y:.73,name:"الملفات",type:"files",col:"#A9A2FF"},{x:.5,y:.84,name:"واجهات API",type:"api",col:"#FFB3A0"}]:[{x:.22,y:.37,name:"المتصفح",type:"browser",col:p[2]},{x:.78,y:.37,name:"الطرفية",type:"terminal",col:p[3]},{x:.22,y:.76,name:"الملفات",type:"files",col:"#A9A2FF"},{x:.78,y:.76,name:"واجهات API",type:"api",col:"#FFB3A0"}];
    const hubR=portrait?66:130,cardW=portrait?w*.70:280,cardH=portrait?112:144;glow(c,cx,cy,portrait?170:330,p[2],.20);
    nodes.forEach((a,i)=>{const x=w*a.x,y=h*a.y,delay=i*.23,q=ease(clamp((t-delay-.02)/.20)),isActive=i===active,dx=x-cx,dy=y-cy,len=Math.max(1,Math.hypot(dx,dy)),edgeT=1-Math.min((cardW*.5+18)/Math.max(1,Math.abs(dx)),(cardH*.5+18)/Math.max(1,Math.abs(dy))),end=[cx+dx*edgeT,cy+dy*edgeT],start=[cx+dx/len*hubR,cy+dy/len*hubR];
      c.save();c.globalAlpha=.18+.82*q;c.strokeStyle=a.col;c.lineWidth=isActive?6:3;c.setLineDash([10,9]);c.lineDashOffset=-t*100-i*18;c.beginPath();c.moveTo(...start);c.lineTo(...end);c.stroke();c.setLineDash([]);
      const packet=(t*1.2+i*.31)%1,px=mix(start[0],end[0],packet),py=mix(start[1],end[1],packet);if(q>.05){glow(c,px,py,24,a.col,.65);c.fillStyle="#fff";c.beginPath();c.arc(px,py,5,0,Math.PI*2);c.fill();}
      const left=x-cardW/2,top=y-cardH/2;rr(c,left,top,cardW,cardH,portrait?18:24,"rgba(8,25,43,.97)",a.col);if(isActive&&q>.8){glow(c,x,y,portrait?90:145,a.col,.25*pulse);c.strokeStyle="#FFFFFF";c.lineWidth=4;c.globalAlpha=.55+.45*pulse;c.strokeRect(left+3,top+3,cardW-6,cardH-6);}
      drawToolIcon(c,a.type,x,y-(portrait?22:10),a.col);txt(c,a.name,x,y+(portrait?42:48),portrait?26:22,"#F4FAFF");if(isActive&&q>.8){c.fillStyle=a.col;c.beginPath();c.arc(x+cardW*.38,y-cardH*.32,7,0,Math.PI*2);c.fill();}c.restore();
    });
    c.save();c.translate(cx,cy);const r=hubR+Math.sin(t*4)*5;c.strokeStyle=p[2];c.lineWidth=portrait?5:8;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();c.fillStyle="#101C34";c.beginPath();c.arc(0,0,r*.82,0,Math.PI*2);c.fill();txt(c,"AGENT",0,-6,portrait?24:36,"#FFFFFF","center",portrait?120:220,900);txt(c,"تنسيق الأدوات",0,portrait?22:36,portrait?14:18,p[2]);c.restore();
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
  function drawTimedCaption(c,w,h,t,scene,portrait){
    const item=(scene.captions||[]).find(x=>t>=x.start&&t<x.end);if(!item)return;
    const fs=portrait?32:28,y=h*.94,boxW=w*(portrait?.88:.84),lines=[];c.save();c.font=`700 ${fs}px "Noto Sans Arabic",sans-serif`;let row="";
    for(const word of item.text.split(/\s+/)){const next=row?row+" "+word:word;if(c.measureText(next).width>boxW*.88&&row){lines.push(row);row=word;}else row=next;}if(row)lines.push(row);
    const lh=fs*1.35,bh=lines.length*lh+26;rr(c,(w-boxW)/2,y-bh/2,boxW,bh,18,"rgba(2,9,17,.92)","rgba(255,255,255,.22)");
    lines.forEach((v,i)=>txt(c,v,w*.5,y-(lines.length-1)*lh/2+i*lh,fs,"#FFFFFF","center",boxW*.9,700));c.restore();
  }
  function drawHook(c,w,h,t,scene,portrait){
    const p=scene.visual.palette,cx=w*.5,slide=ease(clamp(t/.19)),stop=ease(clamp((t-.10)/.08)),question=ease(clamp((t-.14)/.07)),intro=1-ease(clamp((t-.24)/.13));backdrop(c,w,h,t,scene);if(t>.27)drawSignal(c,w,h,clamp((t-.27)/.73),scene);if(intro<.999)c.save();if(intro<.999)c.globalAlpha=intro;
    if(portrait){const bw=w*.78,bh=150,bx=(w-bw)/2,by=h*.28+(1-slide)*100;rr(c,bx,by,bw,bh,26,"rgba(7,34,48,.97)",p[2]);txt(c,"أمر جديد",cx,by-28,26,p[2]);txt(c,"أنجز المهمة الآن",cx,by+84,31,"#F4FFFC");
      if(stop>.01){const sy=h*.48;c.save();c.globalAlpha=stop;glow(c,cx,sy,120,"#FF625E",.35);c.strokeStyle="#FF625E";c.lineWidth=12;c.beginPath();c.arc(cx,sy,54,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(cx-27,sy+27);c.lineTo(cx+27,sy-27);c.stroke();c.restore();}
      if(question>.01){c.save();c.globalAlpha=question;txt(c,"هل ينفذ",cx,h*.63,58,"#FFFFFF","center",w*.9,900);txt(c,"أم يفكر أولاً؟",cx,h*.70,58,"#FFD38B","center",w*.92,900);c.restore();}
    }else{const bw=w*.38,bh=150,bx=w*.10+(1-slide)*-220,by=h*.39;rr(c,bx,by,bw,bh,25,"rgba(7,34,48,.97)",p[2]);txt(c,"أمر جديد",bx+bw*.5,by-28,25,p[2]);txt(c,"أنجز المهمة الآن",bx+bw*.5,by+84,32,"#F4FFFC");
      if(stop>.01){const sx=w*.61,sy=h*.46;c.save();c.globalAlpha=stop;glow(c,sx,sy,115,"#FF625E",.35);c.strokeStyle="#FF625E";c.lineWidth=12;c.beginPath();c.arc(sx,sy,52,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(sx-26,sy+26);c.lineTo(sx+26,sy-26);c.stroke();c.restore();}
      if(question>.01){c.save();c.globalAlpha=question;txt(c,"هل ينفذ أم",w*.62,h*.68,56,"#FFFFFF","center",w*.7,900);txt(c,"يفكر أولاً؟",w*.62,h*.76,56,"#FFD38B","center",w*.7,900);c.restore();}
    }if(intro<.999)c.restore();drawTimedCaption(c,w,h,t,scene,portrait);
  }
  function drawSocialCta(c,w,h,t,scene,portrait){
    const p=scene.visual.palette,cx=w*.5,pulse=.88+.12*Math.sin(t*16);backdrop(c,w,h,t,scene);glow(c,cx,h*.48,portrait?300:540,p[2],.22);
    if(portrait){txt(c,"خلّنا نسمع رأيك",cx,h*.28,30,p[2],"center",w*.86,800);txt(c,"برأيك:",cx,h*.42,48,"#FFFFFF","center",w*.9,800);txt(c,"ما أهم مرحلة",cx,h*.50,54,"#FFD38B","center",w*.92,900);txt(c,"في عمل الوكيل الذكي؟",cx,h*.58,42,"#FFFFFF","center",w*.94,800);rr(c,w*.14,h*.70,w*.72,104,24,"rgba(10,52,48,.96)",p[2]);txt(c,"اكتب تعليقك • تابعنا",cx,h*.73,30,"#E9FFF8","center",w*.68,800);
    }else{txt(c,"خلّنا نسمع رأيك",cx,h*.30,30,p[2],"center",w*.8,800);txt(c,"برأيك: ما أهم مرحلة",cx,h*.47,54,"#FFFFFF","center",w*.86,900);txt(c,"في عمل الوكيل الذكي؟",cx,h*.56,54,"#FFD38B","center",w*.86,900);rr(c,w*.29,h*.68,w*.42,82,22,"rgba(10,52,48,.96)",p[2]);txt(c,"اكتب تعليقك • تابعنا",cx,h*.72,28,"#E9FFF8","center",w*.4,800);}
    c.save();c.globalAlpha=pulse;c.strokeStyle=p[2];c.lineWidth=4;c.beginPath();c.arc(cx,h*(portrait?.85:.83),portrait?16:19,0,Math.PI*2);c.stroke();c.restore();drawTimedCaption(c,w,h,t,scene,portrait);
  }
  function renderPortrait(c,w,h,t,scene){
    const v=scene.visual||{},comp=v.composition;
    if(comp==="hook-stop-question"){drawHook(c,w,h,t,scene,true);return;}if(comp==="social-cta"){drawSocialCta(c,w,h,t,scene,true);return;}
    backdrop(c,w,h,t,scene);txt(c,v.eyebrow||"رحلة الوكيل الذكي",w*.5,h*.055,23,v.palette[2],"center",w*.86,800);txt(c,scene.title,w*.5,h*.125,43,v.ink||"#fff","center",w*.86,800);line(c,[[w*.34,h*.19],[w*.66,h*.19]],v.palette[2],4);
    if(comp==="signal-neural")drawSignal(c,w,h,t,scene);else if(comp==="decision-tree")drawDecision(c,w,h,t,scene);else if(comp==="tool-orchestra")drawTools(c,w,h,t,scene);else if(comp==="verification-console")drawVerify(c,w,h,t,scene);
    if(comp!=="tool-orchestra")txt(c,scene.callToAction,w*.5,h*.835,24,v.subInk||v.palette[2],"center",w*.86,700);drawTimedCaption(c,w,h,t,scene,true);
  }
  function render({ctx,width,height,t,scene,frame,sceneIndex}){
    const v=scene.visual||{},portrait=height>width,comp=v.composition;if(portrait){renderPortrait(ctx,width,height,t,scene);return;}
    if(comp==="hook-stop-question"){drawHook(ctx,width,height,t,scene,false);return;}if(comp==="social-cta"){drawSocialCta(ctx,width,height,t,scene,false);return;}
    backdrop(ctx,width,height,t,scene);header(ctx,width,scene);
    if(comp==="signal-neural")drawSignal(ctx,width,height,t,scene);else if(comp==="decision-tree")drawDecision(ctx,width,height,t,scene);else if(comp==="tool-orchestra")drawTools(ctx,width,height,t,scene);else if(comp==="verification-console")drawVerify(ctx,width,height,t,scene);
    drawTimedCaption(ctx,width,height,t,scene,false);const q=clamp(t/.18),alpha=1-ease(q);if(alpha>.001){ctx.save();ctx.globalAlpha=alpha*.28;ctx.strokeStyle=v.palette[2];ctx.lineWidth=8;ctx.beginPath();ctx.arc(width*.5,height*.55,80+q*560,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  window.__projectDirector={id:ID,render};
})();