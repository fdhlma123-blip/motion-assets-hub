(() => {
 const ID="digital-factory-workflow-v2";
 // SCREEN_LANGUAGE_ARABIC_ENGLISH_TOOLS_ONLY; textBoundsSafe: all text uses fixed measured bounds.
 const singleActiveCursor=true;
 const marks={
  github:new Path2D("M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12") ,
  codex:new Path2D("M16.585 10C16.585 6.3632 13.6368 3.41504 10 3.41504C6.3632 3.41504 3.41504 6.3632 3.41504 10C3.41504 13.6368 6.3632 16.585 10 16.585C13.6368 16.585 16.585 13.6368 16.585 10ZM13.333 11.418H10.833C10.4659 11.418 10.168 11.716 10.168 12.083S10.4659 12.748 10.833 12.748H13.333Z"),
  ffmpeg:new Path2D("M21.72 17.91V6.5l-.53-.49L9.05 18.52l-1.29-.06L24 1.53l-.33-.95-11.93 1-5.75 6.6v-.23l4.7-5.39-1.38-.77-9.11.77v2.85l1.91.46.19-.01-.56.66v10.6c.609-.126 1.22-.241 1.83-.36L14.12 5.22l.83-.04L0 21.44l9.67.82 1.35-.77 6.82-6.74v2.15l-5.72 5.57 11.26.95.35-.94v-3.16z")
 };
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const ease=v=>1-Math.pow(1-clamp(v),3);
 const rr=(c,x,y,w,h,r,fill,stroke=null,lw=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}};
 const text=(c,str,x,y,size,color="#F4F7FA",align="center",dir="rtl",weight=700)=>{c.save();c.direction=dir;c.textAlign=align;c.textBaseline="middle";c.font=weight+" "+size+'px "Noto Sans Arabic","Noto Sans",sans-serif';c.fillStyle=color;c.fillText(str,x,y);c.restore();};
 const code=(c,str,x,y,size=29,color="#F5F2E9",align="left")=>{c.save();c.direction="ltr";c.textAlign=align;c.textBaseline="middle";c.font="600 "+size+'px "DejaVu Sans Mono",monospace';c.fillStyle=color;c.fillText(str,x,y);c.restore();};
 const logo=(c,key,x,y,size,color)=>{c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24);c.fillStyle=color;c.fill(marks[key]);c.restore();};
 const background=(c,w,h,t)=>{c.fillStyle="#091321";c.fillRect(0,0,w,h);c.save();c.strokeStyle="rgba(114,163,197,.09)";c.lineWidth=1;const d=(t*16)%64;for(let x=-64;x<w+64;x+=64){c.beginPath();c.moveTo(x+d,0);c.lineTo(x+d,h);c.stroke();}c.restore();};
 const cursor=(c,x,y,size,color)=>{c.save();c.globalAlpha=(Math.floor(performance.now()/350)%2)?1:0;c.fillStyle=color;c.fillRect(x,y-size*.48,5,size*.95);c.restore();};
 function typeLine(c,str,x,y,size,color,progress,align="left"){
  const n=Math.floor(str.length*clamp(progress)),shown=str.slice(0,n);
  c.save();c.direction="ltr";c.textAlign=align;c.textBaseline="middle";c.font="600 "+size+'px "DejaVu Sans Mono",monospace';
  const width=c.measureText(str).width,shownWidth=c.measureText(shown).width;c.restore();
  c.save();c.globalAlpha=.001;code(c,str,align==="center"?x-width/2:x,y,size,color,"left");c.restore();
  code(c,shown,align==="center"?x-width/2:x,y,size,color,"left");
  if(progress<1){cursor(c,(align==="center"?x-width/2:x)+shownWidth,y,size,color);}
 }
 function bounce(t){
  if(t<.34){const q=clamp(t/.34);return {y:-720+720*q*q,sx:1,sy:1};}
  const u=t-.34,beats=[{start:0,d:.22,h:75},{start:.22,d:.19,h:35},{start:.41,d:.16,h:14}];
  for(const b of beats)if(u>=b.start&&u<b.start+b.d){const q=(u-b.start)/b.d,hit=Math.exp(-Math.pow((q-.5)/.12,2));return {y:-b.h*Math.sin(Math.PI*q),sx:1+.055*hit,sy:1-.075*hit};}
  return {y:0,sx:1,sy:1};
 }
 function shadow(c,x,y,t){const b=bounce(t),flight=clamp(Math.abs(b.y)/720);c.save();c.globalAlpha=.20*(1-flight*.75);c.fillStyle="#020711";c.beginPath();c.ellipse(x,y,82*(1+flight*.45),14*(1-flight*.35),0,0,Math.PI*2);c.fill();c.restore();}
 function header(c,w,title){text(c,title,w/2,145,58,"#F6F8FB");}
 function hook(c,w,h,t){background(c,w,h,t);header(c,w,"كيف يتحول الكود إلى فيديو؟");rr(c,95,360,w-190,1050,38,"#10243A","#365A78",3);logo(c,"github",w/2,730,210,"#F4F7FA");text(c,"GitHub",w/2,930,54,"#F4F7FA","center","ltr");text(c,"من المستودع إلى فيديو جاهز",w/2,1110,42,"#BFD5E8");rr(c,190,1260,w-380,16,8,"#263D53");rr(c,190,1260,(w-380)*ease(t*1.5),16,8,"#36BDF8");}
 function github(c,w,h,t){background(c,w,h,t);header(c,w,"رفع المشروع وتشغيل البناء");const y=h*.60,x=w/2;rr(c,100,470,w-200,720,34,"#10243A","#365A78",3);shadow(c,x,1135,t);const b=bounce(t);c.save();c.beginPath();c.rect(125,500,w-250,650);c.clip();c.translate(x,790+b.y);c.scale(b.sx,b.sy);logo(c,"github",x-x,0,190,"#F4F7FA");c.restore();text(c,"GitHub",x,1015,52,"#F4F7FA","center","ltr");text(c,"المستودع جاهز للبناء الآلي",x,1100,34,"#BFD5E8");rr(c,130,1330,w-260,130,20,"#06101D","#29445E",2);code(c,"$ git push origin main",170,1395,29,"#F5C27A");}
 function codex(c,w,h,t){background(c,w,h,t);header(c,w,"Codex يجهّز الإطارات");rr(c,85,330,w-170,1180,30,"#101F31","#385A75",3);rr(c,115,365,w-230,86,16,"#203B55");text(c,"مساحة العمل",w/2,408,30,"#DDEAF4");const lines=["$ codex","Inspect project files","edit scenes/workflow.js","+ const frames = render(scene);","+ save('frame-%06d.png');"];const start=570,lineH=130,active=Math.min(lines.length-1,Math.floor(t*lines.length*1.04));for(let i=0;i<=active;i++){const p=clamp(t*lines.length*1.04-i);if(i<active)code(c,lines[i],145,start+i*lineH,28,i>2?"#F5B66B":"#E6F0F7");else typeLine(c,lines[i],145,start+i*lineH,28,i>2?"#F5B66B":"#E6F0F7",p);}rr(c,190,1390,w-380,14,7,"#2B435B");rr(c,190,1390,(w-380)*ease(t),14,7,"#36BDF8");}
 function ffmpeg(c,w,h,t,audioLevel){background(c,w,h,t);header(c,w,"دمج الإطارات والصوت");rr(c,100,330,w-200,250,28,"#10243A","#365A78",3);for(let i=0;i<7;i++){const x=170+i*110;rr(c,x,410,72,82,8,"#E8F0F6","#8AA5BA",2);rr(c,x+9,420,54,42,4,i%2?"#B8D8EA":"#F1C99B");}
  rr(c,100,650,w-200,180,26,"#10243A","#365A78",3);const level=clamp(audioLevel||0);for(let i=0;i<28;i++){const x=150+i*29,env=level*(.25+.75*Math.abs(Math.sin(i*.73+t*5)));const amp=8+env*55;c.save();c.strokeStyle="#F2A65A";c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(x,740-amp);c.lineTo(x,740+amp);c.stroke();c.restore();}
  rr(c,170,950,w-340,340,28,"#07111E","#4B7898",3);logo(c,"ffmpeg",w/2,1050,125,"#F5F7FA");text(c,"FFmpeg",w/2,1155,46,"#F5F7FA","center","ltr");code(c,"ffmpeg -i frames -i voice.wav out.mp4",w/2,1230,27,"#F7C27A","center");
  for(let i=0;i<6;i++){const q=(t*1.8+i/6)%1,x=250+q*(w-500),y=1390+Math.sin(i*2+t*6)*18;c.save();c.globalAlpha=.35+.65*(1-q);rr(c,x-12,y-12,24,24,5,"#55C8F2");c.restore();}
  rr(c,w/2-150,1530,300,150,22,"#EAF2F7","#76A4C4",2);text(c,"MP4",w/2,1605,56,"#E7792B","center","ltr");}
 function render({ctx,width,height,t,scene,sceneIndex=0,audioLevel=0}){ctx.save();ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();if(width>=height){ctx.fillStyle="#091321";ctx.fillRect(0,0,width,height);text(ctx,scene.title||"مشهد",width/2,height/2,48);}else if(scene.id==="code-to-mp4-hook")hook(ctx,width,height,t);else if(scene.id==="github-actions-intake")github(ctx,width,height,t);else if(scene.id==="codex-render-workbench")codex(ctx,width,height,t);else if(scene.id==="ffmpeg-media-press")ffmpeg(ctx,width,height,t,audioLevel);else throw Error("Unknown scene "+scene.id);if(sceneIndex>0&&t<.4){const p=ease(t/.4);ctx.save();ctx.globalAlpha=.22*(1-p);ctx.fillStyle="#69BFE8";ctx.fillRect(width*(.88-.88*p),0,width*.025,height);ctx.restore();}ctx.restore();}
 window.__projectDirector={id:ID,render};
})();