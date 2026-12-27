// SCREEN_LANGUAGE_ARABIC_ENGLISH_TOOLS_ONLY
(() => {
  const ID="phone-speed-signal-lab-v1";
  const C={bg:"#0E1520",blue:"#388BFF",gold:"#F5B74F",titanium:"#6E7785",white:"#F8FAFC",muted:"#94A3B8"};
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const lerp=(a,b,p)=>a+(b-a)*p;
  const Easing={cubic(t,p1=.22,p2=.36){const x=clamp(t),q=1-x;return 3*q*q*x*p1+3*q*x*x*p2+x*x*x;}};
  function spring(t,frequency=10,damping=6){const x=Math.max(0,t),raw=1-Math.exp(-damping*x)*Math.cos(frequency*x),end=1-Math.exp(-damping)*Math.cos(frequency);return clamp(raw/Math.max(.001,end),0,1.12);}
  function rounded(c,x,y,w,h,r,fill,stroke,lw=2){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();}}
  function line(c,x1,y1,x2,y2,color,width=4,alpha=1){c.save();c.globalAlpha*=alpha;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.stroke();c.restore();}
  function circle(c,x,y,r,fill,stroke,width=3){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}}
  function colorMix(a,b,p){const aa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),bb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));return "rgb("+aa.map((v,i)=>Math.round(lerp(v,bb[i],p))).join(",")+")";}
  function background(c,w,h,t,frame,sceneIndex){
    c.fillStyle=C.bg;c.fillRect(0,0,w,h);
    const dx=Math.sin(t*.32+sceneIndex)*26,dy=Math.cos(t*.24+sceneIndex*.7)*20;
    const glow=c.createRadialGradient(w*(.48+.04*Math.sin(t*.22)),h*.49,8,w*.5,h*.48,h*.62);
    glow.addColorStop(0,"rgba(56,139,255,.17)");glow.addColorStop(.42,"rgba(56,139,255,.055)");glow.addColorStop(1,"rgba(14,21,32,0)");
    c.fillStyle=glow;c.fillRect(0,0,w,h);
    c.save();c.globalAlpha=.085;c.lineWidth=1;
    for(let x=-w;x<w*2;x+=92){c.beginPath();c.moveTo(x+dx,0);c.lineTo(x-dx*.4,h);c.strokeStyle="#7894B7";c.stroke();}
    for(let y=-h;y<h*2;y+=92){c.beginPath();c.moveTo(0,y+dy);c.lineTo(w,y-dy*.35);c.strokeStyle="#7894B7";c.stroke();}
    c.restore();
    // Fine deterministic grain at 3.5% opacity, animated by frame to soften dark gradients.
    let seed=(frame*1664525+1013904223)>>>0;
    const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
    c.save();c.globalAlpha=.035;
    for(let i=0;i<1150;i++){const x=random()*w,y=random()*h,s=random()>.88?2:1;c.fillStyle=random()>.5?"#FFFFFF":"#7EA7D9";c.fillRect(x,y,s,s);}
    c.restore();
    for(let i=0;i<34;i++){const x=(i*173.3+t*(8+(i%4)*3)+dx*1.2)%w,y=(i*271.7+Math.sin(t*.35+i)*22+dy)%h;circle(c,x,y,1.4+(i%3)*.45,"rgba(148,163,184,.22)");}
  }
  function progress(c,w,sceneIndex,t,duration){
    const x=w*.1,width=w*.8,y=226;
    rounded(c,x,y,width,7,4,"rgba(110,119,133,.28)");
    const p=clamp((sceneIndex+clamp(t/Math.max(.1,duration)))/5),fill=width*p,pulse=.82+.18*Math.sin(t*2.6);
    rounded(c,x+width-fill,y,fill,7,4,"rgba(56,139,255,"+pulse+")");
    for(let i=0;i<5;i++)circle(c,x+width-(i+.5)*width/5,y+3.5,3.5,i<=sceneIndex?C.gold:C.titanium);
  }
  function drawTitle(c,text,w,y,size=68){
    c.save();c.direction="rtl";c.textAlign="center";c.textBaseline="middle";c.letterSpacing="0px";
    c.fillStyle=C.white;c.shadowColor="rgba(56,139,255,.22)";c.shadowBlur=18;
    let fitted=size;c.font='700 '+fitted+'px "IBM Plex Sans Arabic", sans-serif';
    const maxWidth=w*.80;
    while(c.measureText(text).width>maxWidth&&fitted>48){fitted-=2;c.font='700 '+fitted+'px "IBM Plex Sans Arabic", sans-serif';}
    const lineHeight=fitted*1.45;
    c.fillText(text,w/2,y,maxWidth);
    c.restore();
    return {lineHeight,fitted};
  }
  function speedometer(c,t){
    const cx=540,cy=1060,r=244,pulse=1+.035*Math.sin(t*4.8);
    c.save();c.translate(cx,cy);c.scale(pulse,pulse);
    c.shadowColor="rgba(56,139,255,.42)";c.shadowBlur=34;c.lineWidth=28;c.lineCap="round";
    c.beginPath();c.arc(0,0,r,Math.PI*.78,Math.PI*2.22);c.strokeStyle="rgba(110,119,133,.30)";c.stroke();
    const p=clamp(t/1.85);c.beginPath();c.arc(0,0,r,Math.PI*.78,Math.PI*.78+Math.PI*1.44*Easing.cubic(p));c.strokeStyle=C.blue;c.stroke();
    c.shadowBlur=0;
    for(let i=0;i<=10;i++){const a=Math.PI*.78+i*(Math.PI*1.44/10),ri=r-27,ro=r-5;line(c,Math.cos(a)*ri,Math.sin(a)*ri,Math.cos(a)*ro,Math.sin(a)*ro,C.white,5,.55);}
    const needle=spring(t*1.1,11,5.8),angle=Math.PI*.78+Math.PI*1.44*clamp(needle*.82);
    line(c,0,0,Math.cos(angle)*(r-48),Math.sin(angle)*(r-48),C.gold,12);circle(c,0,0,22,C.gold);circle(c,0,0,9,C.bg);c.restore();
  }
  function storageMeter(c,t){
    const cx=540,cy=1040,bw=790,bh=142,x=cx-bw/2,y=cy-bh/2,p=Easing.cubic(clamp(t/2.35)),ratio=lerp(.94,.68,p);
    rounded(c,x,y,bw,bh,34,"rgba(110,119,133,.14)",C.titanium,5);
    const inset=13,innerW=bw-inset*2,fillW=innerW*ratio,grad=c.createLinearGradient(x+bw,y,x,y);
    grad.addColorStop(0,colorMix(C.gold,C.blue,p));grad.addColorStop(1,C.blue);
    rounded(c,x+inset+innerW-fillW,y+inset,fillW,bh-inset*2,23,grad);
    for(let i=0;i<18;i++){const q=(i/18+t*.28)%1,px=x+bw*.5+Math.sin(q*9+i)*bw*.43,py=y-55-Math.abs(Math.sin(q*Math.PI))*110;c.globalAlpha=(1-q)*.48;circle(c,px,py,2+(i%3),C.gold);c.globalAlpha=1;}
    const edge=x+inset+innerW-fillW;line(c,edge,y-18,edge,y+bh+18,C.white,4,.55);
    // A soft scanning beacon keeps the storage interface alive after the capacity change completes.
    const scanX=x+inset+((t*165)%(innerW-30));
    c.save();
    c.globalAlpha=.62;
    line(c,scanX,y+inset+8,scanX,y+bh-inset-8,C.white,8,.38);
    circle(c,scanX,y+bh/2,22,"rgba(56,139,255,.16)",C.blue,3);
    c.restore();
  }
  function appCard(c,y,index,t){
    const yy=y+Math.sin(t*1.7+index*1.2)*9;
    const x=150,w=780,h=158,top=yy-h/2,off=Easing.cubic(clamp((t-index*.62)/.62)),isOn=1-off;
    rounded(c,x,top,w,h,28,"rgba(22,35,53,.86)","rgba(110,119,133,.72)",3);
    c.save();c.translate(x+115,yy);
    if(index===0){circle(c,0,0,34,null,C.blue,7);line(c,-18,0,18,0,C.blue,7);line(c,0,-18,0,18,C.blue,7);}
    else if(index===1){rounded(c,-33,-33,66,66,17,"rgba(245,183,79,.15)",C.gold,5);line(c,-19,10,0,-13,C.gold,6);line(c,0,-13,20,10,C.gold,6);}
    else{circle(c,0,0,34,"rgba(56,139,255,.18)",C.blue,5);circle(c,0,0,13,C.blue);}
    c.restore();
    const tx=x+w-210,ty=yy-34,tw=122,th=68;rounded(c,tx,ty,tw,th,34,isOn>.5?C.blue:C.titanium);
    circle(c,lerp(tx+34,tx+tw-34,isOn),ty+th/2,25,C.white);
    c.globalAlpha=.22+.18*Math.sin(t*3+index);circle(c,x+w/2,yy,18,C.blue);c.globalAlpha=1;
  }
  function appSwitchboard(c,t){appCard(c,820,0,t);appCard(c,1050,1,t);appCard(c,1280,2,t);}
  function updateVisual(c,t){
    const cx=540,cy=990,r=180,spin=t*1.25;c.save();c.translate(cx,cy);c.rotate(spin);c.lineWidth=30;c.lineCap="round";
    c.beginPath();c.arc(0,0,r,-Math.PI*.78,Math.PI*.72);c.strokeStyle="rgba(110,119,133,.32)";c.stroke();
    c.beginPath();c.arc(0,0,r,-Math.PI*.78,-Math.PI*.78+Math.PI*1.5*Easing.cubic(clamp(t/2.2)));c.strokeStyle=C.blue;c.stroke();
    const a=-Math.PI*.78+Math.PI*1.5*Easing.cubic(clamp(t/2.2));line(c,Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*r+35,Math.sin(a)*r+5,C.gold,10);c.restore();
    const bx=170,by=1320,bw=740,bh=28,p=Easing.cubic(clamp(t/2.6));rounded(c,bx,by,bw,bh,14,"rgba(110,119,133,.32)");rounded(c,bx+bw-bw*p,by,bw*p,bh,14,C.blue);
    const check=spring((t-2.4)*1.3,10,6);
    if(t>2.25){c.save();c.shadowColor=C.blue;c.shadowBlur=30*clamp(check);c.globalAlpha=clamp(check);circle(c,540,990,78,"rgba(56,139,255,.16)",C.gold,7);line(c,500,992,530,1023,C.white,15);line(c,530,1023,585,955,C.white,15);c.restore();}
  }
  function outro(c,t){
    const cx=540,cy=1050,w=840,h=480,pulse=1+.012*Math.sin(t*3.1);
    c.save();c.translate(cx,cy);c.scale(pulse,pulse);c.shadowColor="rgba(56,139,255,.22)";c.shadowBlur=46;
    rounded(c,-w/2,-h/2,w,h,46,"rgba(25,42,62,.66)","rgba(110,119,133,.92)",4);c.shadowBlur=0;
    rounded(c,-w/2+13,-h/2+13,w-26,h-26,36,"rgba(14,21,32,.28)","rgba(248,250,252,.16)",2);
    const phase=(t%3.2)/3.2,sx=lerp(w/2+150,-w/2-150,phase),sheen=c.createLinearGradient(sx-95,0,sx+95,0);
    sheen.addColorStop(0,"rgba(245,183,79,0)");sheen.addColorStop(.5,"rgba(248,250,252,.28)");sheen.addColorStop(1,"rgba(56,139,255,0)");
    c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,46);c.clip();c.fillStyle=sheen;c.fillRect(sx-95,-h/2,190,h);c.restore();c.restore();
  }
  function render({ctx,width,height,t,scene,frame=0,sceneIndex=0}){
    const duration=Math.max(.1,(scene.durationMs||5000)/1000);
    ctx.save();background(ctx,width,height,t,frame,sceneIndex);progress(ctx,width,sceneIndex,t,duration);
    const fadeIn=sceneIndex===0?1:Easing.cubic(clamp(t/.24)),fadeOut=Easing.cubic(clamp((duration-t)/.30));
    ctx.globalAlpha=Math.min(fadeIn,fadeOut);
    drawTitle(ctx,scene.title,width,sceneIndex===4?1050:430,sceneIndex===4?70:68);
    if(sceneIndex===0)speedometer(ctx,t);
    if(sceneIndex===1)storageMeter(ctx,t);
    if(sceneIndex===2)appSwitchboard(ctx,t);
    if(sceneIndex===3)updateVisual(ctx,t);
    if(sceneIndex===4)outro(ctx,t);
    ctx.restore();
  }
  function getQaGeometry({width,sceneIndex}){
    return [{id:"single-scene-title",kind:"text",x:width*.10,y:sceneIndex===4?930:330,width:width*.80,height:sceneIndex===4?230:190}];
  }
  window.__projectDirector={id:ID,render,getQaGeometry,textBoundsSafe:true,typography:{fontFamily:"IBM Plex Sans Arabic",direction:"rtl",lineHeight:1.45,letterSpacing:0},motion:{spring:true,cubicEasing:true}};
})();
