// SCREEN_LANGUAGE_ARABIC_ENGLISH_TOOLS_ONLY
(() => {
const id="copper-idea-factory-v2", gold="#C98755", ivory="#F5E9D6", dark="#09252E", mid="#24515A";
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function rect(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();}
function txt(c,s,x,y,size,max,color=ivory){c.save();c.direction="rtl";c.textAlign="center";c.textBaseline="middle";let n=size;do{c.font='700 '+n+'px "Noto Sans Arabic",sans-serif';if(c.measureText(s).width<=max)break;n--;}while(n>20);c.fillStyle=color;c.fillText(s,x,y);c.restore();}
function line(c,x,y,a,b,col,width=5){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=width;c.lineCap="round";c.stroke();}
function render({ctx:c,width:w,height:h,t,scene,sceneIndex:i=0}){
c.save();c.fillStyle=dark;c.fillRect(0,0,w,h);
let g=c.createRadialGradient(w*.42,h*.42,0,w*.42,h*.42,h*.72);g.addColorStop(0,"#285761");g.addColorStop(1,dark);c.fillStyle=g;c.fillRect(0,0,w,h);
for(let j=0;j<18;j++){let x=(j*173+t*12)%w,y=260+(j*137)%Math.max(1,h-520);c.fillStyle="rgba(201,135,85,.24)";c.beginPath();c.arc(x,y,2,0,7);c.fill();}
for(let j=0;j<5;j++)rect(c,w*.13+j*w*.15,h*.083,w*.12,8,4,j<=i?gold:"#38505A");
txt(c,scene.title,w/2,h*.18,72,w*.84);
let p=ease(t/.65), q=ease((t-.25)/.8), cx=w/2,cy=h*.48;
c.save();c.translate(cx,cy+45*(1-p));c.scale(w/1080,w/1080);c.globalAlpha=.65+.35*p;
c.shadowColor="rgba(0,0,0,.38)";c.shadowBlur=32;c.shadowOffsetY=16;
if(scene.id==="spark"){
rect(c,-340,-245,680,490,38,"#183B45");c.shadowBlur=0;c.shadowOffsetY=0;
for(let j=0;j<3;j++){c.save();c.rotate(t*.25+j*1.05);c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.ellipse(0,0,255,100,0,0,Math.PI*2);c.stroke();c.restore();}
txt(c,"فكرة",0,0,104,320);
}else if(scene.id==="script"){
for(let j=0;j<3;j++){c.save();c.translate((j-1)*195,(1-ease((t-j*.12)/.6))*110+(j===1?-35:55));rect(c,-140,-210,280,420,25,j===1?ivory:"#B87B51");c.shadowBlur=0;c.shadowOffsetY=0;for(let k=0;k<4;k++)rect(c,-95,-105+k*52,(180-k*23)*q,12,6,"#31515A");c.restore();}
}else if(scene.id==="design"){
rect(c,-365,-255,730,510,32,"#102D36");c.shadowBlur=0;c.shadowOffsetY=0;rect(c,-320,-200,440,400,20,ivory);rect(c,-275,-155,350,130,16,gold);for(let j=0;j<3;j++)rect(c,-275,-5+j*48,300-j*45,15,7,mid);for(let j=0;j<3;j++)rect(c,165,-180+j*120,140,85,18,[gold,ivory,mid][j]);
}else if(scene.id==="edit"){
rect(c,-370,-260,740,520,30,"#102D36");c.shadowBlur=0;c.shadowOffsetY=0;rect(c,-320,-215,640,190,18,mid);txt(c,"فيديو",0,-120,68,400);for(let j=0;j<3;j++){rect(c,-320,20+j*62,640,43,10,"#254852");rect(c,-300+j*45,24+j*62,240+60*j,35,8,j===1?ivory:gold);}let x=-300+600*ease(t/2);line(c,x,5,x,215,ivory,6);
}else{
rect(c,-340,-255,680,510,48,"#183B45");c.shadowBlur=0;c.shadowOffsetY=0;rect(c,-300,-215,600,430,32,dark);txt(c,"منتج",0,-60,108,480);txt(c,"من جملة",0,65,76,480,gold);
}
c.restore();txt(c,scene.subtitle,w/2,h*.82,46,w*.80);c.restore();
}
function getQaGeometry({width:w,height:h}){return [{id:"title",kind:"text",x:w*.08,y:h*.14,width:w*.84,height:h*.08},{id:"art",kind:"element",x:w*.12,y:h*.31,width:w*.76,height:h*.34},{id:"subtitle",kind:"text",x:w*.1,y:h*.78,width:w*.8,height:h*.08}];}
window.__projectDirector={id,render,getQaGeometry,textBoundsSafe:true};
})();