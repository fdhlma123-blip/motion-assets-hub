(() => {
const id="copper-idea-factory-v1", copper="#C98755", ivory="#F5E9D6";
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>1-Math.pow(1-clamp(x),3);
// SCREEN_LANGUAGE_ARABIC_ENGLISH_TOOLS_ONLY
function textBoundsSafe(c,s,size,maxWidth){let n=size;while(n>18){c.font="700 "+n+'px "Noto Sans Arabic",sans-serif';if(c.measureText(s).width<=maxWidth)break;n--;}return n;}
function text(c,s,x,y,size,color=ivory){c.save();c.direction="rtl";c.textAlign="center";c.textBaseline="middle";const fitted=textBoundsSafe(c,s,size,typeof c.canvas.width==="number" && x>0 ? Math.min(c.canvas.width-160,2*Math.min(x,c.canvas.width-x)-40) : 520);c.font="700 "+fitted+'px "Noto Sans Arabic",sans-serif';c.fillStyle=color;c.fillText(s,x,y);c.restore();}
function poly(c,pts,fill){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();}
function render({ctx:c,width:w,height:h,t,scene,sceneIndex:i=0}){
const p=ease(t/.45),cx=w/2,cy=h*.47;
c.save();c.fillStyle="#09252E";c.fillRect(0,0,w,h);
let g=c.createRadialGradient(cx,cy,10,cx,cy,h*.65);g.addColorStop(0,"#24515A");g.addColorStop(1,"#09252E");c.fillStyle=g;c.fillRect(0,0,w,h);
c.save();c.strokeStyle="rgba(201,135,85,.12)";c.lineWidth=2;for(let j=-5;j<12;j++){let x=j*130+(t*18)%130;c.beginPath();c.moveTo(x,300);c.lineTo(x-220,1500);c.stroke();}c.restore();
for(let j=0;j<5;j++){c.fillStyle=j<=i?copper:"#38505A";c.fillRect(160+j*155,160,125,8);}
text(c,scene.title,cx,330,62);
c.save();c.translate(cx,cy);c.scale(.86+.14*p,.86+.14*p);
if(scene.id==="spark"){for(let j=0;j<3;j++){c.save();c.rotate(t*.3+j*1.05);c.strokeStyle=copper;c.lineWidth=5;c.beginPath();c.ellipse(0,0,270-j*36,115+j*20,0,0,Math.PI*2);c.stroke();c.restore();}poly(c,[[0,-145],[95,0],[0,145],[-95,0]],ivory);}
else if(scene.id==="script"){for(let j=0;j<3;j++){c.save();c.translate((j-1)*170,(1-p)*120+j*25);c.rotate((j-1)*.09);c.fillStyle=j===1?ivory:copper;c.fillRect(-115,-210,230,420);c.fillStyle="#31515A";for(let k=0;k<4;k++)c.fillRect(-75,-125+k*55,150-k*15,9);c.restore();}}
else if(scene.id==="design"){for(let j=0;j<6;j++){let a=j*Math.PI/3+t*.3,r=180+50*(1-p);c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r);c.rotate(a);poly(c,[[-65,-65],[65,-65],[65,65],[-65,65]],j%2?copper:ivory);c.restore();}poly(c,[[0,-85],[85,0],[0,85],[-85,0]],copper);}
else if(scene.id==="edit"){for(let j=0;j<4;j++){let y=-190+j*120;poly(c,[[-310,y],[-50+100*p,y],[310,y+50],[40,y+80]],j%2?copper:ivory);} }
else {c.strokeStyle=copper;c.lineWidth=8;c.beginPath();c.arc(0,0,270,0,Math.PI*2);c.stroke();poly(c,[[0,-210],[40,-155],[0,-100],[-40,-155]],copper);text(c,"منتج",0,-25,92);text(c,"من جملة",0,85,70);}
c.restore();text(c,scene.subtitle,w/2,h*.82,38);c.restore();}
function getQaGeometry({width:w,height:h}){return [{id:"title",kind:"text",x:80,y:270,width:w-160,height:125},{id:"subtitle",kind:"text",x:80,y:h*.82-45,width:w-160,height:90},{id:"art",kind:"element",x:140,y:h*.47-320,width:w-280,height:640}];}
window.__projectDirector={id,render,getQaGeometry};})();
