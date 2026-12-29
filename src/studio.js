// An open drawing has no model answer. Keep only bounded, portable artwork data.
export const STUDIO_WIDTH=1000,STUDIO_HEIGHT=650;
export const STUDIO_LIMITS={title:48,audience:100,purpose:300,inspiration:200,strokes:160,points:250};
export const createStudio=()=>({version:1,title:'',audience:'',purpose:'',inspiration:'',strokes:[],tools:{color:'#294b3e',width:10,tool:'pen'}});
// Shapes use the existing portable stroke format: old artwork, PNG and history
// need no migration and remain editable with the same undo/redo controls.
export function studioShape(kind,{x=500,y=325,size=160,color='#294b3e',width=10}={}){
 let pairs;
 if(kind==='circle')pairs=Array.from({length:33},(_,i)=>[Math.cos(i*Math.PI/16),Math.sin(i*Math.PI/16)]);
 else if(kind==='triangle')pairs=[[0,-1],[1,1],[-1,1],[0,-1]];
 else if(kind==='arrow')pairs=[[-1,0],[1,0],[.4,-.6],[1,0],[.4,.6]];
 else if(kind==='wide')pairs=[[-1,-.5],[1,-.5],[.65,.5],[-.65,.5],[-1,-.5]];
 else pairs=[[-1,-.65],[1,-.65],[1,.65],[-1,.65],[-1,-.65]];
 return {tool:'pen',color,width,points:pairs.map(([dx,dy])=>({x:Math.max(0,Math.min(1000,x+dx*size)),y:Math.max(0,Math.min(650,y+dy*size))}))};
}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
export function normalizeStudio(value){
  const raw=object(value),out=createStudio();
  const tools=object(raw.tools);
  if(typeof tools.color==='string'&&/^#[0-9a-f]{6}$/i.test(tools.color))out.tools.color=tools.color.toLowerCase();
  if(Number.isFinite(tools.width))out.tools.width=clamp(tools.width,1,60);
  if(['pen','pencil','marker','eraser'].includes(tools.tool))out.tools.tool=tools.tool;
  for(const key of ['title','audience','purpose','inspiration'])out[key]=typeof raw[key]==='string'?raw[key].slice(0,STUDIO_LIMITS[key]):'';
  if(Array.isArray(raw.strokes))out.strokes=raw.strokes.slice(0,STUDIO_LIMITS.strokes).map(value=>{
    const stroke=object(value),color=typeof stroke.color==='string'&&/^#[0-9a-f]{6}$/i.test(stroke.color)?stroke.color.toLowerCase():'#294d40';
    const width=Number.isFinite(stroke.width)?clamp(stroke.width,1,60):5;
    const tool=['pen','pencil','marker','eraser'].includes(stroke.tool)?stroke.tool:'pen';
    const points=Array.isArray(stroke.points)?stroke.points.slice(0,STUDIO_LIMITS.points).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(p=>({x:clamp(p.x,0,STUDIO_WIDTH),y:clamp(p.y,0,STUDIO_HEIGHT)})):[];
    return {color:tool==='eraser'?'#ffffff':color,width,points,tool};
  }).filter(stroke=>stroke.points.length);
  return out;
}
// Judge the final picture, not the pen history: ink fully painted over by a later eraser stroke is gone.
const segmentDistance=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,t=len?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/len)):0;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);};
const box=e=>{const r=e.width/2,xs=e.points.map(p=>p.x),ys=e.points.map(p=>p.y);return {...e,x0:Math.min(...xs)-r,x1:Math.max(...xs)+r,y0:Math.min(...ys)-r,y1:Math.max(...ys)+r};};
const erasedAt=(p,width,erasers)=>erasers.some(e=>p.x>=e.x0&&p.x<=e.x1&&p.y>=e.y0&&p.y<=e.y1&&e.points.some((a,i)=>segmentDistance(p,a,e.points[i+1]||a)+width/2<=e.width/2));
// ponytail: checks the sampled points of each line (≤1.5px apart), not every pixel; enough to tell "nothing left" from "something left".
const hasDrawing=studio=>{const erasers=studio.strokes.map((s,index)=>s.tool==='eraser'?{...box(s),index}:null).filter(Boolean);return studio.strokes.some((stroke,i)=>stroke.tool!=='eraser'&&stroke.color!=='#ffffff'&&stroke.points.some(p=>!erasedAt(p,stroke.width,erasers.filter(e=>e.index>i))));};
function nextField(value,includeIntro){
  const studio=normalizeStudio(value);
  if(!hasDrawing(studio))return 'draw';
  if(!studio.title.trim())return 'title';
  if(includeIntro&&!studio.purpose.trim())return 'purpose';
  return 'continue';
}
export const studioDrawingNext=value=>nextField(value,false);
export const studioDrawingReady=value=>studioDrawingNext(value)==='continue';
export const studioIntroNext=value=>nextField(value,true);
export function studioReady(value){return studioIntroNext(value)==='continue';}
export const STUDIO_PROMPTS={
  draw:'빈 도화지에 내 발명품을 그려 봐.',
  title:'작품 이름을 적어 줘.',
  purpose:'어떻게 쓰는 발명품인지 한 줄로 소개해 줘.',
  continue:'그림과 소개가 준비됐어!'
};
export const studioHint=value=>STUDIO_PROMPTS[studioIntroNext(value)];
// Older exhibits can include two extra answers. Keep them in the gallery and PNG.
export function studioDetails(s){
  return [['누구를 위한 발명이야?',s.audience],['작품 소개',s.purpose],['어디에서 아이디어를 얻었어?',s.inspiration]]
    .filter(([,text])=>text?.trim());
}
