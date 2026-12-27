// SCREEN_LANGUAGE_ARABIC_ENGLISH_TOOLS_ONLY
(() => {
const id="idea-factory-morph-v3", bg="#0E1520", blue="#388BFF", gold="#F5B74F", white="#F2F5FA", muted="#263A54";
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function rect(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function text(c,s,x,y,size,max,col=white){c.save();c.direction="rtl";c.textAlign="center";c.textBaseline="middle";let n=size;do{c.font='700 '+n+'px "Noto Sans Arabic",sans-serif';if(c.measureText(s).width<=max)break;n--}while(n>20);c.fillStyle=col;c.fillText(s,x,y);c.restore()}
function line(c,x,y,a,b,col,width=5){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=width;c.lineCap="round";c.stroke()}
function render({ctx:c,width:w,height:h,t,scene,sceneIndex:i=0}){
c.save();c.fillStyle=bg;c.fillRect(0,0,w,h);
let g=c.createRadialGradient(w*.5+Math.sin(t*.3)*w*.08,h*.43,0,w*.5,h*.43,h*.65);g.addColorStop(0,"#203D67");g.addColorStop(.55,"#15253C");g.addColorStop(1,bg);c.fillStyle=g;c.fillRect(0,0,w,h);
for(let j=0;j<90;j++){let x=(j*137.31)%w,y=(j*239.73)%h;c.fillStyle=j%3?"rgba(255,255,255,.035)":"rgba(56,139,255,.16)";c.fillRect(x,y,2,2)}
for(let j=0;j<5;j++)rect(c,w*.87-j*w*.15-w*.12,h*.083,w*.12,8,4,j<=i?blue:muted);
const titles={spark:"من جملة واحدة",script:"نكتب السيناريو",design:"نمنحها الحركة",edit:"فيديو متكامل",brand:""};
if(scene.id!=="brand")text(c,titles[scene.id]||scene.title,w/2,h*.18,72,w*.84);
let p=ease((t+.12)/.38), q=ease((t-.05)/.8), scale=1+.025*ease(t/3);
c.save();c.translate(w/2,h*.49+35*(1-p));c.scale(w/1080*scale,w/1080*scale);c.globalAlpha=.8+.2*p;
c.shadowColor="rgba(0,0,0,.4)";c.shadowBlur=28;c.shadowOffsetY=15;
rect(c,-365,-255,730,510,36,"#172A43");c.shadowBlur=0;c.shadowOffsetY=0;
if(scene.id==="spark"){
let r=125+55*ease((t+.18)/.5);c.strokeStyle=blue;c.lineWidth=12;c.beginPath();c.arc(0,0,r,-Math.PI/2,-Math.PI/2+Math.PI*2*(.35+.65*p));c.stroke();text(c,"فكرة",0,0,92,240,gold);
}else if(scene.id==="script"){
for(let j=0;j<3;j++){let x=(j-1)*205, a=ease((t-j*.13)/.55);c.save();c.translate(x,30*(1-a)+(j===1?-25:35));rect(c,-90,-165,180,330,20,j===1?"#E8EFF9":"#35577E");for(let k=0;k<4;k++)rect(c,-60,-80+k*48,(120-k*13)*a,12,5,j===1?blue:white);c.restore()}
}else if(scene.id==="design"){
rect(c,-315,-205,440,410,20,"#E8EFF9");rect(c,-270,-150,300+45*q,120,18,blue);for(let j=0;j<3;j++)rect(c,-270,10+j*48,270-j*36,15,6,"#7894B5");for(let j=0;j<3;j++)rect(c,165,-170+j*105,130,75,14,[blue,gold,muted][j]);let x=245-160*q,y=110-220*q;rect(c,-255+140*q,125,45,45,12,gold);line(c,x,y,x+22,y+35,gold,10);
}else if(scene.id==="edit"){
rect(c,-315,-210,630,220,20,"#0E1520");let x=-260+400*q;rect(c,x,-165,125,125,24,blue);rect(c,x+35,-135,55,55,28,gold);for(let j=0;j<3;j++){rect(c,-315,35+j*53,630,36,8,muted);rect(c,-285+j*35,38+j*53,230+j*75,30,7,[blue,gold,"#719DE0"][j])}let a=-280+560*q;line(c,a,20,a,195,white,6);
}else{
rect(c,-310,-200,620,400,30,"#0E1520");rect(c,-100,-150,200,8,4,gold);text(c,"مُنتَج من جملة",0,-20,72,560);text(c,"حوّل فكرتك إلى فيديو",0,105,38,550,gold);
}
c.restore();c.restore();
}
function getQaGeometry({width:w,height:h}){return [{id:"title",kind:"text",x:w*.08,y:h*.14,width:w*.84,height:h*.08},{id:"art",kind:"element",x:w*.12,y:h*.31,width:w*.76,height:h*.34}];}
window.__projectDirector={id,render,getQaGeometry,textBoundsSafe:true};
})();
