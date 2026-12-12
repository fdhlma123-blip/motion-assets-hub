/** Five independent composition systems with normalized safe-area geometry. */
export const layoutIds=["split-rtl","hero-number","side-card","comparison-strip","minimal-center"];
export function getLayoutGeometry(layout,width,height,count=0){
 const sx=width*.075,sy=height*.075,safeW=width-2*sx,n=Math.max(1,count),cards=[];
 const rect=(x,y,w,h)=>({x:x*width,y:y*height,w:w*width,h:h*height});
 let title,subtitle,focus;
 if(layout==="split-rtl"){
  title={x:width*.90,y:height*.34,maxWidth:width*.38,align:"right",maxLines:3};subtitle={x:width*.90,y:height*.69,maxWidth:width*.38,align:"right",maxLines:3};
  for(let i=0;i<n;i++)cards.push(rect(.08,.27+i*Math.min(.205,.60/n),.36,Math.min(.17,.58/n)));
  focus={x:width*.295,y:height*.52,size:Math.min(width*.16,height*.24)};
 }else if(layout==="hero-number"){
  title={x:width*.5,y:height*.16,maxWidth:safeW*.94,align:"center",maxLines:2};subtitle={x:width*.5,y:height*.88,maxWidth:safeW*.86,align:"center",maxLines:2};
  const cw=Math.min(.23,.82/n),gap=.025,total=n*cw+(n-1)*gap,start=.5-total/2;for(let i=0;i<n;i++)cards.push(rect(start+i*(cw+gap),.68,cw,.15));
  focus={x:width*.5,y:height*.43,size:Math.min(width*.27,height*.37)};
 }else if(layout==="side-card"){
  title={x:width*.31,y:height*.35,maxWidth:width*.28,align:"left",maxLines:3};subtitle={x:width*.31,y:height*.73,maxWidth:width*.28,align:"left",maxLines:3};
  const ch=Math.min(.54/n,.22);for(let i=0;i<n;i++)cards.push(rect(.64,.22+i*(ch+.025),.27,ch));
  focus={x:width*.775,y:height*.48,size:Math.min(width*.13,height*.20)};
 }else if(layout==="comparison-strip"){
  title={x:width*.5,y:height*.17,maxWidth:safeW*.92,align:"center",maxLines:2};subtitle={x:width*.5,y:height*.86,maxWidth:safeW*.9,align:"center",maxLines:2};
  const gap=.025,cw=Math.min(.78/n,.40),total=n*cw+(n-1)*gap,start=.5-total/2;for(let i=0;i<n;i++)cards.push(rect(start+i*(cw+gap),.36,cw,.37));
  focus={x:width*.5,y:height*.53,size:Math.min(width*.14,height*.21)};
 }else if(layout==="minimal-center"){
  title={x:width*.5,y:height*.34,maxWidth:safeW*.88,align:"center",maxLines:3};subtitle={x:width*.5,y:height*.89,maxWidth:safeW*.82,align:"center",maxLines:2};
  const cw=Math.min(.28,.76/n),gap=Math.min(.035,.10/n),total=n*cw+(n-1)*gap,start=.5-total/2;for(let i=0;i<n;i++)cards.push(rect(start+i*(cw+gap),.64,cw,.10));
  focus={x:width*.5,y:height*.56,size:Math.min(width*.12,height*.19)};
 }else throw new Error("Unsupported layout: "+layout);
 for(const r of cards)if(r.x<sx||r.y<sy||r.x+r.w>width-sx||r.y+r.h>height-sy)throw new Error("Layout violates safe margins: "+layout);
 return {layout,title,subtitle,cards,focus,safe:{x:sx,y:sy,w:safeW,h:height-2*sy}};
}